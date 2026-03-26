# Evaluation Summary

Scenarios: 19

| Mode | nDCG@10 | MRR | Precision@5 | Recall@10 | HitRate@5 | Simulated CTR |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| baseline | 0.8114 | 0.9737 | 0.8105 | 0.9263 | 1.0000 | 1.6023 |
| hybrid | 0.8253 | 0.9737 | 0.8526 | 0.9263 | 1.0000 | 1.6605 |
| personalized | 0.8616 | 0.9561 | 0.8632 | 0.9263 | 0.9474 | 1.7813 |

Hybrid vs baseline: nDCG +0.0139, simulated CTR +0.0582.
Personalized vs baseline: nDCG +0.0502, simulated CTR +0.1790.

Почему personalized сильнее baseline:

- Hybrid слой распознает скрытый intent там, где одних ключевых слов недостаточно.
- Personalized reranking поднимает товары, которые лучше совпадают с категорией, брендом и recent-interest пользователя.
- nDCG@10 и simulated CTR растут, потому что наиболее релевантные результаты поднимаются выше внутри top-K.

Почему HitRate@5 может быть чуть ниже:

- Personalized слой агрессивнее переупорядочивает top-5 под конкретного пользователя.
- На части сценариев это может вытеснить один универсально релевантный товар ради более персонально подходящего.
- Для demo-поиска закупок важнее порядок top результатов и кликабельность, поэтому nDCG@10 и simulated CTR здесь показательнее.

Top scenario samples are available in `artifacts/evaluation/metrics.json`.