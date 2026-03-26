# Evaluation

## Методика

Оценка строится на synthetic scenarios с graded relevance. Для каждого сценария известны:

- пользователь;
- запрос;
- целевая категория и целевые концепты;
- релевантные товары с оценками `1..3`.

Сравниваются три режима:

- `baseline`: lexical BM25;
- `hybrid`: lexical + semantic fusion;
- `personalized`: hybrid + profile reranking.

## Метрики

| Mode | nDCG@10 | MRR | Precision@5 | Recall@10 | HitRate@5 | Simulated CTR |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline | 0.8114 | 0.9737 | 0.8105 | 0.9263 | 1.0000 | 1.6023 |
| hybrid | 0.8253 | 0.9737 | 0.8526 | 0.9263 | 1.0000 | 1.6605 |
| personalized | 0.8616 | 0.9561 | 0.8632 | 0.9263 | 0.9474 | 1.7813 |

## Что видно по результатам

- semantic layer дает прирост уже поверх нормализованного lexical baseline;
- personalized mode дает самый большой выигрыш по `nDCG@10` и simulated CTR;
- `Recall@10` почти насыщен уже на hybrid, а personalization в основном улучшает порядок внутри top-K;
- `HitRate@5` у personalized чуть ниже, чем у baseline/hybrid: это следствие более агрессивного brand/category bias на части сценариев. Для demo это приемлемый компромисс, потому что order quality и CTR растут сильнее.

## Почему personalized лучше baseline

- baseline хорошо ловит буквальные совпадения, но не знает, что именно этот пользователь обычно выбирает в похожих закупках;
- hybrid добавляет распознавание скрытого intent, например `большой поток`, `переговорная`, `складское покрытие`;
- personalized слой поднимает релевантные товары выше внутри top-K за счет category affinity, brand affinity, short-term поведения и long-term профиля.

## Почему HitRate@5 может быть ниже, а nDCG@10 и CTR важнее

- `HitRate@5` бинарная метрика: она не показывает, насколько высоко поднялся лучший результат;
- `nDCG@10` отражает качество порядка внутри выдачи, а это ближе к реальному UX поиска;
- `simulated CTR` еще лучше соответствует demo-сценарию: если нужный товар оказался выше, шанс клика растет;
- в закупочном поиске важнее показать, что система выносит правильные товары в верхнюю часть выдачи, чем просто сохраняет любой релевантный документ где-то в top-5.

## Артефакты

- JSON summary: [`artifacts/evaluation/metrics.json`](../artifacts/evaluation/metrics.json)
- Final metrics: [`artifacts/evaluation/final_metrics.json`](../artifacts/evaluation/final_metrics.json)
- CSV table: [`artifacts/evaluation/comparison.csv`](../artifacts/evaluation/comparison.csv)
- Markdown report: [`artifacts/evaluation/final_metrics.md`](../artifacts/evaluation/final_metrics.md)

Воспроизводимость: одна команда `npm run eval`.
