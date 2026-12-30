import { useEffect, useRef, useState } from "react";

const SLIDES = [
  {
    id: "tiers",
    tag: "Step 1 · Choose Tier",
    title: "Pick the Right Challenge",
    body: "Start with Easy (1–50, 10 attempts) to warm up, balance odds on Medium (1–100, 7 attempts), or test your nerve on Hard (1–200, 8 attempts).",
    art: (
      <svg viewBox="0 0 260 150" className="slide-svg" role="img" aria-label="Three difficulty tier bars">
        <defs>
          <linearGradient id="gEasy" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="gMed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <linearGradient id="gHard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect x="26" y="74" width="54" height="54" rx="12" fill="url(#gEasy)" opacity="0.92" />
        <text x="53" y="106" textAnchor="middle" fill="#06211e" fontSize="14" fontWeight="700">1–50</text>
        <rect x="103" y="48" width="54" height="80" rx="12" fill="url(#gMed)" opacity="0.92" />
        <text x="130" y="92" textAnchor="middle" fill="#13092e" fontSize="13" fontWeight="700">1–100</text>
        <rect x="180" y="22" width="54" height="106" rx="12" fill="url(#gHard)" opacity="0.92" />
        <text x="207" y="78" textAnchor="middle" fill="#2b0812" fontSize="13" fontWeight="700">1–200</text>
        <line x1="16" y1="132" x2="244" y2="132" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "binary",
    tag: "Step 2 · Smart Strategy",
    title: "Master Binary Search · O(log n)",
    body: "Always guess the midpoint of your remaining range. Each High or Low hint cuts the possibilities in half—guaranteeing a win on Medium in 7 tries!",
    art: (
      <svg viewBox="0 0 260 150" className="slide-svg" role="img" aria-label="Binary search range splitting illustration">
        <defs>
          <linearGradient id="gSplit" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <rect x="20" y="34" width="220" height="22" rx="11" fill="rgba(255,255,255,0.12)" />
        <rect x="20" y="34" width="220" height="22" rx="11" fill="url(#gSplit)" opacity="0.88" />
        <text x="32" y="26" fill="rgba(255,255,255,0.75)" fontSize="11" fontWeight="600">1</text>
        <text x="130" y="26" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">50</text>
        <text x="228" y="26" textAnchor="end" fill="rgba(255,255,255,0.75)" fontSize="11" fontWeight="600">100</text>
        <line x1="130" y1="30" x2="130" y2="74" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="130" y="72" width="110" height="20" rx="10" fill="rgba(34,211,238,0.85)" />
        <text x="185" y="86" textAnchor="middle" fill="#04222c" fontSize="11" fontWeight="700">51–100</text>
        <rect x="130" y="106" width="55" height="20" rx="10" fill="rgba(52,211,153,0.9)" />
        <text x="157" y="120" textAnchor="middle" fill="#052118" fontSize="10" fontWeight="700">75</text>
        <circle cx="157" cy="116" r="22" fill="none" stroke="rgba(52,211,153,0.35)" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: "hints",
    tag: "Step 3 · Live Hints",
    title: "Follow Instant Directional Clues",
    body: "Color-coded guess pills record every try automatically—sky blue means go higher, amber means go lower, and emerald locks in your winning match.",
    art: (
      <svg viewBox="0 0 260 150" className="slide-svg" role="img" aria-label="Guess hint pills illustration">
        <rect x="26" y="30" width="96" height="36" rx="18" fill="rgba(14,165,233,0.22)" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="74" y="53" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontWeight="700">32 ↑ Low</text>
        <rect x="138" y="30" width="96" height="36" rx="18" fill="rgba(249,115,22,0.22)" stroke="#fb923c" strokeWidth="1.8" />
        <text x="186" y="53" textAnchor="middle" fill="#fdba74" fontSize="13" fontWeight="700">68 ↓ High</text>
        <rect x="64" y="88" width="132" height="40" rx="20" fill="rgba(16,185,129,0.26)" stroke="#34d399" strokeWidth="2" />
        <text x="130" y="113" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="700">42 ★ Match!</text>
      </svg>
    ),
  },
  {
    id: "history",
    tag: "Step 4 · Track Progress",
    title: "Persistent CSV Scores & Stats",
    body: "Every completed game saves straight to game_results.csv and updates your win rate, best score, and filterable match history in real time.",
    art: (
      <svg viewBox="0 0 260 150" className="slide-svg" role="img" aria-label="Animated score chart illustration">
        <defs>
          <linearGradient id="gChart" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(139,92,246,0.55)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0.02)" />
          </linearGradient>
        </defs>
        <path d="M 28 112 L 74 84 L 118 96 L 164 52 L 210 38 L 232 28 L 232 126 L 28 126 Z" fill="url(#gChart)" />
        <path d="M 28 112 L 74 84 L 118 96 L 164 52 L 210 38 L 232 28" fill="none" stroke="#a78bfa" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="74" cy="84" r="5" fill="#22d3ee" />
        <circle cx="164" cy="52" r="5" fill="#f472b6" />
        <circle cx="232" cy="28" r="6" fill="#34d399" />
      </svg>
    ),
  },
];

export default function FeatureCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused]);

  function goTo(nextIdx) {
    setIndex((nextIdx + SLIDES.length) % SLIDES.length);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      goTo(delta < 0 ? index + 1 : index - 1);
    }
    touchStartX.current = null;
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    }
  }

  return (
    <section
      className="card carousel-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="How to play slider"
    >
      <div className="card-heading">
        <h2>How to Play &amp; Tips</h2>
        <div className="carousel-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
            title={paused ? "Resume" : "Pause"}
          >
            {paused ? "▶" : "❚❚"}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      </div>

      <div
        className="carousel-viewport"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide) => (
            <article key={slide.id} className="carousel-slide">
              <div className="slide-art-wrap">{slide.art}</div>
              <div className="slide-copy">
                <span className="slide-tag">{slide.tag}</span>
                <h3>{slide.title}</h3>
                <p>{slide.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="carousel-dots" role="tablist" aria-label="Slide pagination">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === index}
            aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            className={`carousel-dot ${idx === index ? "active" : ""}`}
            onClick={() => goTo(idx)}
          />
        ))}
      </div>
    </section>
  );
}
