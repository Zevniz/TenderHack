import { startTransition, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { InsightPanel } from "./components/InsightPanel";
import { ModeMetric } from "./components/ModeMetric";
import { ProfilePanel } from "./components/ProfilePanel";
import { ResultColumn } from "./components/ResultColumn";
import { formatCategory, formatConcept } from "./lib/format";
import { getJson, postJson } from "./lib/api";
import type { EvaluationSummary, SearchResponse, SearchScenario, User } from "./types";
import "./styles.css";

interface SearchBatch {
  baseline?: SearchResponse;
  hybrid?: SearchResponse;
  personalized?: SearchResponse;
}

type ViewMode = "compare" | "baseline" | "personalized";
type AvailabilityFilter = "all" | "in_stock" | "limited" | "preorder";
type DeliveryFilter = "all" | "fast" | "standard" | "extended";
type PriceFilter = "all" | "economy" | "balanced" | "premium";

function formatTimestamp(timestamp?: string) {
  if (!timestamp) {
    return "Ждет запроса";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [scenarios, setScenarios] = useState<SearchScenario[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationSummary | null>(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedScenarioId, setSelectedScenarioId] = useState("");
  const [query, setQuery] = useState("");
  const [searchBatch, setSearchBatch] = useState<SearchBatch>({});
  const [loading, setLoading] = useState(false);
  const [activeProduct, setActiveProduct] = useState<SearchResponse["results"][number] | undefined>(undefined);
  const [activityMessage, setActivityMessage] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("compare");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");

  useEffect(() => {
    void Promise.all([
      getJson<User[]>("/api/users"),
      getJson<SearchScenario[]>("/api/demo/scenarios"),
      getJson<EvaluationSummary>("/api/evaluation")
    ]).then(([loadedUsers, loadedScenarios, loadedEvaluation]) => {
      const defaultUser = loadedUsers[0];
      const defaultScenario =
        loadedScenarios.find((scenario) => scenario.userId === defaultUser?.id) ?? loadedScenarios[0];

      startTransition(() => {
        setUsers(loadedUsers);
        setScenarios(loadedScenarios);
        setEvaluation(loadedEvaluation);
        setSelectedUserId(defaultUser?.id ?? "");

        if (defaultScenario) {
          setSelectedScenarioId(defaultScenario.id);
          setQuery(defaultScenario.query);
        }
      });

      if (defaultUser && defaultScenario) {
        void runSearch(defaultScenario.query, defaultUser.id);
      }
    });
  }, []);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId),
    [selectedUserId, users]
  );

  const selectedScenario = useMemo(
    () => scenarios.find((scenario) => scenario.id === selectedScenarioId),
    [scenarios, selectedScenarioId]
  );

  const scenarioOptions = useMemo(
    () => scenarios.filter((scenario) => scenario.userId === selectedUserId),
    [scenarios, selectedUserId]
  );

  const correctedTokens = useMemo(
    () =>
      (searchBatch.personalized?.queryAnalysis.correctedTokens ?? []).filter(
        (token) => token.original !== token.normalized || token.corrected
      ),
    [searchBatch.personalized]
  );

  const personalizationSummary = useMemo(() => {
    const baselineTop = searchBatch.baseline?.results[0];
    const personalizedTop = searchBatch.personalized?.results[0];
    if (!baselineTop || !personalizedTop) {
      return null;
    }

    const baselineRank = searchBatch.baseline?.results.find(
      (result) => result.product.id === personalizedTop.product.id
    )?.rank;

    if (baselineRank && baselineRank > 1) {
      return `Персонализация подняла ${personalizedTop.product.brand} с #${baselineRank} до #1 за счёт profile fit и recent intent.`;
    }

    if (baselineTop.product.id !== personalizedTop.product.id) {
      return `Baseline держал наверху ${baselineTop.product.brand}, но personalized переключил top-1 на ${personalizedTop.product.brand}.`;
    }

    return "Top-1 сохранился, но personalized слой переупорядочил верх выдачи и усилил совпадение с профилем.";
  }, [searchBatch.baseline, searchBatch.personalized]);

  const activeConcepts = useMemo(
    () =>
      (
        selectedScenario?.targetConcepts.length
          ? selectedScenario.targetConcepts
          : searchBatch.personalized?.queryAnalysis.interpretedConcepts ?? []
      ).slice(0, 4),
    [searchBatch.personalized?.queryAnalysis.interpretedConcepts, selectedScenario]
  );

  const formattedConcepts = useMemo(() => activeConcepts.map((concept) => formatConcept(concept)), [activeConcepts]);
  const normalizedQuery = searchBatch.personalized?.queryAnalysis.normalizedQuery ?? "Ожидает ввод";
  const personalizedDelta = evaluation?.comparison.personalizedVsBaseline;
  const hybridDelta = evaluation?.comparison.hybridVsBaseline;
  const profileState = searchBatch.personalized?.profileSummary?.coldStart ? "Cold start" : "Learned profile";

  const filterResult = (result: SearchResponse["results"][number]) => {
    if (availabilityFilter !== "all" && result.product.stockStatus !== availabilityFilter) {
      return false;
    }

    if (deliveryFilter === "fast" && result.product.deliveryDays > 2) {
      return false;
    }

    if (deliveryFilter === "standard" && result.product.deliveryDays > 5) {
      return false;
    }

    if (deliveryFilter === "extended" && result.product.deliveryDays <= 5) {
      return false;
    }

    if (priceFilter === "economy" && result.product.price > 50_000) {
      return false;
    }

    if (priceFilter === "balanced" && (result.product.price <= 50_000 || result.product.price > 120_000)) {
      return false;
    }

    if (priceFilter === "premium" && result.product.price <= 120_000) {
      return false;
    }

    return true;
  };

  const applyFilters = (response?: SearchResponse) =>
    response
      ? {
          ...response,
          results: response.results.filter(filterResult)
        }
      : undefined;

  const filteredBaseline = useMemo(
    () => applyFilters(searchBatch.baseline),
    [searchBatch.baseline, availabilityFilter, deliveryFilter, priceFilter]
  );
  const filteredHybrid = useMemo(
    () => applyFilters(searchBatch.hybrid),
    [searchBatch.hybrid, availabilityFilter, deliveryFilter, priceFilter]
  );
  const filteredPersonalized = useMemo(
    () => applyFilters(searchBatch.personalized),
    [searchBatch.personalized, availabilityFilter, deliveryFilter, priceFilter]
  );

  const activeBaselineRank = activeProduct
    ? searchBatch.baseline?.results.find((result) => result.product.id === activeProduct.product.id)?.rank
    : undefined;
  const activePersonalizedRank = activeProduct
    ? searchBatch.personalized?.results.find((result) => result.product.id === activeProduct.product.id)?.rank
    : undefined;
  const activeMovement =
    activeBaselineRank && activePersonalizedRank ? activeBaselineRank - activePersonalizedRank : undefined;
  const selectedItemMovementLabel =
    activeMovement === undefined
      ? "Клик по карточке обновит short-term профиль"
      : activeMovement > 0
        ? `#${activeBaselineRank} → #${activePersonalizedRank} в personalized`
        : activeMovement < 0
          ? `Ниже на ${Math.abs(activeMovement)} позиции в personalized`
          : "Позиция стабильна в обоих режимах";

  const visibleSummary = `${filteredBaseline?.results.length ?? 0} baseline / ${filteredPersonalized?.results.length ?? 0} personalized`;
  const currentTimestamp = filteredPersonalized?.generatedAt ?? filteredBaseline?.generatedAt;
  const showBaseline = viewMode === "compare" || viewMode === "baseline";
  const showPersonalized = viewMode === "compare" || viewMode === "personalized";
  const viewModeLabel =
    viewMode === "compare" ? "Side-by-side" : viewMode === "baseline" ? "Baseline only" : "Personalized only";

  async function runSearch(nextQuery = query, nextUserId = selectedUserId) {
    if (!nextQuery.trim()) {
      return;
    }

    setLoading(true);
    setActivityMessage("Собираю baseline, hybrid и personalized выдачу для сравнения.");

    try {
      const [baseline, hybrid, personalized] = await Promise.all([
        postJson<SearchResponse>("/api/search", {
          query: nextQuery,
          userId: nextUserId,
          mode: "baseline",
          topK: 6,
          recordSearch: false
        }),
        postJson<SearchResponse>("/api/search", {
          query: nextQuery,
          userId: nextUserId,
          mode: "hybrid",
          topK: 6,
          recordSearch: false
        }),
        postJson<SearchResponse>("/api/search", {
          query: nextQuery,
          userId: nextUserId,
          mode: "personalized",
          topK: 6,
          recordSearch: true
        })
      ]);

      setSearchBatch({ baseline, hybrid, personalized });
      setActiveProduct(personalized.results[0] ?? baseline.results[0]);
      setActivityMessage("Выдача обновлена. Клик по карточке сразу пересобирает short-term профиль.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectScenario(scenarioId: string) {
    const scenario = scenarios.find((item) => item.id === scenarioId);
    if (!scenario) {
      return;
    }

    setSelectedScenarioId(scenarioId);
    setQuery(scenario.query);
    setActivityMessage(scenario.description);
    await runSearch(scenario.query, scenario.userId);
  }

  async function handleUserChange(nextUserId: string) {
    setSelectedUserId(nextUserId);
    const scenario = scenarios.find((item) => item.userId === nextUserId);

    if (scenario) {
      setSelectedScenarioId(scenario.id);
      setQuery(scenario.query);
      await runSearch(scenario.query, nextUserId);
    }
  }

  async function handleResultClick(result: SearchResponse["results"][number]) {
    setActiveProduct(result);
    if (!selectedUserId) {
      return;
    }

    await postJson("/api/events", {
      userId: selectedUserId,
      productId: result.product.id,
      query,
      type: "click"
    });

    setActivityMessage(`Клик по ${result.product.brand} ${result.product.subcategory.toLowerCase()} добавлен в short-term профиль.`);

    const personalized = await postJson<SearchResponse>("/api/search", {
      query,
      userId: selectedUserId,
      mode: "personalized",
      topK: 6,
      recordSearch: false
    });

    setSearchBatch((previous) => ({ ...previous, personalized }));
  }

  return (
    <div className="app-shell">
      <motion.aside
        className="app-sidebar"
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.32 }}
      >
        <div className="app-sidebar__brand">
          <div className="app-sidebar__logo">TS</div>
          <div>
            <strong>Tender Smart Search</strong>
            <span>Procurement Ledger</span>
          </div>
        </div>

        <nav className="app-sidebar__nav" aria-label="Primary">
          <button className="nav-item" type="button">Dashboard</button>
          <button className="nav-item nav-item--active" type="button">Smart Search</button>
          <button className="nav-item" type="button">Catalog</button>
          <button className="nav-item" type="button">Suppliers</button>
          <button className="nav-item" type="button">Audit</button>
        </nav>

        <button className="sidebar-primary" type="button">
          New Search Run
        </button>

        <div className="app-sidebar__footer">
          <button className="nav-item nav-item--ghost" type="button">Support</button>
          <button className="nav-item nav-item--ghost" type="button">Account</button>
        </div>
      </motion.aside>

      <div className="app-main">
        <motion.header
          className="app-header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
        >
          <label className="app-header__search" htmlFor="global-query-input">
            <span className="search-input__icon">⌕</span>
            <input
              id="global-query-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search procurement data..."
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void runSearch();
                }
              }}
            />
          </label>

          <nav className="app-header__tabs" aria-label="Workspace">
            <button className="tab-item tab-item--active" type="button">Procurement Search</button>
            <button className="tab-item" type="button">Signals</button>
            <button className="tab-item" type="button">Ranking Audit</button>
          </nav>

          <div className="app-header__meta">
            <span className="status-pill">TenderHack 2026</span>
            <span className={`status-pill${loading ? " status-pill--live" : ""}`}>{loading ? "Updating" : "Ready"}</span>
          </div>
        </motion.header>

        <main className="canvas">
          <section className="page-hero">
            <div>
              <h1>Personalized Search Matrix</h1>
              <p>
                Сравнение baseline и profile-aware ранжирования для закупочного каталога. Один запрос, один профиль,
                прозрачное объяснение изменений в выдаче.
              </p>
            </div>
            <div className="page-hero__meta">
              <span className="status-pill">{selectedUser?.department ?? "Профиль не выбран"}</span>
              <span className="status-pill">{selectedScenario ? formatCategory(selectedScenario.targetCategory) : "Категория не выбрана"}</span>
              <span className={`status-pill${searchBatch.personalized?.profileSummary?.coldStart ? "" : " status-pill--success"}`}>
                {profileState}
              </span>
            </div>
          </section>

          <section className="content-grid">
            <motion.aside
              className="setup-pane"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.35 }}
            >
              <section className="panel setup-card">
                <div className="eyebrow">Workspace Setup</div>
                <h2>Профиль и сценарий</h2>

                <label className="field-label" htmlFor="user-select">
                  Пользователь
                </label>
                <select id="user-select" value={selectedUserId} onChange={(event) => void handleUserChange(event.target.value)}>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} · {user.department}
                    </option>
                  ))}
                </select>

                <div className="sidebar-mini-grid">
                  <div>
                    <span>Сценариев</span>
                    <strong>{scenarioOptions.length}</strong>
                  </div>
                  <div>
                    <span>Категория</span>
                    <strong>{selectedScenario ? formatCategory(selectedScenario.targetCategory) : "—"}</strong>
                  </div>
                </div>

                {selectedScenario ? (
                  <div className="panel-note">
                    <span>Focus</span>
                    <p>{selectedScenario.expectedInsights[0] ?? selectedScenario.description}</p>
                  </div>
                ) : null}
              </section>

              <section className="panel setup-card">
                <div className="eyebrow">Scenarios</div>
                <div className="scenario-list">
                  {scenarioOptions.map((scenario) => (
                    <button
                      key={scenario.id}
                      className={`scenario-button${selectedScenarioId === scenario.id ? " scenario-button--active" : ""}`}
                      type="button"
                      onClick={() => void handleSelectScenario(scenario.id)}
                    >
                      <span>{scenario.query}</span>
                      <small>{scenario.description}</small>
                    </button>
                  ))}
                </div>
              </section>

              <ProfilePanel user={selectedUser} response={searchBatch.personalized} activityMessage={activityMessage} />
            </motion.aside>

            <motion.section
              className="workspace-pane"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.35 }}
            >
              <section className="query-workspace">
                <div className="query-workspace__header">
                  <div>
                    <div className="eyebrow">Search Command</div>
                    <h2>Запрос и режим ранжирования</h2>
                  </div>
                  <div className="query-workspace__summary">
                    <div className="search-shell__summary-item">
                      <span>Visible</span>
                      <strong>{visibleSummary}</strong>
                    </div>
                    <div className="search-shell__summary-item">
                      <span>Updated</span>
                      <strong>{formatTimestamp(currentTimestamp)}</strong>
                    </div>
                  </div>
                </div>

                <div className="search-shell__bar">
                  <label className="search-input" htmlFor="query-input">
                    <span className="search-input__icon">⌕</span>
                    <input
                      id="query-input"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Найдите товар, категорию или задачу закупки"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          void runSearch();
                        }
                      }}
                    />
                  </label>
                  <button className="primary-button" type="button" onClick={() => void runSearch()}>
                    Execute Search
                  </button>
                </div>

                <div className="query-workspace__controls">
                  <div className="segment-group" role="tablist" aria-label="View mode">
                    <button
                      className={`segment-button${viewMode === "compare" ? " segment-button--active" : ""}`}
                      type="button"
                      onClick={() => setViewMode("compare")}
                    >
                      Side-by-side
                    </button>
                    <button
                      className={`segment-button${viewMode === "baseline" ? " segment-button--active" : ""}`}
                      type="button"
                      onClick={() => setViewMode("baseline")}
                    >
                      Baseline
                    </button>
                    <button
                      className={`segment-button${viewMode === "personalized" ? " segment-button--active" : ""}`}
                      type="button"
                      onClick={() => setViewMode("personalized")}
                    >
                      Personalized
                    </button>
                  </div>

                  <div className="filter-row">
                    <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value as AvailabilityFilter)}>
                      <option value="all">Любая доступность</option>
                      <option value="in_stock">Только в наличии</option>
                      <option value="limited">Ограниченный остаток</option>
                      <option value="preorder">Под заказ</option>
                    </select>
                    <select value={deliveryFilter} onChange={(event) => setDeliveryFilter(event.target.value as DeliveryFilter)}>
                      <option value="all">Любой срок поставки</option>
                      <option value="fast">До 2 дней</option>
                      <option value="standard">До 5 дней</option>
                      <option value="extended">Больше 5 дней</option>
                    </select>
                    <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value as PriceFilter)}>
                      <option value="all">Любой бюджет</option>
                      <option value="economy">До 50k</option>
                      <option value="balanced">50k–120k</option>
                      <option value="premium">120k+</option>
                    </select>
                  </div>
                </div>

                <div className="search-shell__signals">
                  <span className="pill">нормализовано: {normalizedQuery}</span>
                  {formattedConcepts.map((concept) => (
                    <span key={concept} className="pill pill--accent">
                      {concept}
                    </span>
                  ))}
                  {correctedTokens.map((token) => (
                    <span key={`${token.original}-${token.normalized}`} className="pill">
                      {token.original} → {token.normalized}
                    </span>
                  ))}
                </div>
              </section>

              {personalizationSummary ? (
                <section className="recommendation-banner">
                  <div className="recommendation-banner__icon">↗</div>
                  <div className="recommendation-banner__copy">
                    <div className="eyebrow">Ranking Insight</div>
                    <strong>{personalizationSummary}</strong>
                    <p>{selectedScenario?.description ?? "Персонализированный слой учитывает профиль, историю и intent запроса."}</p>
                  </div>
                  <div className="recommendation-banner__meta">
                    <span className="recommendation-stat">View {viewModeLabel}</span>
                    <span className="recommendation-stat">Profile {profileState}</span>
                  </div>
                </section>
              ) : null}

              <section className="board-shell">
                <div className="board-shell__header">
                  <div>
                    <div className="eyebrow">Comparison Workspace</div>
                    <h2>Baseline vs personalized ranking</h2>
                    <p>Нейтральный lexical слой слева, profile-aware reranking справа. Inspector показывает причину движения выбранного товара.</p>
                  </div>
                  <div className="board-shell__legend">
                    <span className="legend-chip">Baseline = neutral ranking</span>
                    <span className="legend-chip legend-chip--accent">Personalized = profile fit + session intent</span>
                  </div>
                </div>

                <div className="board-shell__body">
                  <div className={`compare-board compare-board--${viewMode}`}>
                    {showBaseline ? (
                      <ResultColumn
                        title="Baseline"
                        caption="Neutral ranking"
                        response={filteredBaseline}
                        loading={loading}
                        activeProductId={activeProduct?.product.id}
                        onSelect={handleResultClick}
                        variant="baseline"
                      />
                    ) : null}

                    {showPersonalized ? (
                      <ResultColumn
                        title="Personalized"
                        caption="Profile-aware ranking"
                        response={filteredPersonalized}
                        loading={loading}
                        compareAgainst={filteredBaseline}
                        activeProductId={activeProduct?.product.id}
                        onSelect={handleResultClick}
                        variant="personalized"
                      />
                    ) : null}
                  </div>

                  <div className="board-shell__inspector">
                    <InsightPanel
                      activeProduct={activeProduct}
                      personalizationSummary={personalizationSummary}
                      activityMessage={activityMessage}
                    />
                  </div>
                </div>
              </section>

              <section className="summary-strip">
                <article className="summary-card">
                  <span>Query</span>
                  <strong>{normalizedQuery}</strong>
                  <p>{selectedScenario?.description ?? "Свободный поисковый запрос без заранее заданного сценария."}</p>
                </article>
                <article className="summary-card">
                  <span>Profile state</span>
                  <strong>{profileState}</strong>
                  <p>
                    {searchBatch.personalized?.profileSummary?.coldStart
                      ? "Используются роль, департамент и первые session signals."
                      : "Учитываются long-term и short-term предпочтения пользователя."}
                  </p>
                </article>
                <article className="summary-card summary-card--accent">
                  <span>Uplift</span>
                  <strong>{personalizedDelta ? `+${personalizedDelta.ndcgDelta.toFixed(3)} nDCG@10` : "—"}</strong>
                  <p>{personalizedDelta ? `CTR +${personalizedDelta.ctrDelta.toFixed(3)} vs baseline` : "Метрики появятся после следующего поиска."}</p>
                </article>
                <article className="summary-card">
                  <span>Selected item</span>
                  <strong>{activeProduct ? `${activeProduct.product.brand} · ${activeProduct.product.subcategory}` : "Ещё не выбран"}</strong>
                  <p>{activeProduct ? selectedItemMovementLabel : activityMessage || "Клик по карточке обновит short-term профиль."}</p>
                </article>
              </section>

              <section className="metrics-strip">
                <ModeMetric label="Baseline" metrics={evaluation?.summary?.baseline} />
                <ModeMetric label="Hybrid" metrics={evaluation?.summary?.hybrid} />
                <ModeMetric label="Personalized" metrics={evaluation?.summary?.personalized} accent />
              </section>

              <AnimatePresence>
                {filteredHybrid ? (
                  <motion.section
                    className="hybrid-strip"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                  >
                    <div className="eyebrow">Hybrid reference</div>
                    <strong>{filteredHybrid.results[0]?.product.title ?? "—"}</strong>
                    <p>
                      Hybrid даёт промежуточный слой между baseline и personalized.
                      {hybridDelta ? ` +${hybridDelta.ndcgDelta.toFixed(3)} nDCG@10 против baseline.` : ""}
                    </p>
                  </motion.section>
                ) : null}
              </AnimatePresence>
            </motion.section>
          </section>
        </main>
      </div>
    </div>
  );
}
