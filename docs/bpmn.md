# BPMN / Process

```mermaid
flowchart LR
  A["Пользователь вводит русский запрос"] --> B["Нормализация, стемминг, typo correction, synonyms"]
  B --> C["Lexical retrieval (BM25)"]
  B --> D["Intent inference и semantic retrieval"]
  C --> E["Hybrid fusion"]
  D --> E
  F["Профиль пользователя: search / view / click / purchase"] --> G["Category / brand / short-term / long-term affinities"]
  G --> H["Personalization reranking"]
  E --> H
  H --> I["Explainability formatter"]
  I --> J["API + UI выдача"]
  J --> K["Новые события пользователя"]
  K --> F
```

## Краткое описание процесса

1. Запрос нормализуется под русский язык.
2. Из запроса одновременно строятся lexical и semantic сигналы.
3. Candidate set проходит hybrid fusion.
4. Если известен пользователь, включается personalization-aware reranking.
5. Backend возвращает результаты вместе с причинами ранжирования и factor breakdown.
6. Новые клики и просмотры сразу усиливают short-term профиль.
