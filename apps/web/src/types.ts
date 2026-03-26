export type SearchMode = "baseline" | "semantic" | "hybrid" | "personalized";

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

export interface SearchScenario {
  id: string;
  userId: string;
  query: string;
  description: string;
  targetCategory: string;
  targetConcepts: string[];
  preferredBrands: string[];
  expectedInsights: string[];
}

export interface WeightedValue {
  key: string;
  weight: number;
}

export interface SearchResponse {
  mode: SearchMode;
  userId?: string;
  query: string;
  queryAnalysis: {
    normalizedQuery: string;
    interpretedConcepts: string[];
    correctedTokens: Array<{
      original: string;
      normalized: string;
      corrected?: string;
      expandedTo?: string[];
    }>;
  };
  profileSummary?: {
    userId: string;
    coldStart: boolean;
    topCategories: WeightedValue[];
    topBrands: WeightedValue[];
    topConcepts: WeightedValue[];
    shortTermFocus: WeightedValue[];
  };
  results: Array<{
    rank: number;
    product: {
      id: string;
      title: string;
      brand: string;
      category: string;
      subcategory: string;
      description: string;
      price: number;
      unit: string;
      deliveryDays: number;
      tags: string[];
      attributes: Record<string, string>;
      imageHint: string;
      vendor: string;
      stockStatus: string;
    };
    score: {
      lexical: number;
      semantic: number;
      personalization: number;
      popularity: number;
      final: number;
    };
    factors: Array<{
      label: string;
      value: number;
      description: string;
    }>;
    explanations: string[];
  }>;
  generatedAt: string;
}

export interface EvaluationSummary {
  generatedAt: string;
  scenarioCount: number;
  summary: Record<
    string,
    {
      ndcgAt10: number;
      mrr: number;
      precisionAt5: number;
      recallAt10: number;
      hitRateAt5: number;
      simulatedCtr: number;
    }
  >;
  comparison: {
    hybridVsBaseline: { ndcgDelta: number; ctrDelta: number };
    personalizedVsBaseline: { ndcgDelta: number; ctrDelta: number };
  };
}
