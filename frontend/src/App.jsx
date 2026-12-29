import { useEffect, useState } from "react";
import { fetchDifficulties, fetchStats, startGame, submitGuess } from "./api.js";
import DifficultyPicker from "./components/DifficultyPicker.jsx";
import GameBoard from "./components/GameBoard.jsx";
import StatsPanel from "./components/StatsPanel.jsx";

export default function App() {
  const [difficulties, setDifficulties] = useState([]);
  const [game, setGame] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function refreshStats() {
    const data = await fetchStats();
    setStats(data);
  }

  useEffect(() => {
    Promise.all([fetchDifficulties(), fetchStats()])
      .then(([diffs, statsData]) => {
        setDifficulties(diffs);
        setStats(statsData);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleStart(difficultyName) {
    setLoading(true);
    setError("");
    try {
      const newGame = await startGame(difficultyName);
      setGame(newGame);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGuess(guess) {
    if (!game) return;
    setLoading(true);
    setError("");
    try {
      const result = await submitGuess(game.game_id, guess);
      setGame((prev) => ({
        ...prev,
        attempts: result.attempts,
        attempts_left: result.attempts_left,
        finished: result.finished,
        outcome: result.outcome,
        secret: result.secret,
        guesses: result.guesses,
      }));
      if (result.finished) {
        await refreshStats();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header className="hero">
        <h1>Number Guessing Game</h1>
        <p>Pick a tier, narrow down the secret number, and beat your best score.</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <DifficultyPicker
        difficulties={difficulties}
        selected={game?.difficulty}
        onStart={handleStart}
        disabled={loading}
      />

      <GameBoard
        game={game}
        onGuess={handleGuess}
        onPlayAgain={() => handleStart(game.difficulty.toLowerCase())}
        loading={loading}
      />

      <StatsPanel stats={stats} />
    </main>
  );
}
