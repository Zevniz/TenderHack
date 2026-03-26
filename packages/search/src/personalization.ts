import { ACTION_WEIGHTS, CATEGORY_LABELS, ROLE_PRIORS } from "../../shared/src/domain";
import { sumMap, topEntries } from "../../shared/src/collections";
import type { Product, User, UserEvent, UserProfile, UserProfileSummary } from "../../shared/src/types";
import { analyzeQuery } from "./text";
import type { PersonalizationExplainability } from "./explainability";
import { conceptLabel } from "./semantic";

function decayFactor(timestamp: string, halfLifeDays: number): number {
  const ageMs = Date.now() - new Date(timestamp).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, ageDays / halfLifeDays);
}

function emptyProfile(userId: string): UserProfile {
  return {
    userId,
    coldStart: true,
    categoryAffinity: {},
    brandAffinity: {},
    attributeAffinity: {},
    conceptAffinity: {},
    shortTermCategoryAffinity: {},
    shortTermConceptAffinity: {},
    recentProductIds: []
  };
}

function applyRolePriors(profile: UserProfile, user: User): void {
  const prior = ROLE_PRIORS[user.role];
  if (!prior) {
    return;
  }
  sumMap(profile.categoryAffinity, prior.categories, 0.45);
  sumMap(profile.conceptAffinity, prior.concepts, 0.55);
  for (const category of user.seededInterests.categories) {
    profile.categoryAffinity[category] = (profile.categoryAffinity[category] ?? 0) + 0.4;
  }
  for (const brand of user.seededInterests.brands) {
    profile.brandAffinity[brand] = (profile.brandAffinity[brand] ?? 0) + 0.35;
  }
  for (const concept of user.seededInterests.concepts) {
    profile.conceptAffinity[concept] = (profile.conceptAffinity[concept] ?? 0) + 0.35;
  }
}

function updateFromProduct(profile: UserProfile, product: Product, baseWeight: number, isShortTerm: boolean): void {
  profile.categoryAffinity[product.category] = (profile.categoryAffinity[product.category] ?? 0) + baseWeight;
  profile.brandAffinity[product.brand] = (profile.brandAffinity[product.brand] ?? 0) + baseWeight * 0.85;
  for (const keyword of product.attributeKeywords.slice(0, 8)) {
    profile.attributeAffinity[keyword] = (profile.attributeAffinity[keyword] ?? 0) + baseWeight * 0.18;
  }
  for (const concept of product.concepts) {
    profile.conceptAffinity[concept.key] = (profile.conceptAffinity[concept.key] ?? 0) + baseWeight * concept.weight;
    if (isShortTerm) {
      profile.shortTermConceptAffinity[concept.key] =
        (profile.shortTermConceptAffinity[concept.key] ?? 0) + baseWeight * concept.weight * 1.15;
    }
  }
  if (isShortTerm) {
    profile.shortTermCategoryAffinity[product.category] =
      (profile.shortTermCategoryAffinity[product.category] ?? 0) + baseWeight;
  }
  profile.recentProductIds = Array.from(new Set([product.id, ...profile.recentProductIds])).slice(0, 10);
}

function updateFromSearch(profile: UserProfile, query: string, vocabulary: string[]): void {
  const analysis = analyzeQuery(query, vocabulary);
  for (const concept of analysis.interpretedConcepts) {
    profile.conceptAffinity[concept] = (profile.conceptAffinity[concept] ?? 0) + 0.12;
    profile.shortTermConceptAffinity[concept] = (profile.shortTermConceptAffinity[concept] ?? 0) + 0.2;
  }
}

export function buildProfiles(
  users: User[],
  events: UserEvent[],
  productsById: Map<string, Product>,
  vocabulary: string[]
): Map<string, UserProfile> {
  const profiles = new Map<string, UserProfile>();

  for (const user of users) {
    const profile = emptyProfile(user.id);
    applyRolePriors(profile, user);
    profiles.set(user.id, profile);
  }

  for (const event of events) {
    const profile = profiles.get(event.userId);
    if (!profile) {
      continue;
    }
    const baseWeight = (ACTION_WEIGHTS[event.type] ?? 0.3) * decayFactor(event.ts, 30);
    const shortTerm = decayFactor(event.ts, 7) > 0.2;
    if (event.query) {
      updateFromSearch(profile, event.query, vocabulary);
    }
    if (event.productId) {
      const product = productsById.get(event.productId);
      if (product) {
        updateFromProduct(profile, product, baseWeight, shortTerm);
        profile.coldStart = false;
      }
    }
    profile.lastUpdatedAt = event.ts;
  }

  return profiles;
}

export function updateProfileWithEvent(
  profile: UserProfile,
  event: UserEvent,
  product: Product | undefined,
  vocabulary: string[]
): UserProfile {
  if (event.query) {
    updateFromSearch(profile, event.query, vocabulary);
  }
  if (product) {
    const weight = ACTION_WEIGHTS[event.type] ?? 0.3;
    updateFromProduct(profile, product, weight, true);
    profile.coldStart = false;
  }
  profile.lastUpdatedAt = event.ts;
  return profile;
}

export interface PersonalizationScoreResult {
  score: number;
  reasons: string[];
  breakdown: PersonalizationExplainability;
}

function humanCategory(categoryId: string): string {
  return CATEGORY_LABELS[categoryId] ?? categoryId;
}

export function scoreWithProfile(product: Product, profile?: UserProfile): PersonalizationScoreResult {
  if (!profile) {
    return {
      score: 0,
      reasons: [],
      breakdown: {
        categoryAffinity: 0,
        brandAffinity: 0,
        shortTermBehavior: 0,
        longTermProfile: 0
      }
    };
  }

  const category = profile.categoryAffinity[product.category] ?? 0;
  const brand = profile.brandAffinity[product.brand] ?? 0;
  const categoryShort = profile.shortTermCategoryAffinity[product.category] ?? 0;
  const concept = product.concepts.reduce((sum, entry) => sum + entry.weight * (profile.conceptAffinity[entry.key] ?? 0), 0);
  const recent = product.concepts.reduce((sum, entry) => sum + entry.weight * (profile.shortTermConceptAffinity[entry.key] ?? 0), 0);
  const breakdown = {
    categoryAffinity: category * 0.22,
    brandAffinity: brand * 0.18,
    shortTermBehavior: categoryShort * 0.22 + recent * 0.2,
    longTermProfile: concept * 0.18
  } satisfies PersonalizationExplainability;
  const score =
    breakdown.categoryAffinity +
    breakdown.brandAffinity +
    breakdown.shortTermBehavior +
    breakdown.longTermProfile;
  const reasons: string[] = [];

  if (category + categoryShort > 0.35) {
    reasons.push(
      profile.coldStart
        ? `cold-start fallback по категории ${humanCategory(product.category)}`
        : `профиль стабильно выбирает категорию ${humanCategory(product.category)}`
    );
  }
  if (brand > 0.2) {
    reasons.push(`профиль тяготеет к бренду ${product.brand}`);
  }
  const bestConcept = product.concepts
    .map((entry) => ({ key: entry.key, value: (profile.shortTermConceptAffinity[entry.key] ?? 0) + (profile.conceptAffinity[entry.key] ?? 0) }))
    .sort((left, right) => right.value - left.value)[0];
  if (bestConcept && bestConcept.value > 0.25) {
    reasons.push(
      (profile.shortTermConceptAffinity[bestConcept.key] ?? 0) > 0.15
        ? `совпадает со свежим интересом к теме "${conceptLabel(bestConcept.key)}"`
        : `попадает в долгосрочный интерес "${conceptLabel(bestConcept.key)}"`
    );
  }

  return { score, reasons, breakdown };
}

export function summarizeProfile(profile: UserProfile): UserProfileSummary {
  return {
    userId: profile.userId,
    coldStart: profile.coldStart,
    topCategories: topEntries(profile.categoryAffinity, 3),
    topBrands: topEntries(profile.brandAffinity, 3),
    topConcepts: topEntries(profile.conceptAffinity, 4),
    shortTermFocus: topEntries(profile.shortTermConceptAffinity, 3),
    lastUpdatedAt: profile.lastUpdatedAt
  };
}
