interface SignalMapProps {
  imageSrc: string;
  query: string;
  userLabel: string;
  concepts: string[];
  baselineTitle?: string;
  hybridTitle?: string;
  personalizedTitle?: string;
  loading?: boolean;
}

export function SignalMap({
  imageSrc: _imageSrc,
  query,
  userLabel,
  concepts,
  baselineTitle,
  hybridTitle,
  personalizedTitle,
  loading
}: SignalMapProps) {
  const visibleConcepts = concepts.slice(0, 4);

  return (
    <div className="signal-map" aria-hidden="true">
      <div className="signal-map__header">
        <div className="signal-map__primary">
          <span>Incoming query</span>
          <strong>{query || "Выберите запрос"}</strong>
        </div>
        <div className="signal-map__status">
          <span>Profile prior</span>
          <strong>{userLabel}</strong>
          <em>{loading ? "Refreshing ranking" : "Profile context ready"}</em>
        </div>
      </div>

      <div className="signal-map__concepts">
        {visibleConcepts.map((concept) => (
          <span key={concept} className="signal-map__concept">
            {concept}
          </span>
        ))}
      </div>

      <div className="signal-map__modes">
        <div className="signal-map__card">
          <span>Baseline</span>
          <strong>{baselineTitle ?? "BM25 ranking"}</strong>
          <p>Pure lexical ordering for the same request.</p>
        </div>
        <div className="signal-map__card">
          <span>Hybrid</span>
          <strong>{hybridTitle ?? "Semantic bridge"}</strong>
          <p>Meaning-aware ranking before personalization.</p>
        </div>
        <div className="signal-map__card signal-map__card--accent">
          <span>Personalized</span>
          <strong>{personalizedTitle ?? "Final rerank"}</strong>
          <p>Final order after profile and session signals.</p>
        </div>
      </div>
    </div>
  );
}
