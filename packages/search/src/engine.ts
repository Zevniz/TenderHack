import { CATEGORY_LABELS } from "../../shared/src/domain";
import { summarizeProfile, scoreWithProfile, buildProfiles, updateProfileWithEvent } from "./personalization";
import { analyzeQuery, tokenizeForDocument } from "./text";
import { conceptLabel, conceptOverlap, cosineSimilarity, encodeProductSemantic, encodeQuerySemantic, getConceptVector } from "./semantic";
import { buildSearchExplanations, buildSearchFactors } from "./explainability";
import type {
  Product,
  SearchIndex,
  SearchMode,
  SearchResponse,
  SearchResult,
  User,
  UserEvent,
  UserProfile
} from "../../shared/src/types";

interface SearchCandidate {
  product: Product;
  lexical: number;
  semantic: number;
  personalization: number;
  popularity: number;
  final: number;
  personalReasons: string[];
  personalizationBreakdown: {
    categoryAffinity: number;
    brandAffinity: number;
    shortTermBehavior: number;
    longTermProfile: number;
  };
}

function pushTerms(target: Record<string, number>, terms: string[], weight: number): void {
  for (const term of terms) {
    target[term] = (target[term] ?? 0) + weight;
  }
}

export function buildSearchIndex(products: Product[]): SearchIndex {
  const documents = products.map((product) => {
    const termFrequency: Record<string, number> = {};
    pushTerms(termFrequency, tokenizeForDocument(product.title), 4.5);
    pushTerms(termFrequency, tokenizeForDocument(product.brand), 2.2);
    pushTerms(termFrequency, tokenizeForDocument(product.subcategory), 2.1);
    pushTerms(termFrequency, tokenizeForDocument(CATEGORY_LABELS[product.category] ?? product.category), 2);
    pushTerms(termFrequency, tokenizeForDocument(product.description), 1.2);
    pushTerms(termFrequency, product.tags.flatMap((tag) => tokenizeForDocument(tag)), 1.8);
    pushTerms(termFrequency, product.attributeKeywords.map((token) => tokenizeForDocument(token)).flat(), 1.35);

    const normalizedTerms = Object.keys(termFrequency);
    const semanticVector = encodeProductSemantic(product, normalizedTerms);
    const conceptWeights = Object.fromEntries(product.concepts.map((concept) => [concept.key, concept.weight]));
    const length = Object.values(termFrequency).reduce((sum, value) => sum + value, 0);

    return {
      productId: product.id,
      length,
      termFrequency,
      normalizedTerms,
      semanticVector,
      conceptWeights
    };
  });

  const documentCount = documents.length;
  const vocabularySet = new Set<string>();
  const df: Record<string, number> = {};

  for (const document of documents) {
    for (const term of document.normalizedTerms) {
      vocabularySet.add(term);
      df[term] = (df[term] ?? 0) + 1;
    }
  }

  const vocabulary = Array.from(vocabularySet).sort();
  const inverseDocumentFrequency = Object.fromEntries(
    Object.entries(df).map(([term, frequency]) => [
      term,
      Math.log((documentCount - frequency + 0.5) / (frequency + 0.5) + 1)
    ])
  );
  const averageDocLength =
    documents.reduce((sum, document) => sum + document.length, 0) / Math.max(documents.length, 1);
  const conceptDimensions = Object.fromEntries(
    Array.from(new Set(products.flatMap((product) => product.concepts.map((concept) => concept.key)))).map((concept) => [
      concept,
      getConceptVector(concept)
    ])
  );

  return {
    vocabulary,
    inverseDocumentFrequency,
    averageDocLength,
    documents,
    conceptDimensions
  };
}

function normalizeScores(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max - min < 1e-9) {
    return values.map(() => 0);
  }
  return values.map((value) => (value - min) / (max - min));
}

function scoreLexical(index: SearchIndex, queryWeights: Record<string, number>, document: SearchIndex["documents"][number]): number {
  const k1 = 1.35;
  const b = 0.75;
  let score = 0;
  for (const [term, queryWeight] of Object.entries(queryWeights)) {
    const tf = document.termFrequency[term] ?? 0;
    if (tf === 0) {
      continue;
    }
    const idf = index.inverseDocumentFrequency[term] ?? 0;
    const numerator = tf * (k1 + 1);
    const denominator = tf + k1 * (1 - b + b * (document.length / index.averageDocLength));
    score += queryWeight * idf * (numerator / denominator);
  }
  return score;
}

function queryWeights(originalTokens: string[], expandedTokens: string[]): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const token of originalTokens) {
    weights[token] = Math.max(weights[token] ?? 0, 1);
  }
  for (const token of expandedTokens) {
    weights[token] = Math.max(weights[token] ?? 0, originalTokens.includes(token) ? 1 : 0.45);
  }
  return weights;
}

function finalScore(
  mode: SearchMode,
  candidate: Pick<SearchCandidate, "lexical" | "semantic" | "personalization" | "popularity">
): number {
  switch (mode) {
    case "baseline":
      return candidate.lexical * 0.94 + candidate.popularity * 0.06;
    case "semantic":
      return candidate.semantic * 0.94 + candidate.popularity * 0.06;
    case "hybrid":
      return candidate.lexical * 0.58 + candidate.semantic * 0.34 + candidate.popularity * 0.08;
    case "personalized":
      return (
        candidate.lexical * 0.46 +
        candidate.semantic * 0.24 +
        candidate.personalization * 0.24 +
        candidate.popularity * 0.06
      );
  }
}

export class SearchService {
  private readonly productsById = new Map<string, Product>();
  private readonly profiles = new Map<string, UserProfile>();
  private eventCounter = 10000;

  constructor(
    private readonly products: Product[],
    private readonly users: User[],
    private readonly events: UserEvent[],
    private readonly index: SearchIndex
  ) {
    for (const product of products) {
      this.productsById.set(product.id, product);
    }
    const initialProfiles = buildProfiles(users, events, this.productsById, index.vocabulary);
    for (const [userId, profile] of initialProfiles.entries()) {
      this.profiles.set(userId, profile);
    }
  }

  getProducts(): Product[] {
    return this.products;
  }

  getUsers(): User[] {
    return this.users;
  }

  getProfile(userId: string): UserProfile | undefined {
    return this.profiles.get(userId);
  }

  getProfileSummary(userId: string) {
    const profile = this.profiles.get(userId);
    return profile ? summarizeProfile(profile) : undefined;
  }

  recordEvent(input: Omit<UserEvent, "id" | "ts"> & Partial<Pick<UserEvent, "id" | "ts">>): UserEvent {
    const event: UserEvent = {
      ...input,
      id: input.id ?? `event-runtime-${this.eventCounter++}`,
      ts: input.ts ?? new Date().toISOString()
    };
    this.events.push(event);
    const profile = this.profiles.get(event.userId);
    if (profile) {
      updateProfileWithEvent(profile, event, event.productId ? this.productsById.get(event.productId) : undefined, this.index.vocabulary);
    }
    return event;
  }

  search(params: { query: string; userId?: string; mode: SearchMode; topK?: number; recordSearch?: boolean }): SearchResponse {
    const topK = params.topK ?? 8;
    const queryInfo = analyzeQuery(params.query, this.index.vocabulary);
    const queryVector = encodeQuerySemantic(queryInfo.expandedTokens, queryInfo.interpretedConcepts);
    const lexicalQueryWeights = queryWeights(queryInfo.tokens, queryInfo.expandedTokens);
    const userProfile = params.userId ? this.profiles.get(params.userId) : undefined;

    const rawCandidates = this.index.documents.map((document) => {
      const product = this.productsById.get(document.productId);
      if (!product) {
        throw new Error(`Missing product for document ${document.productId}`);
      }
      const lexical = scoreLexical(this.index, lexicalQueryWeights, document);
      const semantic = Math.max(0, cosineSimilarity(queryVector, document.semanticVector));
      const personalization = scoreWithProfile(product, userProfile);
      const popularity = product.popularity / 100;
      return {
        product,
        lexical,
        semantic,
        personalization: personalization.score,
        popularity,
        personalReasons: personalization.reasons,
        personalizationBreakdown: personalization.breakdown,
        final: 0
      } satisfies SearchCandidate;
    });

    const normalizedLexical = normalizeScores(rawCandidates.map((candidate) => candidate.lexical));
    const normalizedSemantic = normalizeScores(rawCandidates.map((candidate) => candidate.semantic));
    const normalizedPersonalization = normalizeScores(rawCandidates.map((candidate) => candidate.personalization));
    const normalizedPopularity = normalizeScores(rawCandidates.map((candidate) => candidate.popularity));

    const candidates = rawCandidates.map((candidate, index) => {
      const normalizedCandidate = {
        lexical: normalizedLexical[index],
        semantic: normalizedSemantic[index],
        personalization: normalizedPersonalization[index],
        popularity: normalizedPopularity[index]
      };
      return {
        ...candidate,
        lexical: normalizedCandidate.lexical,
        semantic: normalizedCandidate.semantic,
        personalization: normalizedCandidate.personalization,
        popularity: normalizedCandidate.popularity,
        final: finalScore(params.mode, normalizedCandidate)
      };
    });

    candidates.sort((left, right) => right.final - left.final);

    const results: SearchResult[] = candidates.slice(0, topK).map((candidate, index) => {
      const document = this.index.documents.find((entry) => entry.productId === candidate.product.id);
      const matchedTerms = Object.entries(document?.termFrequency ?? {})
        .filter(([term]) => queryInfo.expandedTokens.includes(term))
        .sort((left, right) => right[1] - left[1])
        .slice(0, 3)
        .map(([term]) => term);
      const matchingConcepts = conceptOverlap(document?.conceptWeights ?? {}, queryInfo.interpretedConcepts).slice(0, 3);
      const explanations = buildSearchExplanations({
        mode: params.mode,
        matchedTerms,
        matchingConcepts,
        productCategory: candidate.product.category,
        productBrand: candidate.product.brand,
        lexical: candidate.lexical,
        semantic: candidate.semantic,
        personalization: candidate.personalization,
        popularity: candidate.popularity,
        personalReasons: candidate.personalReasons,
        personalizationBreakdown: candidate.personalizationBreakdown
      });
      const factors = buildSearchFactors({
        mode: params.mode,
        matchedTerms,
        matchingConcepts,
        productCategory: candidate.product.category,
        productBrand: candidate.product.brand,
        lexical: candidate.lexical,
        semantic: candidate.semantic,
        personalization: candidate.personalization,
        popularity: candidate.popularity,
        personalReasons: candidate.personalReasons,
        personalizationBreakdown: candidate.personalizationBreakdown
      });

      return {
        rank: index + 1,
        product: candidate.product,
        score: {
          lexical: Number(candidate.lexical.toFixed(4)),
          semantic: Number(candidate.semantic.toFixed(4)),
          personalization: Number(candidate.personalization.toFixed(4)),
          popularity: Number(candidate.popularity.toFixed(4)),
          final: Number(candidate.final.toFixed(4))
        },
        factors,
        explanations
      };
    });

    if (params.recordSearch !== false && params.userId) {
      this.recordEvent({
        userId: params.userId,
        type: "search",
        query: params.query
      });
    }

    return {
      mode: params.mode,
      userId: params.userId,
      query: params.query,
      queryAnalysis: {
        normalizedQuery: queryInfo.normalizedQuery,
        interpretedConcepts: queryInfo.interpretedConcepts.map((concept) => conceptLabel(concept)),
        correctedTokens: queryInfo.correctedTokens
      },
      profileSummary: params.userId ? this.getProfileSummary(params.userId) : undefined,
      results,
      generatedAt: new Date().toISOString()
    };
  }
}
