# Tender Smart Search Demo

Full-stack demo проекта интеллектуального персонализированного поиска по каталогу закупок. Репозиторий содержит backend API, frontend UI, модуль гибридного поиска, персонализацию, генерацию синтетических данных, индексацию, evaluation pipeline и demo materials для защиты.

## Что внутри

- русскоязычный поиск с нормализацией, стеммингом, синонимами и typo-tolerance;
- lexical retrieval на BM25;
- semantic retrieval на latent concept embeddings для procurement-intent;
- hybrid fusion и personalization-aware reranking;
- профили пользователей с long-term и short-term сигналами;
- online update профиля по search/view/click/purchase;
- explainability по lexical, semantic и personalization факторам;
- synthetic catalog, users, event history и evaluation scenarios;
- UI для сравнения baseline и personalized выдачи;
- evaluation по `nDCG@10`, `MRR`, `Precision@5`, `Recall@10`, `HitRate@5`, simulated CTR.

## Quick Start

```bash
npm install
npm run build
```

Дальше поднимите API и UI в двух терминалах:

```bash
npm run start:api
npm run preview:web
```

- API: `http://127.0.0.1:3001`
- UI: `http://127.0.0.1:4173`

Если нужно быстро прогнать готовый demo flow:

```bash
npm run demo:script
```

## Ключевые команды

```bash
npm run generate:data   # synthetic catalog + users + events + scenarios
npm run build:index     # индекс BM25 + semantic vectors
npm run eval            # воспроизводимая evaluation-команда
npm run test            # vitest
npm run demo:script     # консольный demo flow через API
```

## Метрики

Последний прогон evaluation:

| Mode | nDCG@10 | MRR | Precision@5 | Recall@10 | HitRate@5 | Simulated CTR |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline | 0.8114 | 0.9737 | 0.8105 | 0.9263 | 1.0000 | 1.6023 |
| hybrid | 0.8253 | 0.9737 | 0.8526 | 0.9263 | 1.0000 | 1.6605 |
| personalized | 0.8616 | 0.9561 | 0.8632 | 0.9263 | 0.9474 | 1.7813 |

- `hybrid` против `baseline`: `+0.0139 nDCG@10`, `+0.0582 simulated CTR`
- `personalized` против `baseline`: `+0.0502 nDCG@10`, `+0.1790 simulated CTR`

## Лучшие demo-сценарии

1. `мфу для большого потока документов` для `user-school-svetlana`: baseline держит `Kyocera`, personalized поднимает `Pantum`.
2. `точка доступа для склада` для `user-warehouse-denis`: baseline держит `Cisco`, personalized поднимает `Ubiquiti`.
3. `удобное кресло на весь день` для `user-office-irina`: baseline держит `Brabix`, personalized поднимает `Everprof`.

Подробный голосовой скрипт: [docs/demo.md](./docs/demo.md)

## Структура проекта

```text
apps/
  api/                 Express API
  web/                 React + Vite demo UI
packages/
  data/                synthetic data generation + loaders + index build
  eval/                quality metrics and evaluation pipeline
  search/              normalization, lexical, semantic, personalization
  shared/              types, domain ontology, helpers
artifacts/evaluation/  generated metrics and report
docs/                  architecture, runbook, demo, presentation materials
scripts/               demo сценарии и вспомогательные CLI
tests/                 vitest smoke coverage
```

## Основные документы

- [Architecture](./docs/architecture.md)
- [How To Run](./docs/how_to_run.md)
- [Evaluation](./docs/evaluation.md)
- [Demo Flow](./docs/demo.md)
- [Presentation](./docs/presentation.md)
- [BPMN / Process](./docs/bpmn.md)
- [QA / Risk Mitigation](./docs/qa.md)
