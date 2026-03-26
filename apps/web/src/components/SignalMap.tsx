import { motion } from "framer-motion";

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
  imageSrc,
  query,
  userLabel,
  concepts,
  baselineTitle,
  hybridTitle,
  personalizedTitle,
  loading
}: SignalMapProps) {
  const orbitConcepts = concepts.slice(0, 3);

  return (
    <div className="signal-map" aria-hidden="true">
      <img className="signal-map__photo" src={imageSrc} alt="" />
      <svg className="signal-map__lines" viewBox="0 0 620 420" preserveAspectRatio="none">
        <defs>
          <linearGradient id="signalLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(139,227,216,0.32)" />
          </linearGradient>
        </defs>
        <path d="M160 210C225 145 295 118 356 124C426 131 485 178 550 184" stroke="url(#signalLine)" strokeWidth="1.5" fill="none" />
        <path d="M160 210C225 258 294 292 362 300C430 308 490 259 550 228" stroke="url(#signalLine)" strokeWidth="1.5" fill="none" />
        <path d="M160 210C200 210 218 210 258 210" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
        <circle cx="160" cy="210" r="88" stroke="rgba(255,255,255,0.08)" fill="none" />
        <circle cx="160" cy="210" r="128" stroke="rgba(255,255,255,0.06)" fill="none" />
      </svg>

      <motion.div
        className="signal-map__core"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <span>Incoming query</span>
        <strong>{query || "Выберите запрос"}</strong>
      </motion.div>

      <motion.div
        className="signal-map__profile"
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.08, duration: 0.45 }}
      >
        <span>Profile prior</span>
        <strong>{userLabel}</strong>
      </motion.div>

      <motion.div
        className="signal-map__node signal-map__node--baseline"
        initial={{ opacity: 0, x: 18, y: -8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.12, duration: 0.45 }}
      >
        <span>Baseline</span>
        <strong>{baselineTitle ?? "BM25 ranking"}</strong>
      </motion.div>

      <motion.div
        className="signal-map__node signal-map__node--hybrid"
        initial={{ opacity: 0, x: 22 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.18, duration: 0.45 }}
      >
        <span>Hybrid</span>
        <strong>{hybridTitle ?? "Semantic bridge"}</strong>
      </motion.div>

      <motion.div
        className="signal-map__node signal-map__node--personalized"
        initial={{ opacity: 0, x: 18, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.24, duration: 0.45 }}
      >
        <span>Personalized</span>
        <strong>{personalizedTitle ?? "Final rerank"}</strong>
      </motion.div>

      <motion.div
        className={`signal-map__pulse${loading ? " signal-map__pulse--live" : ""}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.32, duration: 0.4 }}
      />

      <div className="signal-map__concepts">
        {orbitConcepts.map((concept, index) => (
          <motion.span
            key={concept}
            className={`signal-map__concept signal-map__concept--${index + 1}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 + index * 0.08, duration: 0.35 }}
          >
            {concept}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
