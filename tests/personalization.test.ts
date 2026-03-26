import { beforeAll, describe, expect, test } from "vitest";
import { loadEvents, loadIndex, loadProducts, loadUsers } from "../packages/data/src/loaders";
import { SearchService } from "../packages/search/src/engine";

let service: SearchService;

beforeAll(() => {
  service = new SearchService(loadProducts(), loadUsers(), loadEvents(), loadIndex());
});

describe("personalization", () => {
  test("reranks coffee differently for office manager and finance manager", () => {
    const office = service.search({
      query: "кофе для переговорной",
      userId: "user-office-irina",
      mode: "personalized",
      topK: 5,
      recordSearch: false
    });
    const finance = service.search({
      query: "кофе для переговорной",
      userId: "user-finance-maria",
      mode: "personalized",
      topK: 5,
      recordSearch: false
    });

    expect(office.results.map((result) => result.product.id)).not.toEqual(
      finance.results.map((result) => result.product.id)
    );
    expect(office.results[0]?.score.personalization).toBeGreaterThan(0);
    expect(finance.results[0]?.score.personalization).toBeGreaterThan(0);
  });

  test("online click updates cold-start profile", () => {
    const before = service.getProfileSummary("user-cold-kirill");
    expect(before?.coldStart).toBe(true);

    const response = service.search({
      query: "кресло для нового офиса",
      userId: "user-cold-kirill",
      mode: "personalized",
      topK: 5,
      recordSearch: false
    });
    const picked = response.results[0];
    service.recordEvent({
      userId: "user-cold-kirill",
      productId: picked.product.id,
      query: "кресло для нового офиса",
      type: "click"
    });

    const after = service.getProfileSummary("user-cold-kirill");
    expect(after?.coldStart).toBe(false);
    expect(after?.topBrands.some((brand) => brand.key === picked.product.brand)).toBe(true);
  });
});
