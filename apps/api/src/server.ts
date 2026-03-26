import fs from "node:fs";
import express from "express";
import cors from "cors";
import { loadEvents, loadIndex, loadProducts, loadScenarios, loadUsers } from "../../../packages/data/src/loaders";
import { SearchService } from "../../../packages/search/src/engine";
import { resolveProjectPath } from "../../../packages/shared/src/paths";
import type { EventType, SearchMode } from "../../../packages/shared/src/types";

const apiPort = Number(process.env.API_PORT ?? 3001);

function createSearchService(): SearchService {
  return new SearchService(loadProducts(), loadUsers(), loadEvents(), loadIndex());
}

let service = createSearchService();

function safeReadJson(relativePath: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(resolveProjectPath(relativePath), "utf-8"));
  } catch {
    return null;
  }
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    products: service.getProducts().length,
    users: service.getUsers().length,
    time: new Date().toISOString()
  });
});

app.get("/api/users", (_request, response) => {
  response.json(service.getUsers());
});

app.get("/api/demo/scenarios", (_request, response) => {
  response.json(loadScenarios());
});

app.get("/api/evaluation", (_request, response) => {
  response.json(safeReadJson("artifacts/evaluation/metrics.json"));
});

app.get("/api/profile/:userId", (request, response) => {
  const summary = service.getProfileSummary(request.params.userId);
  if (!summary) {
    response.status(404).json({ error: "Unknown user" });
    return;
  }
  response.json(summary);
});

app.get("/api/catalog/:productId", (request, response) => {
  const product = service.getProducts().find((item) => item.id === request.params.productId);
  if (!product) {
    response.status(404).json({ error: "Unknown product" });
    return;
  }
  response.json(product);
});

app.post("/api/search", (request, response) => {
  const query = typeof request.body?.query === "string" ? request.body.query.trim() : "";
  const userId = typeof request.body?.userId === "string" ? request.body.userId : undefined;
  const mode = (request.body?.mode ?? "personalized") as SearchMode;
  const topK = Number(request.body?.topK ?? 8);
  const recordSearch = request.body?.recordSearch !== false;

  if (!query) {
    response.status(400).json({ error: "Query is required" });
    return;
  }

  if (!["baseline", "semantic", "hybrid", "personalized"].includes(mode)) {
    response.status(400).json({ error: "Unsupported search mode" });
    return;
  }

  const payload = service.search({
    query,
    userId,
    mode,
    topK: Number.isFinite(topK) ? topK : 8,
    recordSearch
  });

  response.json(payload);
});

app.post("/api/events", (request, response) => {
  const { userId, productId, query, type } = request.body ?? {};
  if (typeof userId !== "string" || typeof type !== "string") {
    response.status(400).json({ error: "userId and type are required" });
    return;
  }
  if (!["search", "view", "click", "purchase"].includes(type)) {
    response.status(400).json({ error: "Unsupported event type" });
    return;
  }

  const event = service.recordEvent({
    userId,
    productId: typeof productId === "string" ? productId : undefined,
    query: typeof query === "string" ? query : undefined,
    type: type as EventType
  });

  response.json({
    event,
    profile: service.getProfileSummary(userId)
  });
});

app.post("/api/admin/reset", (_request, response) => {
  service = createSearchService();
  response.json({ status: "reset" });
});

app.listen(apiPort, () => {
  console.log(`API server listening on http://127.0.0.1:${apiPort}`);
});
