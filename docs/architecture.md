# Architecture

## Stack

- Backend: `Node.js + Express + TypeScript`
- Frontend: `React 19 + Vite + Framer Motion`
- Search: custom `TypeScript` engine with BM25, fuzzy matching, synonym expansion and latent concept embeddings
- Personalization: profile builder with recency/frequency weighting and online updates
- Data: deterministic synthetic dataset generator
- Evaluation: offline scenario-based metrics pipeline

## Modules

- `apps/api`: HTTP API, runtime profile updates, access to evaluation and demo scenarios
- `apps/web`: demo console with baseline vs personalized comparison
- `packages/data`: catalog, users, events, scenarios, index generation
- `packages/search`: text normalization, semantic encoder, reranker, explainability
- `packages/eval`: metric calculation and report generation
- `packages/shared`: domain ontology, concept labels, types, RNG helpers

## Search Flow

```mermaid
flowchart LR
  A["Russian query"] --> B["Normalize / tokenize / stem / typo correction"]
  B --> C["Synonym expansion"]
  C --> D["BM25 lexical retrieval"]
  C --> E["Intent + concept inference"]
  E --> F["Semantic dense retrieval"]
  D --> G["Hybrid fusion"]
  F --> G
  H["User profile: search / view / click / purchase"] --> I["Category / brand / concept affinities"]
  I --> J["Personalization reranker"]
  G --> J
  J --> K["Explainability builder"]
  K --> L["API response + UI"]
  L --> M["New events"]
  M --> H
```

## Почему такая архитектура

- Не нужен внешний search cluster: demo поднимается локально и полностью воспроизводим.
- BM25 + ontology-based semantic layer дает объяснимость и управляемость на русскоязычном synthetic procurement domain.
- Персонализация реализована как отдельный слой, поэтому можно честно сравнивать `baseline`, `hybrid` и `personalized`.
- Synthetic pipeline генерирует данные, которые реально показывают cold start, brand affinity и category drift.

## Explainability

Каждый результат содержит:

- lexical совпадения по термам;
- semantic совпадения по latent-концептам;
- personalization reasons: категория, бренд, short-term signal, long-term interest;
- score factors для UI.
