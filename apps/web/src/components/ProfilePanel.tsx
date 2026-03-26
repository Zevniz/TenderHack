import type { SearchResponse, User } from "../types";
import { formatCategory, formatConcept, formatRole } from "../lib/format";

interface ProfilePanelProps {
  user?: User;
  response?: SearchResponse;
  activityMessage?: string;
}

export function ProfilePanel({ user, response, activityMessage }: ProfilePanelProps) {
  const isColdStart = response?.profileSummary?.coldStart;
  const shortTermSignals = response?.profileSummary?.shortTermFocus ?? [];
  const longTermSignals = response?.profileSummary?.topConcepts ?? [];
  const categorySignals =
    response?.profileSummary?.topCategories.map((item) => formatCategory(item.key)) ?? user?.seededInterests.categories ?? [];
  const brandSignals = response?.profileSummary?.topBrands.map((item) => item.key) ?? user?.seededInterests.brands ?? [];

  return (
    <aside className="profile-panel">
      <section className="profile-panel__section">
        <div className="profile-panel__header">
          <div>
            <div className="eyebrow">User Profile</div>
            <h2>{user?.name ?? "Выберите пользователя"}</h2>
            {user ? <p className="profile-panel__lead">{user.department} · {user.region}</p> : null}
          </div>
          {user ? (
            <span className={`profile-state${isColdStart ? "" : " profile-state--learned"}`}>
              {isColdStart ? "Cold start" : "Learned"}
            </span>
          ) : null}
        </div>

        {user ? (
          <div className="pill-row">
            <span className="pill">{formatRole(user.role)}</span>
            <span className="pill">{user.budgetTier}</span>
          </div>
        ) : null}
      </section>

      <section className="profile-panel__section">
        <div className="eyebrow">Signals</div>
        <div className="profile-block-list">
          <div className="profile-block">
            <strong>Short-term</strong>
            <div className="pill-row">
              {shortTermSignals.length ? (
                shortTermSignals.slice(0, 4).map((item) => (
                  <span key={item.key} className="pill pill--accent">
                    {formatConcept(item.key)}
                  </span>
                ))
              ) : (
                <span className="pill">Ждёт session events</span>
              )}
            </div>
          </div>

          <div className="profile-block">
            <strong>Long-term</strong>
            <div className="pill-row">
              {(longTermSignals.length ? longTermSignals : user?.seededInterests.concepts.map((key) => ({ key })) ?? [])
                .slice(0, 4)
                .map((item) => (
                  <span key={item.key} className="pill">
                    {formatConcept(item.key)}
                  </span>
                ))}
            </div>
          </div>

          <div className="profile-block">
            <strong>Categories</strong>
            <p>{categorySignals.slice(0, 3).join(", ") || "—"}</p>
          </div>

          <div className="profile-block">
            <strong>Brands</strong>
            <p>{brandSignals.slice(0, 3).join(", ") || "—"}</p>
          </div>
        </div>
      </section>

      <section className="profile-panel__section">
        <div className="eyebrow">Session Note</div>
        <p>{activityMessage ?? "После поиска и кликов здесь появятся изменения short-term профиля."}</p>
      </section>
    </aside>
  );
}
