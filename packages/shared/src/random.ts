export interface RandomGenerator {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: T[]): T;
  weightedPick<T>(items: Array<{ value: T; weight: number }>): T;
}

function xmur3(input: string): () => number {
  let h = 1779033703 ^ input.length;
  for (let index = 0; index < input.length; index += 1) {
    h = Math.imul(h ^ input.charCodeAt(index), 3432918353);
    h = (h << 13) | (h >>> 19);
  }

  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRandom(seed: string): RandomGenerator {
  const seedFactory = xmur3(seed);
  const nextFloat = mulberry32(seedFactory());

  return {
    next: () => nextFloat(),
    int(min, max) {
      return Math.floor(nextFloat() * (max - min + 1)) + min;
    },
    pick(items) {
      return items[Math.floor(nextFloat() * items.length)];
    },
    weightedPick(items) {
      const total = items.reduce((sum, item) => sum + item.weight, 0);
      const target = nextFloat() * total;
      let running = 0;
      for (const item of items) {
        running += item.weight;
        if (running >= target) {
          return item.value;
        }
      }
      return items[items.length - 1].value;
    }
  };
}
