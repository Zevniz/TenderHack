import { beforeAll, describe, expect, test } from "vitest";
import { loadEvents, loadIndex, loadProducts, loadUsers } from "../packages/data/src/loaders";
import { SearchService } from "../packages/search/src/engine";

let service: SearchService;

beforeAll(() => {
  service = new SearchService(loadProducts(), loadUsers(), loadEvents(), loadIndex());
});

describe("search engine", () => {
  test("corrects typos and finds laptops for mobile-work query", () => {
    const response = service.search({
      query: "легкий ноутбукк для выездных сотрудников",
      userId: "user-it-alexei",
      mode: "hybrid",
      topK: 5,
      recordSearch: false
    });

    expect(response.queryAnalysis.correctedTokens.some((token) => token.corrected)).toBe(true);
    expect(response.results[0]?.product.category).toBe("laptops");
    expect(response.results[0]?.score.semantic).toBeGreaterThan(0.3);
  });

  test("detects semantically relevant chairs for all-day comfort", () => {
    const response = service.search({
      query: "кресло на весь день для спины",
      userId: "user-office-irina",
      mode: "hybrid",
      topK: 5,
      recordSearch: false
    });

    expect(response.results[0]?.product.category).toBe("chairs");
    expect(response.queryAnalysis.interpretedConcepts.join(" ")).toContain("эргоном");
  });
});
