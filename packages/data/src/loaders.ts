import fs from "node:fs";
import { resolveProjectPath } from "../../shared/src/paths";
import type { DatasetBundle, Product, SearchIndex, SearchScenario, User, UserEvent } from "../../shared/src/types";

function readJson<T>(relativePath: string): T {
  const fullPath = resolveProjectPath(relativePath);
  return JSON.parse(fs.readFileSync(fullPath, "utf-8")) as T;
}

export function loadProducts(): Product[] {
  return readJson<Product[]>("packages/data/generated/catalog.json");
}

export function loadUsers(): User[] {
  return readJson<User[]>("packages/data/generated/users.json");
}

export function loadEvents(): UserEvent[] {
  return readJson<UserEvent[]>("packages/data/generated/events.json");
}

export function loadScenarios(): SearchScenario[] {
  return readJson<SearchScenario[]>("packages/data/generated/scenarios.json");
}

export function loadBundle(): DatasetBundle {
  return readJson<DatasetBundle>("packages/data/generated/bundle.json");
}

export function loadIndex(): SearchIndex {
  return readJson<SearchIndex>("packages/data/generated/index.json");
}
