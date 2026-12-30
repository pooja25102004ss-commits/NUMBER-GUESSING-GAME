import { useState } from "react";

const FEEDBACK_META = {
  too_low: { icon: "↑", text: "Too low! Try a higher number." },
  too_high: { icon: "↓", text: "Too high! Try a lower number." },
  correct: { icon: "★", text: "Congratulations! You guessed the number!" },
};

const CONFETTI_PIECES = [
  { x: "-160px", y: "-115px", rot: "-160deg", color: "#8b5cf6", delay: "0s" },
  { x: "-120px", y: "-145px", rot: "220deg", color: "#f472b6", delay: "0.03s" },
  { x: "-80px", y: "-125px", rot: "-240deg", color: "#22d3ee", delay: "0.01s" },
  { x: "-40px", y: "-155px", rot: "180deg", color: "#34d399", delay: "0.05s" },
  { x: "0px", y: "-140px", rot: "-190deg", color: "#fbbf24", delay: "0.02s" },
  { x: "45px", y: "-155px", rot: "260deg", color: "#fb7185", delay: "0.04s" },
  { x: "88px", y: "-130px", rot: "-170deg", color: "#a78bfa", delay: "0.01s" },
  { x: "130px", y: "-110px", rot: "210deg", color: "#2dd4bf", delay: "0.06s" },
  { x: "165px", y: "-80px", rot: "-200deg", color: "#f97316", delay: "0.03s" },
  { x: "-165px", y: "-65px", rot: "150deg", color: "#38bdf8", delay: "0.05s" },
  { x: "-60px", y: "-95px", rot: "290deg", color: "#e879f9", delay: "0.08s" },
  { x: "60px", y: "-95px", rot: "-280deg", color: "#a3e635", delay: "0.07s" },
  { x: "-105px", y: "-105px", rot: "140deg", color: "#fde047", delay: "0.09s" },
  { x: "105px", y: "-140px", rot: "-220deg", color: "#60a5fa", delay: "0.06s" },
];

export default function GameBoard({ game, onGuess, onPlayAgain, onReset, loading }) {
  const [inputValue, setInputValue] = useState("");
  const [validationError, setValidationError] = useState("");

  if (!game) {
    return (
      <section className="card empty-board board-transition">
        <div className="empty-icon" aria-hidden="true">
          🎯
        </div>
        <p className="empty-title">Ready to test your intuition?</p>
        <p className="empty-sub">Select a difficulty above to start a new round.</p>
      </section>
    );
  }

  const lastGuess = game.guesses[game.guesses.length - 1];
  const progressPct = game.max_attempts
    ? Math.max(0, Math.min(100, (game.attempts_left / game.max_attempts) * 100))
    : 0;
  const urgencyClass =
    progressPct <= 25 ? "urgent" : progressPct <= 50 ? "caution" : "calm";
  const slug = game.difficulty.toLowerCase();

  function handleSubmit(e) {
    e.preventDefault();
    const parsed = Number.parseInt(inputValue.trim(), 10);
    if (Number.isNaN(parsed) || String(parsed) !== inputValue.trim()) {
      setValidationError("Please enter a valid whole number.");
      return;
    }
    if (parsed < 1 || parsed > game.max_num) {
      setValidationError(`Please guess a number between 1 and ${game.max_num}.`);
      return;
    }
    setValidationError("");
    setInputValue("");
    onGuess(parsed);
  }

  return (
    <section className="card game-card active-glow board-transition" key={game.game_id}>
      <div className="board-header">
        <div>
          <div className="board-meta-row">
            <span className={`badge badge-${slug}`}>{game.difficulty}</span>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setInputValue("");
                setValidationError("");
                onReset();
              }}
              disabled={loading}
            >
              Change Tier
            </button>
          </div>
          <h2>
            Guess between <span className="range-highlight">1</span> and{" "}
            <span className="range-highlight">{game.max_num}</span>
          </h2>
        </div>
        <div className={`attempts-box ${urgencyClass}`} key={game.attempts_left}>
          <span className="attempts-num">{game.attempts_left}</span>
          <span className="attempts-label">attempts left</span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={game.attempts_left}
        aria-valuemin={0}
        aria-valuemax={game.max_attempts}
      >
        <div
          className={`progress-fill ${urgencyClass}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {!game.finished ? (
        <form className="guess-form" onSubmit={handleSubmit}>
          <input
            type="number"
            min={1}
            max={game.max_num}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Enter a number from 1 to ${game.max_num}`}
            disabled={loading}
            autoFocus
          />
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? (
              <span className="btn-content">
                <span className="btn-spinner" aria-hidden="true" />
                Checking...
              </span>
            ) : (
              <span>Guess</span>
            )}
          </button>
        </form>
      ) : (
        <div className={`result-banner ${game.outcome === "Won" ? "won" : "lost"}`}>
          {game.outcome === "Won" && (
            <div className="confetti-burst" aria-hidden="true">
              {CONFETTI_PIECES.map((piece, idx) => (
                <span
                  key={idx}
                  className="confetti-piece"
                  style={{
                    "--tx": piece.x,
                    "--ty": piece.y,
                    "--rot": piece.rot,
                    background: piece.color,
                    animationDelay: piece.delay,
                  }}
                />
              ))}
            </div>
          )}
          <div className="result-copy">
            <span className="result-icon" aria-hidden="true">
              {game.outcome === "Won" ? "🎉" : "💫"}
            </span>
            <p>
              {game.outcome === "Won"
                ? `You won in ${game.attempts} attempt(s)! The number was ${game.secret}.`
                : `Game over! The secret number was ${game.secret}.`}
            </p>
          </div>
          <button type="button" className="primary-btn" onClick={onPlayAgain}>
            <span>Play Again</span>
          </button>
        </div>
      )}

      {validationError && (
        <p className="feedback error" role="alert">
          <span className="feedback-icon" aria-hidden="true">
            !
          </span>
          {validationError}
        </p>
      )}

      {!game.finished && lastGuess && (
        <p key={game.guesses.length} className={`feedback ${lastGuess.feedback}`}>
          <span className="feedback-icon" aria-hidden="true">
            {FEEDBACK_META[lastGuess.feedback].icon}
          </span>
          {FEEDBACK_META[lastGuess.feedback].text}
        </p>
      )}

      {game.guesses.length > 0 && (
        <div className="history">
          <h3>Your Guesses</h3>
          <div className="pills">
            {game.guesses.map((item, idx) => (
              <span key={idx} className={`pill ${item.feedback}`}>
                {item.guess}{" "}
                <span className="pill-tag">
                  {item.feedback === "too_low"
                    ? "↑ Low"
                    : item.feedback === "too_high"
                    ? "↓ High"
                    : "★ Match"}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
