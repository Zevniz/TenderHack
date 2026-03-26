export type SearchMode = "baseline" | "semantic" | "hybrid" | "personalized";

export interface WeightedValue {
  key: string;
  weight: number;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  brand: string;
  vendor: string;
  price: number;
  unit: string;
  deliveryDays: number;
  stockStatus: "in_stock" | "limited" | "preorder";
  rating: number;
  popularity: number;
  tags: string[];
  attributes: Record<string, string>;
  attributeKeywords: string[];
  concepts: WeightedValue[];
  imageHint: string;
}

export interface User {
  id: string;
  name: string;
  role: string;
  department: string;
  region: string;
  budgetTier: "economy" | "balanced" | "premium";
  seededInterests: {
    categories: string[];
    brands: string[];
    concepts: string[];
  };
}

export type EventType = "search" | "view" | "click" | "purchase";

export interface UserEvent {
  id: string;
  userId: string;
  type: EventType;
  ts: string;
  query?: string;
  productId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface RelevanceJudgement {
  productId: string;
  grade: number;
}

export interface SearchScenario {
  id: string;
  userId: string;
  query: string;
  description: string;
  targetCategory: string;
  targetConcepts: string[];
  preferredBrands: string[];
  relevant: RelevanceJudgement[];
  expectedInsights: string[];
}

export interface DatasetBundle {
  seed: string;
  generatedAt: string;
  products: Product[];
  users: User[];
  events: UserEvent[];
  scenarios: SearchScenario[];
}

export interface QueryTermInfo {
  original: string;
  normalized: string;
  corrected?: string;
  expandedTo?: string[];
}

export interface SearchScoreBreakdown {
  lexical: number;
  semantic: number;
  personalization: number;
  popularity: number;
  final: number;
}

export interface SearchFactor {
  label: string;
  value: number;
  description: string;
}

export interface SearchResult {
  rank: number;
  product: Product;
  score: SearchScoreBreakdown;
  factors: SearchFactor[];
  explanations: string[];
}

export interface QueryAnalysis {
  normalizedQuery: string;
  interpretedConcepts: string[];
  correctedTokens: QueryTermInfo[];
}

export interface SearchResponse {
  mode: SearchMode;
  userId?: string;
  query: string;
  queryAnalysis: QueryAnalysis;
  profileSummary?: UserProfileSummary;
  results: SearchResult[];
  generatedAt: string;
}

export interface AffinityMap {
  [key: string]: number;
}

export interface UserProfileSummary {
  userId: string;
  coldStart: boolean;
  topCategories: WeightedValue[];
  topBrands: WeightedValue[];
  topConcepts: WeightedValue[];
  shortTermFocus: WeightedValue[];
  lastUpdatedAt?: string;
}

export interface UserProfile {
  userId: string;
  coldStart: boolean;
  categoryAffinity: AffinityMap;
  brandAffinity: AffinityMap;
  attributeAffinity: AffinityMap;
  conceptAffinity: AffinityMap;
  shortTermCategoryAffinity: AffinityMap;
  shortTermConceptAffinity: AffinityMap;
  recentProductIds: string[];
  lastUpdatedAt?: string;
}

export interface IndexedProduct {
  productId: string;
  length: number;
  termFrequency: Record<string, number>;
  normalizedTerms: string[];
  semanticVector: number[];
  conceptWeights: Record<string, number>;
}

export interface SearchIndex {
  vocabulary: string[];
  inverseDocumentFrequency: Record<string, number>;
  averageDocLength: number;
  documents: IndexedProduct[];
  conceptDimensions: Record<string, number[]>;
}

export interface EvaluationMetrics {
  mode: SearchMode;
  ndcgAt10: number;
  mrr: number;
  precisionAt5: number;
  recallAt10: number;
  hitRateAt5: number;
  simulatedCtr: number;
}
