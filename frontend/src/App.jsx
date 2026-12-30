import { useEffect, useState } from "react";
import { fetchDifficulties, fetchStats, startGame, submitGuess } from "./api.js";
import AnimatedBackground from "./components/AnimatedBackground.jsx";
import DifficultyPicker from "./components/DifficultyPicker.jsx";
import FeatureCarousel from "./components/FeatureCarousel.jsx";
import FeedbackForm from "./components/FeedbackForm.jsx";
import GameBoard from "./components/GameBoard.jsx";
import LoadingOverlay from "./components/LoadingOverlay.jsx";
import Navbar from "./components/Navbar.jsx";
import RevealSection from "./components/RevealSection.jsx";
import StatsPanel from "./components/StatsPanel.jsx";

const THEMES = [
  { id: "cosmic", label: "Cosmic", dot: "#8b5cf6" },
  { id: "cyber", label: "Cyber", dot: "#10b981" },
  { id: "ember", label: "Ember", dot: "#f59e0b" },
];

const SECTION_IDS = ["home", "difficulty", "guide", "stats", "feedback"];

export default function App() {
  const [difficulties, setDifficulties] = useState([]);
  const [game, setGame] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("home");
  const [showTop, setShowTop] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("ngg-theme") || "cosmic";
    } catch {
      return "cosmic";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("ngg-theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  async function refreshStats() {
    setRefreshingStats(true);
    setError("");
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshingStats(false);
    }
  }

  useEffect(() => {
    let active = true;
    const minSplash = new Promise((resolve) => setTimeout(resolve, 650));

    Promise.all([
      Promise.all([fetchDifficulties(), fetchStats()]).then(([diffs, statsData]) => {
        if (!active) return;
        setDifficulties(diffs);
        setStats(statsData);
      }),
      minSplash,
    ])
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setBooting(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleScroll() {
      setShowTop(window.scrollY > 360);

      let current = "home";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          current = id;
        }
      }
      setActiveSection(current);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  async function handleStart(difficultyName) {
    setLoading(true);
    setError("");
    try {
      const newGame = await startGame(difficultyName);
      setGame(newGame);
      const board = document.getElementById("board-anchor");
      if (board) {
        board.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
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

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <LoadingOverlay visible={booting} />
      <AnimatedBackground />
      <Navbar
        themes={THEMES}
        theme={theme}
        onThemeChange={setTheme}
        activeSection={activeSection}
      />

      <main className={`container app-shell ${booting ? "is-loading" : "is-ready"}`}>
        <header id="home" className="hero scroll-target">
          <span className="hero-badge">✦ Play · Narrow · Win</span>
          <h1>Number Guessing Game</h1>
          <p>Pick a tier, crack the secret number, and beat your best score.</p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => scrollToSection("difficulty")}
            >
              Start Playing
            </button>
            <button
              type="button"
              className="secondary-btn hero-sec-btn"
              onClick={() => scrollToSection("guide")}
            >
              How to Play
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="text-btn"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        <RevealSection id="difficulty" variant="fade-up" delay={40} className="scroll-target">
          <DifficultyPicker
            difficulties={difficulties}
            selected={game?.difficulty}
            onStart={handleStart}
            disabled={loading}
          />
        </RevealSection>

        <RevealSection id="board-anchor" variant="zoom-in" delay={90} className="scroll-target">
          <GameBoard
            game={game}
            onGuess={handleGuess}
            onPlayAgain={() => handleStart(game.difficulty.toLowerCase())}
            onReset={() => setGame(null)}
            loading={loading}
          />
        </RevealSection>

        <RevealSection id="guide" variant="slide-left" delay={60} className="scroll-target">
          <FeatureCarousel />
        </RevealSection>

        <RevealSection id="stats" variant="slide-right" delay={60} className="scroll-target">
          <StatsPanel
            stats={stats}
            onRefresh={refreshStats}
            refreshing={refreshingStats}
          />
        </RevealSection>

        <RevealSection id="feedback" variant="fade-up" delay={60} className="scroll-target">
          <FeedbackForm />
        </RevealSection>

        <footer className="site-footer">
          <p>GuessLab · Number Guessing Game · Built with React, Vite &amp; FastAPI</p>
        </footer>
      </main>

      <button
        type="button"
        className={`back-to-top ${showTop ? "visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll back to top"
        title="Back to top"
      >
        ↑
      </button>
    </>
  );
}
