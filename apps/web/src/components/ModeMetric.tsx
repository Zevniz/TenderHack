interface ModeMetricProps {
  label: string;
  metrics?: {
    ndcgAt10: number;
    mrr: number;
    precisionAt5: number;
    recallAt10?: number;
    simulatedCtr: number;
  };
  accent?: boolean;
}

export function ModeMetric({ label, metrics, accent }: ModeMetricProps) {
  return (
    <div className={`mode-metric${accent ? " mode-metric--accent" : ""}`}>
      <div className="mode-metric__head">
        <div className="mode-metric__label">{label}</div>
        {accent ? <span className="mode-metric__badge">best lift</span> : null}
      </div>
      <div className="mode-metric__value-row">
        <div className="mode-metric__value">{metrics ? metrics.ndcgAt10.toFixed(3) : "..."}</div>
        <span>nDCG@10</span>
      </div>
      <div className="mode-metric__meta">
        <span>MRR {metrics ? metrics.mrr.toFixed(3) : "..."}</span>
        <span>P@5 {metrics ? metrics.precisionAt5.toFixed(3) : "..."}</span>
        {metrics?.recallAt10 !== undefined ? <span>R@10 {metrics.recallAt10.toFixed(3)}</span> : null}
        <span>CTR {metrics ? metrics.simulatedCtr.toFixed(3) : "..."}</span>
      </div>
    </div>
  );
}
