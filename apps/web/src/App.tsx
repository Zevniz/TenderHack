import { startTransition, useEffect, useMemo, useState } from "react";
import { InsightPanel } from "./components/InsightPanel";
import { ModeMetric } from "./components/ModeMetric";
import { ProfilePanel } from "./components/ProfilePanel";
import { ResultColumn } from "./components/ResultColumn";
import { SignalMap } from "./components/SignalMap";
import { formatCategory, formatConcept, formatRole } from "./lib/format";
import { getJson, postJson } from "./lib/api";
import type { EvaluationSummary, SearchResponse, SearchScenario, User } from "./types";
import "./styles.css";

interface SearchBatch {
  baseline?: SearchResponse;
  hybrid?: SearchResponse;
  personalized?: SearchResponse;
}

type WorkspaceTab = "search" | "signals" | "audit";
type SidebarSection = "dashboard" | "search" | "catalog" | "signals" | "audit";
type ViewMode = "compare" | "baseline" | "personalized";
type AuditMode = "difference" | "full";
type AvailabilityFilter = "all" | "in_stock" | "limited" | "preorder";
type DeliveryFilter = "all" | "fast" | "standard" | "extended";
type PriceFilter = "all" | "economy" | "balanced" | "premium";

function formatTimestamp(timestamp?: string) {
  if (!timestamp) {
    return "Waiting";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function joinList(values: string[]) {
  return values.length ? values.join(", ") : "—";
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
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("search");
  const [sidebarSection, setSidebarSection] = useState<SidebarSection>("search");
  const [viewMode, setViewMode] = useState<ViewMode>("compare");
  const [auditMode, setAuditMode] = useState<AuditMode>("difference");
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

  const activeConcepts = useMemo(
    () =>
      (
        selectedScenario?.targetConcepts.length
          ? selectedScenario.targetConcepts
          : searchBatch.personalized?.queryAnalysis.interpretedConcepts ?? []
      ).slice(0, 4),
    [searchBatch.personalized?.queryAnalysis.interpretedConcepts, selectedScenario]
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
      return `Personalized поднял ${personalizedTop.product.brand} с #${baselineRank} до #1 за счёт profile fit и recent intent.`;
    }

    if (baselineTop.product.id !== personalizedTop.product.id) {
      return `Baseline держал ${baselineTop.product.brand} наверху, но personalized переключил top-1 на ${personalizedTop.product.brand}.`;
    }

    return "Top-1 сохранился, но personalized слой заметно перестроил верх выдачи и усилил совпадение с профилем.";
  }, [searchBatch.baseline, searchBatch.personalized]);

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

  const formattedConcepts = useMemo(() => activeConcepts.map((concept) => formatConcept(concept)), [activeConcepts]);
  const normalizedQuery = searchBatch.personalized?.queryAnalysis.normalizedQuery ?? "Ожидает ввод";
  const personalizedDelta = evaluation?.comparison.personalizedVsBaseline;
  const hybridDelta = evaluation?.comparison.hybridVsBaseline;
  const profileState = searchBatch.personalized?.profileSummary?.coldStart ? "Cold start" : "Learned profile";
  const visibleSummary = `${filteredBaseline?.results.length ?? 0} baseline / ${filteredPersonalized?.results.length ?? 0} personalized`;
  const currentTimestamp = filteredPersonalized?.generatedAt ?? filteredBaseline?.generatedAt;
  const showBaseline = viewMode === "compare" || viewMode === "baseline";
  const showPersonalized = viewMode === "compare" || viewMode === "personalized";

  const topBaseline = filteredBaseline?.results[0];
  const topHybrid = filteredHybrid?.results[0];
  const topPersonalized = filteredPersonalized?.results[0];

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

  const shortTermSignals = searchBatch.personalized?.profileSummary?.shortTermFocus ?? [];
  const longTermSignals = searchBatch.personalized?.profileSummary?.topConcepts ?? [];
  const topBrands = searchBatch.personalized?.profileSummary?.topBrands.map((item) => item.key) ?? [];
  const topCategories = searchBatch.personalized?.profileSummary?.topCategories.map((item) => formatCategory(item.key)) ?? [];
  const heroConcepts = formattedConcepts.length ? formattedConcepts : ["semantic bridge", "budget fit", "delivery window"];
  const liveSignalCount = shortTermSignals.length + Math.max(longTermSignals.length, selectedUser?.seededInterests.concepts.length ?? 0);
  const activeBuyerLabel = selectedUser ? `${selectedUser.name} · ${selectedUser.department}` : "Buyer profile pending";
  const personalizedLiftLabel = personalizedDelta ? `+${personalizedDelta.ndcgDelta.toFixed(3)} nDCG@10` : "Awaiting next run";
  const auditModeLabel = auditMode === "difference" ? "Changed fields only" : "Full comparison";
  const selectedUserInitials =
    selectedUser?.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() ?? "TS";
  const builderStatusLabel = selectedUserId && query.trim() ? "Ready to run" : "Needs input";
  const comparisonModeLabel =
    viewMode === "compare" ? "Side by side" : viewMode === "baseline" ? "Baseline only" : "Personalized only";
  const activeFilterPills = [
    availabilityFilter !== "all" ? (availabilityFilter === "in_stock" ? "In stock only" : availabilityFilter === "limited" ? "Limited stock" : "Preorder only") : null,
    deliveryFilter !== "all" ? (deliveryFilter === "fast" ? "Up to 2 days" : deliveryFilter === "standard" ? "Up to 5 days" : "Over 5 days") : null,
    priceFilter !== "all" ? (priceFilter === "economy" ? "Up to 50k" : priceFilter === "balanced" ? "50k to 120k" : "120k plus") : null
  ].filter(Boolean) as string[];
  const auditWinnerLabel =
    topPersonalized && topBaseline
      ? topPersonalized.product.id === topBaseline.product.id
        ? `${topPersonalized.product.brand} holds top-1`
        : `${topPersonalized.product.brand} replaced ${topBaseline.product.brand}`
      : "Awaiting comparison data";
  const auditScoreDelta =
    topBaseline && topPersonalized ? (topPersonalized.score.final - topBaseline.score.final).toFixed(3) : null;

  const signalEvents = [
    {
      id: "activity",
      label: "Session Update",
      text: activityMessage || "После клика short-term сигналы обновятся здесь.",
      meta: formatTimestamp(currentTimestamp)
    },
    selectedScenario
      ? {
          id: "scenario",
          label: "Scenario Hint",
          text: selectedScenario.expectedInsights[0] ?? selectedScenario.description,
          meta: selectedScenario.query
        }
      : null,
    correctedTokens[0]
      ? {
          id: "token",
          label: "Normalized Token",
          text: `${correctedTokens[0].original} → ${correctedTokens[0].normalized}`,
          meta: correctedTokens[0].corrected ?? "morphology"
        }
      : null,
    topPersonalized
      ? {
          id: "top-item",
          label: "Top Personalized Result",
          text: `${topPersonalized.product.brand} · ${topPersonalized.product.subcategory}`,
          meta: `score ${topPersonalized.score.final.toFixed(3)}`
        }
      : null
  ].filter(Boolean) as Array<{ id: string; label: string; text: string; meta: string }>;

  const rankingMoves = (filteredPersonalized?.results ?? []).slice(0, 5).map((result) => {
    const baselineRank = filteredBaseline?.results.find((item) => item.product.id === result.product.id)?.rank;
    const movement = baselineRank ? baselineRank - result.rank : 0;

    return {
      id: result.product.id,
      title: result.product.title,
      brand: result.product.brand,
      movement,
      score: result.score.final.toFixed(3),
      reason: result.factors[0]?.label ?? "semantic fit"
    };
  });

  const auditRows = useMemo(() => {
    const rows = [
      {
        label: "Item",
        baseline: topBaseline?.product.title ?? "—",
        hybrid: topHybrid?.product.title ?? "—",
        personalized: topPersonalized?.product.title ?? "—"
      },
      {
        label: "Brand",
        baseline: topBaseline?.product.brand ?? "—",
        hybrid: topHybrid?.product.brand ?? "—",
        personalized: topPersonalized?.product.brand ?? "—"
      },
      {
        label: "Category",
        baseline: topBaseline?.product.subcategory ?? "—",
        hybrid: topHybrid?.product.subcategory ?? "—",
        personalized: topPersonalized?.product.subcategory ?? "—"
      },
      {
        label: "Unit Cost",
        baseline: topBaseline ? `${Math.round(topBaseline.product.price).toLocaleString("ru-RU")} ₽` : "—",
        hybrid: topHybrid ? `${Math.round(topHybrid.product.price).toLocaleString("ru-RU")} ₽` : "—",
        personalized: topPersonalized ? `${Math.round(topPersonalized.product.price).toLocaleString("ru-RU")} ₽` : "—"
      },
      {
        label: "Lead Time",
        baseline: topBaseline ? `${topBaseline.product.deliveryDays} дн.` : "—",
        hybrid: topHybrid ? `${topHybrid.product.deliveryDays} дн.` : "—",
        personalized: topPersonalized ? `${topPersonalized.product.deliveryDays} дн.` : "—"
      },
      {
        label: "Lexical",
        baseline: topBaseline ? topBaseline.score.lexical.toFixed(3) : "—",
        hybrid: topHybrid ? topHybrid.score.lexical.toFixed(3) : "—",
        personalized: topPersonalized ? topPersonalized.score.lexical.toFixed(3) : "—"
      },
      {
        label: "Semantic",
        baseline: topBaseline ? topBaseline.score.semantic.toFixed(3) : "—",
        hybrid: topHybrid ? topHybrid.score.semantic.toFixed(3) : "—",
        personalized: topPersonalized ? topPersonalized.score.semantic.toFixed(3) : "—"
      },
      {
        label: "Profile Boost",
        baseline: topBaseline ? topBaseline.score.personalization.toFixed(3) : "—",
        hybrid: topHybrid ? topHybrid.score.personalization.toFixed(3) : "—",
        personalized: topPersonalized ? topPersonalized.score.personalization.toFixed(3) : "—"
      },
      {
        label: "Final Score",
        baseline: topBaseline ? topBaseline.score.final.toFixed(3) : "—",
        hybrid: topHybrid ? topHybrid.score.final.toFixed(3) : "—",
        personalized: topPersonalized ? topPersonalized.score.final.toFixed(3) : "—"
      },
      {
        label: "Lead Reason",
        baseline: topBaseline?.explanations[0] ?? "—",
        hybrid: topHybrid?.explanations[0] ?? "—",
        personalized: topPersonalized?.explanations[0] ?? "—"
      }
    ];

    if (auditMode === "full") {
      return rows;
    }

    return rows.filter(
      (row) => row.baseline !== row.personalized || row.hybrid !== row.personalized || row.baseline !== row.hybrid
    );
  }, [auditMode, topBaseline, topHybrid, topPersonalized]);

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

    const nextActive =
      personalized.results.find((item) => item.product.id === result.product.id) ??
      personalized.results[0] ??
      result;

    setSearchBatch((previous) => ({ ...previous, personalized }));
    setActiveProduct(nextActive);
  }

  function handleClearBuilder() {
    setAvailabilityFilter("all");
    setDeliveryFilter("all");
    setPriceFilter("all");
    setViewMode("compare");
    setAuditMode("difference");
    setQuery(selectedScenario?.query ?? "");
    setActivityMessage("Фильтры сброшены. Можно выполнить новый проход без ограничений.");
  }

  function renderRankingBanner() {
    return (
      <section className="ranking-banner">
        <div className="ranking-banner__lead">
          <div className="ranking-banner__icon">
            <span className="banner-glyph" aria-hidden="true" />
          </div>
          <div className="ranking-banner__copy">
            <div className="eyebrow">Ranking Insight</div>
            <h2>{personalizationSummary ?? "Personalized ranking keeps the comparison workspace ready for the next search."}</h2>
            <p>{selectedScenario?.description ?? "Персонализированный слой учитывает профиль, историю и смысл запроса."}</p>
          </div>
        </div>
        <div className="ranking-banner__stats">
          <div className="ranking-banner__stat">
            <span>Profile State</span>
            <strong>{profileState}</strong>
          </div>
          <div className="ranking-banner__stat">
            <span>Top Personalized</span>
            <strong>{topPersonalized ? `${topPersonalized.product.brand} · #${topPersonalized.rank}` : "Waiting for result"}</strong>
          </div>
          <div className="ranking-banner__stat">
            <span>Updated</span>
            <strong>{formatTimestamp(currentTimestamp)}</strong>
          </div>
        </div>
      </section>
    );
  }

  function renderBuilderPanel() {
    return (
      <aside className="builder-sidebar">
        <div className="builder-sidebar__header">
          <div>
            <div className="eyebrow">Query Builder</div>
            <h2>Search controls</h2>
          </div>
          <button className="link-button" type="button" onClick={handleClearBuilder}>
            Clear All
          </button>
        </div>

        <section className="builder-spotlight">
          <div className="builder-spotlight__top">
            <div>
              <div className="eyebrow">Status</div>
              <strong>{builderStatusLabel}</strong>
            </div>
            <span className={`status-pill${loading ? " status-pill--live" : " status-pill--success"}`}>
              {loading ? "Running" : "Ready"}
            </span>
          </div>
          <p>{selectedScenario?.description ?? "Choose a buyer and scenario, or use the global search field to run a free-form query."}</p>
          <div className="builder-spotlight__meta">
            <span className="pill">Scenarios: {scenarioOptions.length}</span>
            <span className="pill">Filters: {activeFilterPills.length}</span>
            <span className="pill">{comparisonModeLabel}</span>
          </div>
        </section>

        <section className="builder-block">
          <div className="builder-block__head">
            <label className="builder-label" htmlFor="user-select">
              Active Buyer
            </label>
            <span className="builder-inline-meta">{selectedUser ? selectedUser.region : "Profile pending"}</span>
          </div>
          <select id="user-select" value={selectedUserId} onChange={(event) => void handleUserChange(event.target.value)}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.department}
              </option>
            ))}
          </select>
          <div className="builder-note">
            <div className="builder-identity">
              <div className="builder-identity__avatar">{selectedUserInitials}</div>
              <div>
                <strong>{selectedUser?.name ?? "No user selected"}</strong>
                <span>{selectedUser ? `${selectedUser.department} · ${selectedUser.region}` : "Profile will appear here"}</span>
              </div>
            </div>
            {selectedUser ? (
              <div className="pill-row">
                <span className="pill">{formatRole(selectedUser.role)}</span>
                <span className="pill">{selectedUser.budgetTier}</span>
              </div>
            ) : null}
          </div>
        </section>

        <section className="builder-block">
          <div className="builder-block__head">
            <div className="builder-label">Saved Scenarios</div>
            <span className="builder-inline-meta">{scenarioOptions.length} loaded</span>
          </div>
          <div className="scenario-stack">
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

        <section className="builder-block">
          <div className="builder-block__head">
            <div className="builder-label">Comparison Mode</div>
            <span className="builder-inline-meta">{comparisonModeLabel}</span>
          </div>
          <div className="segmented-control" role="tablist" aria-label="View mode">
            <button
              className={`segment-button${viewMode === "compare" ? " segment-button--active" : ""}`}
              type="button"
              onClick={() => setViewMode("compare")}
            >
              Side by side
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
        </section>

        <section className="builder-block">
          <div className="builder-block__head">
            <div className="builder-label">Filters</div>
            <span className="builder-inline-meta">{activeFilterPills.length ? `${activeFilterPills.length} active` : "No limits"}</span>
          </div>
          <div className="builder-fields">
            <label className="builder-field">
              <span>Availability</span>
              <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value as AvailabilityFilter)}>
                <option value="all">Любая доступность</option>
                <option value="in_stock">Только в наличии</option>
                <option value="limited">Ограниченный остаток</option>
                <option value="preorder">Под заказ</option>
              </select>
            </label>
            <label className="builder-field">
              <span>Delivery window</span>
              <select value={deliveryFilter} onChange={(event) => setDeliveryFilter(event.target.value as DeliveryFilter)}>
                <option value="all">Любой срок</option>
                <option value="fast">До 2 дней</option>
                <option value="standard">До 5 дней</option>
                <option value="extended">Больше 5 дней</option>
              </select>
            </label>
            <label className="builder-field">
              <span>Budget tier</span>
              <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value as PriceFilter)}>
                <option value="all">Любой бюджет</option>
                <option value="economy">До 50k</option>
                <option value="balanced">50k–120k</option>
                <option value="premium">120k+</option>
              </select>
            </label>
          </div>
          <div className="chip-row">
            {activeFilterPills.length ? activeFilterPills.map((label) => (
              <span key={label} className="pill pill--accent">
                {label}
              </span>
            )) : <span className="pill">All inventory visible</span>}
          </div>
        </section>

        <section className="builder-block builder-block--soft">
          <div className="builder-block__head">
            <div className="builder-label">Profile Snapshot</div>
            <span className="builder-inline-meta">{profileState}</span>
          </div>
          <div className="builder-kpi-row">
            <div>
              <span>State</span>
              <strong>{profileState}</strong>
            </div>
            <div>
              <span>Visible</span>
              <strong>{visibleSummary}</strong>
            </div>
          </div>
          <div className="chip-row">
            {formattedConcepts.map((concept) => (
              <span key={concept} className="pill pill--accent">
                {concept}
              </span>
            ))}
            {correctedTokens.slice(0, 2).map((token) => (
              <span key={`${token.original}-${token.normalized}`} className="pill">
                {token.original} → {token.normalized}
              </span>
            ))}
          </div>
        </section>

        <div className="builder-action-panel">
          <button className="action-button" type="button" onClick={() => void runSearch()}>
            <span className="button-mark" aria-hidden="true" />
            Execute Query
          </button>
          <p>Recomputes baseline, hybrid and personalized lanes for the current buyer and scenario.</p>
        </div>
      </aside>
    );
  }

  function renderSearchWorkspace() {
    return (
      <section className="workspace-screen">
        <header className="workspace-hero workspace-hero--split">
          <div className="workspace-hero__copy">
            <div className="workspace-kicker">WORKSPACE &gt; PERSONALIZED SEARCH</div>
            <h1>Search workspace</h1>
            <p>
              Сравнивает baseline, hybrid и personalized ranking для активного закупщика и показывает, какие сигналы реально меняют порядок выдачи.
            </p>

            <div className="hero-pill-row">
              <span className={`status-pill status-pill--dark${loading ? " status-pill--live" : ""}`}>
                {loading ? "Recomputing ranking" : "Search workspace live"}
              </span>
              <span className="status-pill status-pill--dark">{profileState}</span>
            </div>

            <div className="hero-stat-row">
              <article className="hero-stat">
                <span>Active Buyer</span>
                <strong>{selectedUser?.name ?? "Select a buyer"}</strong>
                <p>{selectedUser ? `${selectedUser.department} · ${selectedUser.region}` : "Profile appears after data load."}</p>
              </article>
              <article className="hero-stat">
                <span>Signals In Play</span>
                <strong>{liveSignalCount ? `${liveSignalCount} tracked signals` : "Signals pending"}</strong>
                <p>
                  {shortTermSignals.length
                    ? `${shortTermSignals.length} short-term events are actively steering rerank.`
                    : "Long-term priors are loaded; short-term focus updates after search and click events."}
                </p>
              </article>
              <article className="hero-stat hero-stat--accent">
                <span>Lift Vs Baseline</span>
                <strong>{personalizedLiftLabel}</strong>
                <p>
                  {topPersonalized
                    ? `${topPersonalized.product.brand} currently leads the personalized lane.`
                    : "Run a query to compare the leading item across modes."}
                </p>
              </article>
            </div>
          </div>

          <div className="workspace-hero__visual">
            <SignalMap
              imageSrc="/media/team-meeting.jpg"
              query={normalizedQuery !== "Ожидает ввод" ? normalizedQuery : query}
              userLabel={activeBuyerLabel}
              concepts={heroConcepts}
              baselineTitle={topBaseline?.product.brand ?? "Lexical order"}
              hybridTitle={topHybrid?.product.brand ?? "Semantic bridge"}
              personalizedTitle={topPersonalized?.product.brand ?? "Profile rerank"}
              loading={loading}
            />
          </div>
        </header>

        {renderRankingBanner()}

        <section className="surface-panel">
          <div className="surface-panel__header">
            <div>
              <div className="eyebrow">Comparison Workspace</div>
              <h2>Baseline vs personalized ranking</h2>
              <p>Нейтральная выдача слева, profile-aware reranking справа. Inspector объясняет причину движения выбранного товара.</p>
            </div>
            <div className="surface-panel__summary">
              <div>
                <span>Normalized Query</span>
                <strong>{normalizedQuery}</strong>
              </div>
              <div>
                <span>Updated</span>
                <strong>{formatTimestamp(currentTimestamp)}</strong>
              </div>
            </div>
          </div>

          <div className="chip-row chip-row--spaced">
            <span className="pill">query: {normalizedQuery}</span>
            {formattedConcepts.map((concept) => (
              <span key={concept} className="pill pill--accent">
                {concept}
              </span>
            ))}
          </div>

          <div className="comparison-layout">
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

            <InsightPanel
              activeProduct={activeProduct}
              personalizationSummary={personalizationSummary}
              activityMessage={activityMessage}
            />
          </div>
        </section>

        <section className="summary-grid">
          <article className="summary-card">
            <span>Current query</span>
            <strong>{query || "—"}</strong>
            <p>{selectedScenario?.description ?? "Свободный поисковый запрос без заранее заданного сценария."}</p>
          </article>
          <article className="summary-card">
            <span>Profile state</span>
            <strong>{profileState}</strong>
            <p>
              {searchBatch.personalized?.profileSummary?.coldStart
                ? "Используются роль, департамент и стартовые сигналы."
                : "Учитываются long-term и short-term предпочтения пользователя."}
            </p>
          </article>
          <article className="summary-card summary-card--accent">
            <span>Lift vs baseline</span>
            <strong>{personalizedDelta ? `+${personalizedDelta.ndcgDelta.toFixed(3)} nDCG@10` : "—"}</strong>
            <p>{personalizedDelta ? `CTR +${personalizedDelta.ctrDelta.toFixed(3)} против baseline` : "Метрики появятся после следующего поиска."}</p>
          </article>
          <article className="summary-card">
            <span>Selected item</span>
            <strong>{activeProduct ? `${activeProduct.product.brand} · ${activeProduct.product.subcategory}` : "Ещё не выбран"}</strong>
            <p>{activeProduct ? selectedItemMovementLabel : "Нажмите на карточку, чтобы раскрыть причину движения."}</p>
          </article>
        </section>
      </section>
    );
  }

  function renderSignalsWorkspace() {
    return (
      <section className="workspace-screen">
        <header className="workspace-hero workspace-hero--split">
          <div className="workspace-hero__copy">
            <div className="workspace-kicker">SIGNALS &gt; PROFILE MONITOR</div>
            <h1>Signal monitor</h1>
            <p>
              Показывает, как short-term intent, long-term affinity и session events влияют на personalized ranking после каждого запроса и клика.
            </p>

            <div className="hero-pill-row">
              <span className={`status-pill status-pill--dark${loading ? " status-pill--live" : ""}`}>
                {loading ? "Refreshing profile" : "Signal feed active"}
              </span>
              <span className="status-pill status-pill--dark">{profileState}</span>
            </div>

            <div className="hero-stat-row">
              <article className="hero-stat">
                <span>Short-Term Focus</span>
                <strong>{shortTermSignals.length ? `${shortTermSignals.length} live signals` : "Session still cold"}</strong>
                <p>
                  {shortTermSignals.length
                    ? `${formatConcept(shortTermSignals[0].key)} is currently leading the rerank layer.`
                    : "The next search or click event will populate the active short-term profile."}
                </p>
              </article>
              <article className="hero-stat">
                <span>Buyer Affinity</span>
                <strong>{topCategories[0] ?? selectedUser?.seededInterests.categories[0] ?? "Affinity pending"}</strong>
                <p>
                  {topBrands.length || selectedUser?.seededInterests.brands.length
                    ? `Brand pull: ${(topBrands.length ? topBrands : selectedUser?.seededInterests.brands ?? []).slice(0, 2).join(" · ")}`
                    : "Categories and brands will appear once the buyer profile is loaded."}
                </p>
              </article>
              <article className="hero-stat hero-stat--accent">
                <span>Current Lead</span>
                <strong>{topPersonalized ? `${topPersonalized.product.brand} · #${topPersonalized.rank}` : "No ranked winner yet"}</strong>
                <p>{personalizedDelta ? `Average lift ${personalizedLiftLabel} with CTR +${personalizedDelta.ctrDelta.toFixed(3)}.` : "Run a query to compare profile lift against baseline."}</p>
              </article>
            </div>
          </div>

          <div className="workspace-hero__visual">
            <SignalMap
              imageSrc="/media/hero-warehouse.jpg"
              query={normalizedQuery !== "Ожидает ввод" ? normalizedQuery : query}
              userLabel={activeBuyerLabel}
              concepts={heroConcepts}
              baselineTitle={topBaseline?.product.brand ?? "Lexical order"}
              hybridTitle={topHybrid?.product.brand ?? "Semantic bridge"}
              personalizedTitle={topPersonalized?.product.brand ?? "Profile rerank"}
              loading={loading}
            />
          </div>
        </header>

        <section className="metric-strip">
          <article className="metric-card">
            <div className="eyebrow">Short-term Focus</div>
            <strong>{shortTermSignals.length}</strong>
            <p>{shortTermSignals.length ? "Signals currently affecting rerank" : "Signals will appear after interaction"}</p>
          </article>
          <article className="metric-card metric-card--active">
            <div className="eyebrow">Avg Lift</div>
            <strong>{personalizedDelta ? `+${personalizedDelta.ndcgDelta.toFixed(3)}` : "—"}</strong>
            <p>{personalizedDelta ? `CTR +${personalizedDelta.ctrDelta.toFixed(3)} vs baseline` : "Waiting for evaluation data"}</p>
          </article>
          <article className="metric-card">
            <div className="eyebrow">Top Personalized</div>
            <strong>{topPersonalized?.product.brand ?? "—"}</strong>
            <p>{topPersonalized?.product.subcategory ?? "No ranked result yet"}</p>
          </article>
          <article className="metric-card">
            <div className="eyebrow">Current Session</div>
            <strong>{formatTimestamp(currentTimestamp)}</strong>
            <p>{activityMessage || "Session events will appear here"}</p>
          </article>
        </section>

        <section className="signal-layout">
          <div className="signal-main">
            <section className="surface-panel">
              <div className="surface-panel__header">
                <div>
                  <div className="eyebrow">Signal Layers</div>
                  <h2>Profile signals and query interpretation</h2>
                </div>
              </div>

              <div className="signal-grid">
                <article className="signal-card">
                  <div className="signal-card__head">
                    <span className="signal-card__marker" aria-hidden="true" />
                    <strong>Short-term focus</strong>
                  </div>
                  <div className="chip-row">
                    {shortTermSignals.length ? (
                      shortTermSignals.slice(0, 5).map((item) => (
                        <span key={item.key} className="pill pill--accent">
                          {formatConcept(item.key)}
                        </span>
                      ))
                    ) : (
                      <span className="pill">Waiting for click events</span>
                    )}
                  </div>
                </article>

                <article className="signal-card">
                  <div className="signal-card__head">
                    <span className="signal-card__marker" aria-hidden="true" />
                    <strong>Long-term affinity</strong>
                  </div>
                  <div className="chip-row">
                    {(longTermSignals.length ? longTermSignals : selectedUser?.seededInterests.concepts.map((key) => ({ key })) ?? [])
                      .slice(0, 5)
                      .map((item) => (
                        <span key={item.key} className="pill">
                          {formatConcept(item.key)}
                        </span>
                      ))}
                  </div>
                </article>

                <article className="signal-card">
                  <div className="signal-card__head">
                    <span className="signal-card__marker" aria-hidden="true" />
                    <strong>Buyer affinity</strong>
                  </div>
                  <p>Categories: {joinList(topCategories.length ? topCategories : selectedUser?.seededInterests.categories ?? [])}</p>
                  <p>Brands: {joinList(topBrands.length ? topBrands : selectedUser?.seededInterests.brands ?? [])}</p>
                </article>

                <article className="signal-card signal-card--accent">
                  <div className="signal-card__head">
                    <span className="signal-card__marker" aria-hidden="true" />
                    <strong>Live interpretation</strong>
                  </div>
                  <p>{selectedScenario?.description ?? "Scenario insight will appear here after selecting a buyer."}</p>
                  <div className="chip-row">
                    {formattedConcepts.map((concept) => (
                      <span key={concept} className="pill pill--accent">
                        {concept}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            </section>

            <section className="surface-panel">
              <div className="surface-panel__header">
                <div>
                  <div className="eyebrow">Live Activity Feed</div>
                  <h2>Session updates</h2>
                </div>
              </div>

              <div className="event-feed">
                {signalEvents.map((event) => (
                  <article key={event.id} className="event-row">
                    <div className="event-row__meta">
                      <span>{event.label}</span>
                      <strong>{event.meta}</strong>
                    </div>
                    <p>{event.text}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="surface-panel">
              <div className="surface-panel__header">
                <div>
                  <div className="eyebrow">Ranking Changes</div>
                  <h2>Personalized movement ledger</h2>
                </div>
              </div>

              <div className="ledger-table">
                <div className="ledger-table__head">
                  <span>Item</span>
                  <span>Movement</span>
                  <span>Reason</span>
                  <span>Score</span>
                </div>
                {rankingMoves.map((item) => (
                  <button key={item.id} className="ledger-table__row" type="button" onClick={() => {
                    const nextActive = filteredPersonalized?.results.find((result) => result.product.id === item.id);
                    if (nextActive) {
                      setActiveProduct(nextActive);
                    }
                  }}>
                    <span>
                      <strong>{item.brand}</strong>
                      <small>{item.title}</small>
                    </span>
                    <span className={item.movement > 0 ? "trend trend--up" : item.movement < 0 ? "trend trend--down" : "trend"}>
                      {item.movement > 0 ? `↑ ${item.movement}` : item.movement < 0 ? `↓ ${Math.abs(item.movement)}` : "—"}
                    </span>
                    <span>{item.reason}</span>
                    <span>{item.score}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="signal-side">
            <ProfilePanel user={selectedUser} response={searchBatch.personalized} activityMessage={activityMessage} />
            <InsightPanel
              activeProduct={activeProduct}
              personalizationSummary={personalizationSummary}
              activityMessage={activityMessage}
            />
          </div>
        </section>

        <section className="metrics-strip">
          <ModeMetric label="Baseline" metrics={evaluation?.summary?.baseline} />
          <ModeMetric label="Hybrid" metrics={evaluation?.summary?.hybrid} />
          <ModeMetric label="Personalized" metrics={evaluation?.summary?.personalized} accent />
        </section>
      </section>
    );
  }

  function renderAuditWorkspace() {
    return (
      <section className="workspace-screen">
        <header className="workspace-hero workspace-hero--split workspace-hero--audit">
          <div className="workspace-hero__copy">
            <div className="workspace-kicker">AUDIT &gt; COMPARISON MATRIX</div>
            <h1>Ranking audit</h1>
            <p>
              Сопоставляет lexical relevance, semantic fit и profile boost между baseline, hybrid и personalized, чтобы объяснить изменения top result.
            </p>

            <div className="hero-pill-row">
              <span className={`status-pill status-pill--dark${loading ? " status-pill--live" : ""}`}>
                {loading ? "Refreshing comparison" : "Audit workspace ready"}
              </span>
              <span className="status-pill status-pill--dark">{auditModeLabel}</span>
            </div>

            <div className="hero-stat-row">
              <article className="hero-stat">
                <span>Changed Fields</span>
                <strong>{auditRows.length}</strong>
                <p>{auditMode === "difference" ? "Only rows with meaningful mode differences are shown." : "Full specification comparison is visible across all modes."}</p>
              </article>
              <article className="hero-stat">
                <span>Winner Shift</span>
                <strong>{auditWinnerLabel}</strong>
                <p>{personalizationSummary ?? "Choose a ranked item to reveal the exact evidence behind the movement."}</p>
              </article>
              <article className="hero-stat hero-stat--accent">
                <span>Top Score Delta</span>
                <strong>{auditScoreDelta ? `${auditScoreDelta}` : "Awaiting run"}</strong>
                <p>{auditScoreDelta ? `Final score difference between personalized and baseline top-1.` : "Run a search to populate the top-row score comparison."}</p>
              </article>
            </div>
          </div>

          <div className="workspace-hero__visual">
            <div className="audit-hero-panel">
              <div className="audit-hero-panel__head">
                <div>
                  <span>Audit lens</span>
                  <strong>{auditModeLabel}</strong>
                </div>
                <div className="segmented-control segmented-control--tight" role="tablist" aria-label="Audit mode">
                  <button
                    className={`segment-button${auditMode === "difference" ? " segment-button--active" : ""}`}
                    type="button"
                    onClick={() => setAuditMode("difference")}
                  >
                    Difference View
                  </button>
                  <button
                    className={`segment-button${auditMode === "full" ? " segment-button--active" : ""}`}
                    type="button"
                    onClick={() => setAuditMode("full")}
                  >
                    Full Specs
                  </button>
                </div>
              </div>

              <div className="audit-hero-grid">
                <article className="audit-hero-card">
                  <span>Baseline</span>
                  <strong>{topBaseline?.product.brand ?? "—"}</strong>
                  <p>{topBaseline?.product.subcategory ?? "No ranked item"}</p>
                </article>
                <article className="audit-hero-card">
                  <span>Hybrid</span>
                  <strong>{topHybrid?.product.brand ?? "—"}</strong>
                  <p>{topHybrid?.product.subcategory ?? "No ranked item"}</p>
                </article>
                <article className="audit-hero-card audit-hero-card--accent">
                  <span>Personalized</span>
                  <strong>{topPersonalized?.product.brand ?? "—"}</strong>
                  <p>{topPersonalized?.product.subcategory ?? "No ranked item"}</p>
                </article>
              </div>

              <div className="audit-preview">
                <div className="audit-preview__head">
                  <span>Metric</span>
                  <span>Baseline</span>
                  <span>Hybrid</span>
                  <span>Personalized</span>
                </div>
                <div className="audit-preview__row">
                  <span>Final score</span>
                  <strong>{topBaseline ? topBaseline.score.final.toFixed(3) : "—"}</strong>
                  <strong>{topHybrid ? topHybrid.score.final.toFixed(3) : "—"}</strong>
                  <strong>{topPersonalized ? topPersonalized.score.final.toFixed(3) : "—"}</strong>
                </div>
                <div className="audit-preview__row">
                  <span>Profile boost</span>
                  <strong>{topBaseline ? topBaseline.score.personalization.toFixed(3) : "—"}</strong>
                  <strong>{topHybrid ? topHybrid.score.personalization.toFixed(3) : "—"}</strong>
                  <strong>{topPersonalized ? topPersonalized.score.personalization.toFixed(3) : "—"}</strong>
                </div>
              </div>
            </div>
          </div>
        </header>

        {renderRankingBanner()}

        <section className="surface-panel surface-panel--matrix">
          <div className="surface-panel__header">
            <div>
              <div className="eyebrow">Attribute Matrix</div>
              <h2>Mode comparison</h2>
            </div>
            <div className="surface-panel__summary">
              <div>
                <span>Query</span>
                <strong>{normalizedQuery}</strong>
              </div>
              <div>
                <span>Audit Mode</span>
                <strong>{auditModeLabel}</strong>
              </div>
              <div>
                <span>Changed Fields</span>
                <strong>{auditRows.length}</strong>
              </div>
            </div>
          </div>

          <div className="matrix-scroll">
            <table className={`audit-matrix${auditMode === "difference" ? " audit-matrix--difference" : ""}`}>
              <thead>
                <tr>
                  <th>Specification</th>
                  <th>
                    <div className="matrix-item">
                      <span className="eyebrow">Baseline</span>
                      <strong>{topBaseline?.product.brand ?? "—"}</strong>
                      <small>{topBaseline?.product.subcategory ?? "No item"}</small>
                    </div>
                  </th>
                  <th>
                    <div className="matrix-item">
                      <span className="eyebrow">Hybrid</span>
                      <strong>{topHybrid?.product.brand ?? "—"}</strong>
                      <small>{topHybrid?.product.subcategory ?? "No item"}</small>
                    </div>
                  </th>
                  <th>
                    <div className="matrix-item">
                      <span className="eyebrow">Personalized</span>
                      <strong>{topPersonalized?.product.brand ?? "—"}</strong>
                      <small>{topPersonalized?.product.subcategory ?? "No item"}</small>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {auditRows.map((row) => (
                  <tr key={row.label}>
                    <th>{row.label}</th>
                    <td>{row.baseline}</td>
                    <td>{row.hybrid}</td>
                    <td className={row.baseline !== row.personalized ? "active-diff" : ""}>{row.personalized}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="audit-detail-grid">
          <section className="surface-panel">
            <div className="surface-panel__header">
              <div>
                <div className="eyebrow">Evidence Summary</div>
                <h2>Why personalized changed</h2>
              </div>
            </div>
            <div className="detail-grid">
              <article className="detail-card">
                <span>Top movement</span>
                <strong>{selectedItemMovementLabel}</strong>
                <p>{personalizationSummary ?? "После выбора карточки здесь появится краткое объяснение."}</p>
              </article>
              <article className="detail-card">
                <span>Hybrid reference</span>
                <strong>{topHybrid?.product.title ?? "—"}</strong>
                <p>{hybridDelta ? `+${hybridDelta.ndcgDelta.toFixed(3)} nDCG@10 против baseline.` : "Hybrid still waiting for search context."}</p>
              </article>
            </div>
          </section>

          <InsightPanel
            activeProduct={activeProduct}
            personalizationSummary={personalizationSummary}
            activityMessage={activityMessage}
          />
        </section>
      </section>
    );
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-sidebar__brand">
          <div className="app-sidebar__logo">
            <span className="app-sidebar__logo-mark" aria-hidden="true" />
          </div>
          <div>
            <strong>Forge Analytics</strong>
            <span>Enterprise Procurement</span>
          </div>
        </div>

        <nav className="app-sidebar__nav" aria-label="Primary">
          <button className={`nav-item${sidebarSection === "dashboard" ? " nav-item--active" : ""}`} type="button" onClick={() => {
            setSidebarSection("dashboard");
            setWorkspaceTab("signals");
          }}>
            <span className="nav-item__copy">
              <span className="nav-item__title">Dashboard</span>
            </span>
          </button>
          <button className={`nav-item${sidebarSection === "search" ? " nav-item--active" : ""}`} type="button" onClick={() => {
            setSidebarSection("search");
            setWorkspaceTab("search");
            setViewMode("compare");
          }}>
            <span className="nav-item__copy">
              <span className="nav-item__title">Smart Search</span>
            </span>
          </button>
          <button className={`nav-item${sidebarSection === "catalog" ? " nav-item--active" : ""}`} type="button" onClick={() => {
            setSidebarSection("catalog");
            setWorkspaceTab("search");
            setViewMode("baseline");
          }}>
            <span className="nav-item__copy">
              <span className="nav-item__title">Catalog</span>
            </span>
          </button>
          <button className={`nav-item${sidebarSection === "signals" ? " nav-item--active" : ""}`} type="button" onClick={() => {
            setSidebarSection("signals");
            setWorkspaceTab("signals");
          }}>
            <span className="nav-item__copy">
              <span className="nav-item__title">Signals</span>
            </span>
          </button>
          <button className={`nav-item${sidebarSection === "audit" ? " nav-item--active" : ""}`} type="button" onClick={() => {
            setSidebarSection("audit");
            setWorkspaceTab("audit");
          }}>
            <span className="nav-item__copy">
              <span className="nav-item__title">Ranking Audit</span>
            </span>
          </button>
        </nav>

        <div className="sidebar-action-panel">
          <button className="sidebar-primary" type="button" onClick={() => {
            setSidebarSection("search");
            setWorkspaceTab("search");
            setViewMode("compare");
            void runSearch();
          }}>
            <span className="button-mark" aria-hidden="true" />
            New Search Run
          </button>
          <p>Launch a fresh comparison for the active buyer and scenario.</p>
        </div>

        <div className="app-sidebar__footer">
          <div className="sidebar-user">
            <div className="sidebar-user__avatar">{selectedUserInitials}</div>
            <div>
              <strong>{selectedUser?.name ?? "Tender Search"}</strong>
              <span>{selectedUser ? `${selectedUser.department} · ${selectedUser.region}` : "Procurement Lead"}</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <label className="app-header__search" htmlFor="global-query-input">
            <span className="search-glyph" aria-hidden="true" />
            <input
              id="global-query-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search across inventory, SKUs, and procurement requests..."
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void runSearch();
                }
              }}
            />
          </label>

          <nav className="workspace-tabs" aria-label="Workspace tabs">
            <button className={`tab-item${workspaceTab === "search" ? " tab-item--active" : ""}`} type="button" onClick={() => {
              setSidebarSection("search");
              setWorkspaceTab("search");
            }}>
              Procurement Search
            </button>
            <button className={`tab-item${workspaceTab === "signals" ? " tab-item--active" : ""}`} type="button" onClick={() => {
              setSidebarSection("signals");
              setWorkspaceTab("signals");
            }}>
              Signals
            </button>
            <button className={`tab-item${workspaceTab === "audit" ? " tab-item--active" : ""}`} type="button" onClick={() => {
              setSidebarSection("audit");
              setWorkspaceTab("audit");
            }}>
              Ranking Audit
            </button>
          </nav>

          <div className="app-header__actions">
            <span className={`status-pill${loading ? " status-pill--live" : ""}`}>{loading ? "Updating" : "Ready"}</span>
            <span className="header-avatar">{selectedUser?.name.slice(0, 2).toUpperCase() ?? "JD"}</span>
          </div>
        </header>

        <div className="workspace-shell">
          {renderBuilderPanel()}

          <main className="workspace-stage">
            {workspaceTab === "search" ? renderSearchWorkspace() : null}
            {workspaceTab === "signals" ? renderSignalsWorkspace() : null}
            {workspaceTab === "audit" ? renderAuditWorkspace() : null}
          </main>
        </div>
      </div>
    </div>
  );
}
