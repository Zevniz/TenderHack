import type { WeightedValue } from "./types";

export function topEntries(input: Record<string, number>, limit: number): WeightedValue[] {
  return Object.entries(input)
    .filter(([, value]) => value > 0)
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit)
    .map(([key, weight]) => ({ key, weight: Number(weight.toFixed(4)) }));
}

export function sumMap(target: Record<string, number>, source: Record<string, number>, weight = 1): void {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value * weight;
  }
}
