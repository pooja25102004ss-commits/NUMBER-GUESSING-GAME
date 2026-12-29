export default function DifficultyPicker({ difficulties, selected, onStart, disabled }) {
  return (
    <section className="card">
      <h2>Choose Difficulty</h2>
      <div className="difficulty-grid">
        {difficulties.map((diff) => {
          const isActive = selected?.toLowerCase() === diff.name.toLowerCase();
          return (
            <button
              key={diff.key}
              type="button"
              className={`difficulty-btn ${isActive ? "active" : ""}`}
              onClick={() => onStart(diff.name.toLowerCase())}
              disabled={disabled}
            >
              <span className="diff-name">{diff.name}</span>
              <span className="diff-meta">
                1–{diff.max_num} · {diff.max_attempts} attempts
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
