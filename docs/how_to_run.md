# How To Run

## 1. Install

```bash
npm install
```

## 2. Build everything

```bash
npm run build
```

Команда последовательно:

1. генерирует synthetic dataset;
2. строит индекс;
3. считает evaluation;
4. собирает API;
5. собирает frontend.

## 3. Start local demo

Terminal 1:

```bash
npm run start:api
```

Terminal 2:

```bash
npm run preview:web
```

## 4. Optional checks

```bash
curl http://127.0.0.1:3001/api/health
curl -I http://127.0.0.1:4173/
npm run test
npm run eval
npm run demo:script
```

После `npm run eval` итоговые артефакты лежат в `artifacts/evaluation/`:

- `final_metrics.json`
- `final_metrics.md`
- `comparison.csv`

## Environment

См. [`.env.example`](../.env.example).

Важные переменные:

- `API_PORT`
- `WEB_PORT`
- `DATA_SEED`
- `TOP_K`
