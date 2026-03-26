# QA / Risk Mitigation

## Почему не использовали внешнюю embedding-модель

Для demo важнее были воспроизводимость, локальный запуск и explainability. Внешняя модель повысила бы инфраструктурную сложность, сетевую зависимость и снизила бы прозрачность. Архитектура уже разделена так, что semantic слой можно заменить на внешние embeddings без переделки API и UI.

## Как решение переносится с synthetic data на реальный каталог

Synthetic data закрывает demo-задачу: показывает hybrid retrieval, personalization, cold start и evaluation. Для реального внедрения нужно заменить генератор данных на ingest каталога и событий, а search/personalization/evaluation слои уже останутся теми же.

## Почему personalized может ухудшать отдельные top-k метрики

Personalized reranking сознательно меняет порядок в top-K под конкретного пользователя. Из-за этого бинарные метрики вроде `HitRate@5` иногда чуть проседают, если один "универсально релевантный" товар уступает месту более персонально подходящему. Зато `nDCG@10` и simulated CTR растут, а это лучше отражает реальный UX поиска.

## Как решается cold start

Cold start обрабатывается через role priors, budget tier и seeded interests. Пока истории нет, система не притворяется, что знает пользователя, а честно использует fallback. После первого же search/click/view профиль начинает обновляться online.

## Как обновляется профиль пользователя online

Backend принимает события `search / view / click / purchase`. После каждого события short-term и long-term affinity карты обновляются в памяти сразу в текущей сессии. Это видно и в explanations, и в профиле UI.

## Как масштабировать решение

- заменить локальный индекс на внешнее search/vector storage;
- хранить профиль пользователя в Redis/Postgres;
- использовать real event stream вместо synthetic history;
- дообучить learning-to-rank или bandit layer поверх текущих explainable features;
- вынести evaluation на production-like judgement set.
