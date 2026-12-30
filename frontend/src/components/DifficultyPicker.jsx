const TIER_META = {
  easy: { icon: "🌱", label: "Relaxed", className: "tier-easy" },
  medium: { icon: "⚡", label: "Balanced", className: "tier-medium" },
  hard: { icon: "🔥", label: "Challenge", className: "tier-hard" },
};

export default function DifficultyPicker({ difficulties, selected, onStart, disabled }) {
  return (
    <section className="card card-delay-1">
      <div className="card-heading">
        <h2>Choose Difficulty</h2>
        <span className="card-hint">Click a tier to start</span>
      </div>
      <div className="difficulty-grid">
        {difficulties.map((diff) => {
          const slug = diff.name.toLowerCase();
          const tier = TIER_META[slug] || { icon: "🎯", label: "Tier", className: "tier-medium" };
          const isActive = selected?.toLowerCase() === slug;
          return (
            <button
              key={diff.key}
              type="button"
              className={`difficulty-btn ${tier.className} ${isActive ? "active" : ""}`}
              onClick={() => onStart(slug)}
              disabled={disabled}
            >
              <div className="diff-top">
                <span className="diff-icon" aria-hidden="true">
                  {tier.icon}
                </span>
                <span className="diff-tag">{tier.label}</span>
              </div>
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
