import { CATEGORY_LABELS, CONCEPT_SEED_TOKENS, PHRASE_CONCEPT_RULES, SYNONYM_GROUPS } from "../../shared/src/domain";
import type { QueryTermInfo } from "../../shared/src/types";

const ENDINGS = [
  "иями",
  "ями",
  "ами",
  "остью",
  "ости",
  "ение",
  "ения",
  "ному",
  "ного",
  "ыми",
  "ими",
  "ого",
  "ему",
  "ому",
  "иях",
  "иях",
  "иях",
  "иях",
  "ах",
  "ях",
  "ия",
  "ие",
  "ий",
  "ый",
  "ой",
  "ая",
  "ое",
  "ые",
  "ам",
  "ям",
  "ом",
  "ем",
  "ов",
  "ев",
  "ую",
  "юю",
  "а",
  "я",
  "ы",
  "и",
  "е",
  "о",
  "у",
  "ю"
];

const aliasMap = new Map<string, string>();
const synonymMap = new Map<string, string[]>();

for (const [canonical, variants] of Object.entries(SYNONYM_GROUPS)) {
  const normalizedCanonical = canonical;
  const normalizedVariants = Array.from(new Set([canonical, ...variants]));
  synonymMap.set(normalizedCanonical, normalizedVariants);

  for (const variant of normalizedVariants) {
    aliasMap.set(stemToken(variant), normalizedCanonical);
    aliasMap.set(variant, normalizedCanonical);
  }
}

for (const categoryLabel of Object.values(CATEGORY_LABELS)) {
  const normalized = normalizeText(categoryLabel);
  for (const token of normalized.split(" ")) {
    aliasMap.set(stemToken(token), stemToken(token));
  }
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/["'`]+/g, " ")
    .replace(/[^\p{L}\p{N}\s/-]+/gu, " ")
    .replace(/[/-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(input: string): string[] {
  const normalized = normalizeText(input);
  return normalized ? normalized.split(" ") : [];
}

export function stemToken(token: string): string {
  const normalized = normalizeText(token);
  if (!normalized) {
    return "";
  }
  if (/^[a-z0-9]+$/i.test(normalized)) {
    return normalized;
  }
  for (const ending of ENDINGS) {
    if (normalized.length > ending.length + 2 && normalized.endsWith(ending)) {
      return normalized.slice(0, -ending.length);
    }
  }
  return normalized;
}

export function canonicalizeToken(token: string): string {
  const stemmed = stemToken(token);
  return aliasMap.get(stemmed) ?? stemmed;
}

export function normalizeTokens(input: string): string[] {
  return tokenize(input)
    .map((token) => canonicalizeToken(token))
    .filter((token) => token.length > 1);
}

export function levenshtein(left: string, right: string): number {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const matrix: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let row = 0; row < rows; row += 1) {
    matrix[row][0] = row;
  }
  for (let col = 0; col < cols; col += 1) {
    matrix[0][col] = col;
  }

  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      matrix[row][col] = Math.min(
        matrix[row - 1][col] + 1,
        matrix[row][col - 1] + 1,
        matrix[row - 1][col - 1] + cost
      );
      if (
        row > 1 &&
        col > 1 &&
        left[row - 1] === right[col - 2] &&
        left[row - 2] === right[col - 1]
      ) {
        matrix[row][col] = Math.min(matrix[row][col], matrix[row - 2][col - 2] + cost);
      }
    }
  }

  return matrix[rows - 1][cols - 1];
}

function trigramOverlap(left: string, right: string): number {
  const trigrams = (token: string) => {
    const padded = `  ${token} `;
    const values = new Set<string>();
    for (let index = 0; index < padded.length - 2; index += 1) {
      values.add(padded.slice(index, index + 3));
    }
    return values;
  };

  const leftSet = trigrams(left);
  const rightSet = trigrams(right);
  let overlap = 0;
  for (const trigram of leftSet) {
    if (rightSet.has(trigram)) {
      overlap += 1;
    }
  }
  return overlap / Math.max(leftSet.size, rightSet.size, 1);
}

export function correctToken(token: string, vocabulary: string[]): { corrected: string; wasCorrected: boolean } {
  const canonical = canonicalizeToken(token);
  if (vocabulary.includes(canonical)) {
    return { corrected: canonical, wasCorrected: false };
  }
  if (canonical.length < 4) {
    return { corrected: canonical, wasCorrected: false };
  }

  let bestCandidate = canonical;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestOverlap = 0;

  for (const candidate of vocabulary) {
    if (Math.abs(candidate.length - canonical.length) > 2) {
      continue;
    }
    if (candidate[0] !== canonical[0] && trigramOverlap(candidate, canonical) < 0.2) {
      continue;
    }
    const distance = levenshtein(candidate, canonical);
    const overlap = trigramOverlap(candidate, canonical);
    if (
      distance < bestDistance ||
      (distance === bestDistance && overlap > bestOverlap)
    ) {
      bestDistance = distance;
      bestCandidate = candidate;
      bestOverlap = overlap;
    }
  }

  const allowedDistance = canonical.length > 6 ? 2 : 1;
  if (bestCandidate !== canonical && bestDistance <= allowedDistance) {
    return { corrected: bestCandidate, wasCorrected: true };
  }

  return { corrected: canonical, wasCorrected: false };
}

export interface AnalyzedQuery {
  normalizedQuery: string;
  tokens: string[];
  expandedTokens: string[];
  correctedTokens: QueryTermInfo[];
  interpretedConcepts: string[];
}

export function inferConceptsFromQuery(tokens: string[], normalizedQuery: string): string[] {
  const concepts = new Set<string>();
  const stemmedQuery = tokens.map((token) => stemToken(token)).join(" ");

  for (const [concept, seeds] of Object.entries(CONCEPT_SEED_TOKENS)) {
    const seedHits = seeds.filter((seed) => stemmedQuery.includes(stemToken(seed))).length;
    if (seedHits >= 1) {
      concepts.add(concept);
    }
  }

  for (const rule of PHRASE_CONCEPT_RULES) {
    if (rule.phrases.some((phrase) => stemmedQuery.includes(phrase))) {
      for (const concept of rule.concepts) {
        concepts.add(concept);
      }
    }
  }

  if (normalizedQuery.includes("переговор")) {
    concepts.add("guest_zone");
  }
  if (normalizedQuery.includes("архив")) {
    concepts.add("archive");
  }

  return Array.from(concepts);
}

export function analyzeQuery(input: string, vocabulary: string[]): AnalyzedQuery {
  const originalTokens = tokenize(input);
  const correctedTokens: QueryTermInfo[] = [];
  const canonicalTokens = originalTokens.map((token) => {
    const { corrected, wasCorrected } = correctToken(token, vocabulary);
    const canonical = canonicalizeToken(corrected);
    const expandedTo = synonymMap.get(canonical)?.filter((variant) => variant !== canonical).slice(0, 3);
    correctedTokens.push({
      original: token,
      normalized: canonical,
      corrected: wasCorrected ? corrected : undefined,
      expandedTo: expandedTo?.length ? expandedTo : undefined
    });
    return canonical;
  });

  const expandedTokens = Array.from(
    new Set(
      canonicalTokens.flatMap((token) => [token, ...(synonymMap.get(token) ?? []).map((variant) => canonicalizeToken(variant))])
    )
  ).filter((token) => token.length > 1);

  const normalizedQuery = canonicalTokens.join(" ");
  const interpretedConcepts = inferConceptsFromQuery(expandedTokens, normalizeText(input));

  return {
    normalizedQuery,
    tokens: canonicalTokens,
    expandedTokens,
    correctedTokens,
    interpretedConcepts
  };
}

export function tokenizeForDocument(input: string): string[] {
  return normalizeTokens(input);
}
