export default function StatsPanel({ stats }) {
  if (!stats) {
    return null;
  }

  return (
    <section className="card">
      <h2>Statistics &amp; History</h2>

      <div className="stats-grid">
        <div className="stat-box">
          <span className="stat-value">{stats.total_games}</span>
          <span className="stat-label">Games</span>
        </div>
        <div className="stat-box">
          <span className="stat-value">{stats.wins}</span>
          <span className="stat-label">Wins</span>
        </div>
        <div className="stat-box">
          <span className="stat-value">{stats.win_rate}%</span>
          <span className="stat-label">Win Rate</span>
        </div>
        <div className="stat-box">
          <span className="stat-value">
            {stats.best_attempts !== null ? stats.best_attempts : "—"}
          </span>
          <span className="stat-label">Best Score</span>
        </div>
      </div>

      {stats.recent_games.length === 0 ? (
        <p className="muted">No completed games yet.</p>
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
              {stats.recent_games.map((row, index) => (
                <tr key={index}>
                  <td>{row.timestamp}</td>
                  <td>{row.difficulty}</td>
                  <td>{row.secret}</td>
                  <td>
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
    </section>
  );
}
