import type { SearchResponse } from "../types";
import { formatStock } from "../lib/format";

interface InsightPanelProps {
  activeProduct?: SearchResponse["results"][number];
  personalizationSummary?: string | null;
  activityMessage?: string;
}

export function InsightPanel({ activeProduct, personalizationSummary, activityMessage }: InsightPanelProps) {
  return (
    <aside className="insight-panel">
      <section className="insight-panel__section insight-panel__section--accent">
        <div className="eyebrow">Why it moved</div>
        <h2>Почему personalized выше</h2>
        <p>
          {personalizationSummary ??
            "После поиска здесь появится краткое объяснение, почему personalized reranking изменил top выдачи."}
        </p>
        {activeProduct ? (
          <div className="insight-chip-row">
            {activeProduct.factors.slice(0, 3).map((factor) => (
              <span key={factor.label} className="insight-chip">
                {factor.label}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="insight-panel__section">
        <div className="eyebrow">Selected Item</div>
        {activeProduct ? (
          <>
            <h3>{activeProduct.product.title}</h3>
            <p className="insight-panel__lead">
              {activeProduct.product.brand} · {activeProduct.product.subcategory}
            </p>

            <div className="insight-stat-grid">
              <div>
                <span>Score</span>
                <strong>{activeProduct.score.final.toFixed(3)}</strong>
              </div>
              <div>
                <span>Price</span>
                <strong>{Math.round(activeProduct.product.price).toLocaleString("ru-RU")} ₽</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>{activeProduct.product.deliveryDays} дн.</strong>
              </div>
              <div>
                <span>Stock</span>
                <strong>{formatStock(activeProduct.product.stockStatus)}</strong>
              </div>
            </div>

            <div className="insight-score-grid">
              <div className="insight-score-card">
                <span>Lexical</span>
                <strong>{activeProduct.score.lexical.toFixed(3)}</strong>
              </div>
              <div className="insight-score-card">
                <span>Semantic</span>
                <strong>{activeProduct.score.semantic.toFixed(3)}</strong>
              </div>
              <div className="insight-score-card insight-score-card--accent">
                <span>Profile boost</span>
                <strong>{activeProduct.score.personalization.toFixed(3)}</strong>
              </div>
            </div>

            <div className="factor-stack">
              {activeProduct.factors.slice(0, 4).map((factor) => (
                <div key={factor.label} className="factor-line">
                  <div className="factor-line__header">
                    <span>{factor.label}</span>
                    <span>{factor.value.toFixed(3)}</span>
                  </div>
                  <div className="factor-line__track">
                    <div className="factor-line__fill" style={{ width: `${Math.min(Math.max(factor.value * 100, 4), 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="insight-notes">
              {activeProduct.explanations.slice(0, 2).map((explanation) => (
                <p key={explanation}>{explanation}</p>
              ))}
            </div>
          </>
        ) : (
          <p>Нажмите на результат в baseline или personalized, чтобы увидеть причины движения и score breakdown.</p>
        )}
      </section>

      <section className="insight-panel__section">
        <div className="eyebrow">Session Update</div>
        <p>{activityMessage ?? "Клики и просмотры пересобирают short-term сигналы и влияют на personalized ranking."}</p>
      </section>
    </aside>
  );
}
