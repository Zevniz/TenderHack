import { CONCEPT_LABELS } from "../../shared/src/domain";
import { createRandom } from "../../shared/src/random";
import type { Product } from "../../shared/src/types";

const VECTOR_DIMENSION = 40;

function l2Normalize(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / magnitude);
}

export function createDenseVector(seed: string): number[] {
  const rng = createRandom(seed);
  return l2Normalize(
    Array.from({ length: VECTOR_DIMENSION }, () => rng.next() * 2 - 1)
  );
}

export function getConceptVector(concept: string): number[] {
  return createDenseVector(`concept:${concept}`);
}

export function getTokenVector(token: string): number[] {
  return createDenseVector(`token:${token}`);
}

export function mergeVectors(weightedVectors: Array<{ vector: number[]; weight: number }>): number[] {
  const accumulator = Array(VECTOR_DIMENSION).fill(0);
  for (const item of weightedVectors) {
    item.vector.forEach((value, index) => {
      accumulator[index] += value * item.weight;
    });
  }
  return l2Normalize(accumulator);
}

export function cosineSimilarity(left: number[], right: number[]): number {
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

export function encodeProductSemantic(product: Product, normalizedTerms: string[]): number[] {
  const vectors = [
    ...product.concepts.map((concept) => ({
      vector: getConceptVector(concept.key),
      weight: concept.weight
    })),
    ...normalizedTerms.slice(0, 32).map((token) => ({
      vector: getTokenVector(token),
      weight: 0.12
    })),
    {
      vector: getTokenVector(product.brand.toLowerCase()),
      weight: 0.15
    },
    {
      vector: getTokenVector(product.category),
      weight: 0.22
    }
  ];

  return mergeVectors(vectors);
}

export function encodeQuerySemantic(tokens: string[], concepts: string[]): number[] {
  const vectors = [
    ...concepts.map((concept) => ({
      vector: getConceptVector(concept),
      weight: 1.1
    })),
    ...tokens.map((token) => ({
      vector: getTokenVector(token),
      weight: 0.22
    }))
  ];
  return mergeVectors(vectors.length ? vectors : [{ vector: getTokenVector("empty"), weight: 1 }]);
}

export function conceptOverlap(productConcepts: Record<string, number>, queryConcepts: string[]): Array<{ concept: string; weight: number }> {
  return queryConcepts
    .filter((concept) => productConcepts[concept] !== undefined)
    .map((concept) => ({ concept, weight: productConcepts[concept] }))
    .sort((left, right) => right.weight - left.weight);
}

export function conceptLabel(concept: string): string {
  return CONCEPT_LABELS[concept] ?? concept;
}
