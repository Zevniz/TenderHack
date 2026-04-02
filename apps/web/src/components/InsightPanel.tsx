import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { SearchResponse } from "../types";
import { formatStock } from "../lib/format";

interface InsightPanelProps {
  activeProduct?: SearchResponse["results"][number];
  personalizationSummary?: string | null;
  activityMessage?: string;
}

export function InsightPanel({ activeProduct, personalizationSummary, activityMessage }: InsightPanelProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <aside className="insight-panel">
      <section className="insight-panel__section insight-panel__section--accent">
        <div className="eyebrow">Why it moved</div>
        <h2>Почему personalized выше</h2>
        <p>
          {personalizationSummary ??
            "После поиска здесь появится краткое объяснение, почему personalized reranking изменил top выдачи."}
        </p>
        {activityMessage ? (
          <div className="insight-live-note">
            <span>Latest session event</span>
            <strong>{activityMessage}</strong>
          </div>
        ) : null}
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
        <AnimatePresence mode="wait" initial={false}>
          {activeProduct ? (
            <motion.div
              key={activeProduct.product.id}
              className="insight-panel__content"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.26 }}
            >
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
                {activeProduct.factors.slice(0, 4).map((factor, index) => (
                  <div key={factor.label} className="factor-line">
                    <div className="factor-line__header">
                      <span>{factor.label}</span>
                      <span>{factor.value.toFixed(3)}</span>
                    </div>
                    <div className="factor-line__track">
                      <motion.div
                        className="factor-line__fill"
                        initial={prefersReducedMotion ? false : { width: 0 }}
                        animate={{ width: `${Math.min(Math.max(factor.value * 100, 4), 100)}%` }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.36, delay: index * 0.04 }
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="insight-notes">
                {activeProduct.explanations.slice(0, 2).map((explanation) => (
                  <p key={explanation}>{explanation}</p>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="empty"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
            >
              Нажмите на результат в baseline или personalized, чтобы увидеть причины движения и score breakdown.
            </motion.p>
          )}
        </AnimatePresence>
      </section>

      <section className="insight-panel__section">
        <div className="eyebrow">Session Update</div>
        <p>{activityMessage ?? "Клики и просмотры пересобирают short-term сигналы и влияют на personalized ranking."}</p>
      </section>
    </aside>
  );
}
