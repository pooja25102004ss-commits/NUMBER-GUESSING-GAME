import { useState } from "react";
import AnimatedCounter from "./AnimatedCounter.jsx";

const FILTERS = ["All", "Won", "Lost"];

export default function StatsPanel({ stats, onRefresh, refreshing }) {
  const [filter, setFilter] = useState("All");

  if (!stats) {
    return (
      <section className="card">
        <div className="card-heading">
          <h2>Statistics &amp; History</h2>
          <span className="card-hint">Waiting for API...</span>
        </div>
        <div className="stats-skeleton">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
      </section>
    );
  }

  const filteredGames =
    filter === "All"
      ? stats.recent_games
      : stats.recent_games.filter((row) => row.outcome === filter);

  return (
    <section className="card">
      <div className="card-heading">
        <div>
          <h2>Statistics &amp; History</h2>
          <span className="card-hint">Saved automatically to CSV</span>
        </div>
        {onRefresh && (
          <button
            type="button"
            className={`secondary-btn ${refreshing ? "spinning" : ""}`}
            onClick={onRefresh}
            disabled={refreshing}
          >
            <span className="refresh-icon" aria-hidden="true">↻</span>
            {refreshing ? "Syncing..." : "Refresh"}
          </button>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-box stat-games">
          <span className="stat-value">
            <AnimatedCounter value={stats.total_games} />
          </span>
          <span className="stat-label">Games</span>
        </div>
        <div className="stat-box stat-wins">
          <span className="stat-value">
            <AnimatedCounter value={stats.wins} />
          </span>
          <span className="stat-label">Wins</span>
        </div>
        <div className="stat-box stat-rate">
          <span className="stat-value">
            <AnimatedCounter value={stats.win_rate} decimals={1} suffix="%" />
          </span>
          <span className="stat-label">Win Rate</span>
        </div>
        <div className="stat-box stat-best">
          <span className="stat-value">
            {stats.best_attempts !== null ? (
              <AnimatedCounter value={stats.best_attempts} />
            ) : (
              "—"
            )}
          </span>
          <span className="stat-label">Best Score</span>
        </div>
      </div>

      {stats.recent_games.length === 0 ? (
        <p className="muted">No completed games yet.</p>
      ) : (
        <>
          <div className="filter-row" role="group" aria-label="Filter game history">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-pill ${filter === item ? "active" : ""}`}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredGames.length === 0 ? (
            <p className="muted">No {filter.toLowerCase()} games in recent history.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Difficulty</th>
                    <th>Secret</th>
                    <th>Attempts</th>
                    <th>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGames.map((row, index) => (
                    <tr key={`${row.timestamp}-${index}`}>
                      <td className="time-cell">{row.timestamp}</td>
                      <td>{row.difficulty}</td>
                      <td className="mono-cell">{row.secret}</td>
                      <td className="mono-cell">
                        {row.attempts}/{row.max_attempts}
                      </td>
                      <td>
                        <span className={`outcome-tag ${row.outcome.toLowerCase()}`}>
                          {row.outcome}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
