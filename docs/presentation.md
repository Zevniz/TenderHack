# Presentation

## Slide 1. Problem

- В закупочных каталогах люди ищут живым русским запросом, а не аккуратными taxonomy labels.
- У разных пользователей похожие запросы должны приводить к разной выдаче.
- Для защиты нужен не только поиск, но и доказуемый uplift на метриках.

## Slide 2. Solution

- Hybrid search: lexical BM25 + semantic intent layer.
- Personalization: category, brand, short-term, long-term, cold-start fallback.
- Explainability: backend и UI показывают, почему товар поднялся вверх.

## Slide 3. Architecture

- React demo UI
- Express API
- Search engine
- Profile engine
- Data/index pipeline
- Evaluation pipeline

## Slide 4. Data

- deterministic synthetic catalog;
- пользователи с ролями и budget tier;
- история `search / view / click / purchase`;
- relevance scenarios для offline evaluation.

## Slide 5. Metrics

- baseline: `nDCG@10 = 0.8114`
- hybrid: `nDCG@10 = 0.8253`
- personalized: `nDCG@10 = 0.8616`
- uplift vs baseline: `+0.0502 nDCG@10`, `+0.1790 simulated CTR`

## Slide 6. Demo

- high-volume MFP for school admin;
- warehouse Wi-Fi for warehouse manager;
- ergonomic chair for office manager;
- optional cold-start + online update.

## Slide 7. Why the solution is credible

- весь стек поднимается локально;
- evaluation воспроизводим одной командой;
- explainability есть и на API, и на UI;
- personalization отделен от baseline и hybrid, поэтому uplift прозрачен.

## Slide 8. Strengths and limitations

Сильные стороны:

- explainable hybrid ranking;
- ясный cold-start fallback;
- measurable improvement;
- demo-ready UI.

Ограничения:

- semantic layer не использует внешнюю embedding-модель;
- данные synthetic;
- для production нужен ingest реального каталога и калибровка весов.

## Speaker notes

- Не продавать проект как «ML black box».
- Делать упор на контролируемость, прозрачность и быстрый перенос на реальный каталог.
- На вопрос про synthetic data сразу переводить разговор к архитектуре и portability.
