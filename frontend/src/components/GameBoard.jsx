import { useState } from "react";

const FEEDBACK_LABELS = {
  too_low: "Too low! Try a higher number.",
  too_high: "Too high! Try a lower number.",
  correct: "Congratulations! You guessed the number!",
};

export default function GameBoard({ game, onGuess, onPlayAgain, loading }) {
  const [inputValue, setInputValue] = useState("");
  const [validationError, setValidationError] = useState("");

  if (!game) {
    return (
      <section className="card empty-board">
        <p>Select a difficulty above to start a new round.</p>
      </section>
    );
  }

  const lastGuess = game.guesses[game.guesses.length - 1];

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
    <section className="card">
      <div className="board-header">
        <div>
          <span className="badge">{game.difficulty}</span>
          <h2>
            Guess between 1 and {game.max_num}
          </h2>
        </div>
        <div className="attempts-box">
          <span className="attempts-num">{game.attempts_left}</span>
          <span className="attempts-label">attempts left</span>
        </div>
      </div>

      {!game.finished ? (
        <form className="guess-form" onSubmit={handleSubmit}>
          <input
            type="number"
            min={1}
            max={game.max_num}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Enter 1–${game.max_num}`}
            disabled={loading}
            autoFocus
          />
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Checking..." : "Guess"}
          </button>
        </form>
      ) : (
        <div className={`result-banner ${game.outcome === "Won" ? "won" : "lost"}`}>
          <p>
            {game.outcome === "Won"
              ? `You won in ${game.attempts} attempt(s)! The number was ${game.secret}.`
              : `Game over! The secret number was ${game.secret}.`}
          </p>
          <button type="button" className="primary-btn" onClick={onPlayAgain}>
            Play Again
          </button>
        </div>
      )}

      {validationError && <p className="feedback error">{validationError}</p>}

      {!game.finished && lastGuess && (
        <p className={`feedback ${lastGuess.feedback}`}>
          {FEEDBACK_LABELS[lastGuess.feedback]}
        </p>
      )}

      {game.guesses.length > 0 && (
        <div className="history">
          <h3>Your Guesses</h3>
          <div className="pills">
            {game.guesses.map((item, idx) => (
              <span key={idx} className={`pill ${item.feedback}`}>
                {item.guess} (
                {item.feedback === "too_low"
                  ? "Low"
                  : item.feedback === "too_high"
                  ? "High"
                  : "Match"}
                )
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
