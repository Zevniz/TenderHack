import fs from "node:fs";
import { loadProducts } from "./loaders";
import { buildSearchIndex } from "../../search/src/engine";
import { resolveProjectPath } from "../../shared/src/paths";

function main(): void {
  const products = loadProducts();
  const index = buildSearchIndex(products);
  fs.writeFileSync(
    resolveProjectPath("packages/data/generated/index.json"),
    JSON.stringify(index, null, 2),
    "utf-8"
  );

  console.log(
    JSON.stringify(
      {
        documents: index.documents.length,
        vocabulary: index.vocabulary.length,
        averageDocLength: Number(index.averageDocLength.toFixed(2))
      },
      null,
      2
    )
  );
}

main();
