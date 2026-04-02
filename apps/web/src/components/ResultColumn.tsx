import { motion, useReducedMotion } from "framer-motion";
import type { SearchResponse } from "../types";
import { formatConcept, formatStock } from "../lib/format";

interface ResultColumnProps {
  title: string;
  caption: string;
  response?: SearchResponse;
  loading?: boolean;
  compareAgainst?: SearchResponse;
  onSelect: (result: SearchResponse["results"][number]) => void;
  activeProductId?: string;
  variant?: "baseline" | "personalized";
}

function rankMap(response?: SearchResponse): Map<string, number> {
  return new Map(response?.results.map((result) => [result.product.id, result.rank]) ?? []);
}

export function ResultColumn({
  title,
  caption,
  response,
  loading,
  compareAgainst,
  onSelect,
  activeProductId,
  variant = "baseline"
}: ResultColumnProps) {
  const prefersReducedMotion = useReducedMotion();
  const baselineRanks = rankMap(compareAgainst);
  const conceptLabel = response?.queryAnalysis.interpretedConcepts.slice(0, 2).map((concept) => formatConcept(concept)).join(" · ");
  const visibleCount = response?.results.length ?? 0;

  return (
    <section className={`result-column result-column--${variant}`}>
      <header className="result-column__header">
        <div>
          <div className="eyebrow">{caption}</div>
          <h2>{title}</h2>
        </div>
        <div className="result-column__query">
          {response ? `${visibleCount} visible${conceptLabel ? ` · ${conceptLabel}` : ""}` : "Ждет запроса"}
        </div>
      </header>

      <motion.div className="result-list" layout={!prefersReducedMotion}>
        {loading ? <div className="empty-state">Считаю ранжирование…</div> : null}
        {!loading && !response ? <div className="empty-state">Выберите сценарий или выполните поиск вручную.</div> : null}
        {!loading && response && response.results.length === 0 ? <div className="empty-state">Фильтры скрыли все результаты. Ослабьте ограничения, чтобы вернуть выдачу.</div> : null}
        {response?.results.map((result, index) => {
          const originalRank = baselineRanks.get(result.product.id);
          const delta = originalRank ? originalRank - result.rank : 0;
          const isTopResult = index === 0;

          return (
            <motion.button
              key={result.product.id}
              type="button"
              layout={!prefersReducedMotion ? "position" : false}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      delay: index * 0.03,
                      duration: 0.26,
                      layout: { duration: 0.34 }
                    }
              }
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.996 }}
              className={`result-item${activeProductId === result.product.id ? " result-item--active" : ""}${isTopResult ? " result-item--top" : ""}`}
              onClick={() => onSelect(result)}
            >
              <div className="result-item__row">
                <div className="result-item__main">
                  <div className="result-item__topline">
                    <span className="result-item__rank">#{result.rank}</span>
                    {isTopResult ? <span className="delta delta--neutral">top candidate</span> : null}
                    {delta > 0 ? <span className="delta delta--up">↑ {delta}</span> : null}
                    {delta < 0 ? <span className="delta delta--down">↓ {Math.abs(delta)}</span> : null}
                    {variant === "personalized" && delta > 0 ? <span className="delta delta--accent">profile fit</span> : null}
                  </div>
                  <h3>{result.product.title}</h3>
                  <p className="result-item__meta">
                    {result.product.brand} · {result.product.subcategory}
                  </p>
                </div>

                <div className="result-item__scorebox">
                  <span>score</span>
                  <strong>{result.score.final.toFixed(3)}</strong>
                </div>
              </div>

              <p className="result-item__description">{result.product.description}</p>

              <div className="pill-row pill-row--tight">
                <span className="pill">{Math.round(result.product.price).toLocaleString("ru-RU")} ₽</span>
                <span className="pill">{result.product.deliveryDays} дн.</span>
                <span className="pill">{formatStock(result.product.stockStatus)}</span>
              </div>

              <div className="score-chip-row">
                <span className="score-chip">Lexical {result.score.lexical.toFixed(2)}</span>
                <span className="score-chip">Semantic {result.score.semantic.toFixed(2)}</span>
                {variant === "personalized" ? (
                  <span className="score-chip score-chip--accent">Profile {result.score.personalization.toFixed(2)}</span>
                ) : null}
              </div>

              <div className="reason-tags">
                {result.factors.slice(0, 3).map((factor) => (
                  <span key={factor.label} className="reason-tag">
                    {factor.label}
                  </span>
                ))}
              </div>

              {result.explanations[0] ? <p className="result-item__explanation">{result.explanations[0]}</p> : null}
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}
