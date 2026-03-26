import fs from "node:fs";
import { buildCatalog } from "./catalog";
import { buildScenarios } from "./scenarios";
import { buildEvents, buildUsers } from "./users";
import { resolveProjectPath } from "../../shared/src/paths";
import type { DatasetBundle } from "../../shared/src/types";

const seed = process.env.DATA_SEED ?? "tenderhack-2026";

function writeJson(relativePath: string, value: unknown): void {
  const fullPath = resolveProjectPath(relativePath);
  fs.writeFileSync(fullPath, JSON.stringify(value, null, 2), "utf-8");
}

function main(): void {
  const products = buildCatalog(seed);
  const users = buildUsers();
  const scenarios = buildScenarios(products, users);
  const events = buildEvents(products, users, seed);

  const bundle: DatasetBundle = {
    seed,
    generatedAt: new Date().toISOString(),
    products,
    users,
    events,
    scenarios
  };

  writeJson("packages/data/generated/catalog.json", products);
  writeJson("packages/data/generated/users.json", users);
  writeJson("packages/data/generated/events.json", events);
  writeJson("packages/data/generated/scenarios.json", scenarios);
  writeJson("packages/data/generated/bundle.json", bundle);

  console.log(
    JSON.stringify(
      {
        seed,
        products: products.length,
        users: users.length,
        events: events.length,
        scenarios: scenarios.length
      },
      null,
      2
    )
  );
}

main();
