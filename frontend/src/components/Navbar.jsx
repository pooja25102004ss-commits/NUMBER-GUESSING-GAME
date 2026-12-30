import { useEffect, useState } from "react";

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "difficulty", label: "Play" },
  { id: "guide", label: "Guide" },
  { id: "stats", label: "Stats" },
  { id: "feedback", label: "Feedback" },
];

export default function Navbar({ themes, theme, onThemeChange, activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleNavClick(e, id) {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <header className={`navbar-wrap ${scrolled ? "scrolled" : ""}`}>
      <nav className="navbar" aria-label="Primary navigation">
        <a
          href="#home"
          className="nav-brand"
          onClick={(e) => handleNavClick(e, "home")}
        >
          <span className="nav-brand-icon" aria-hidden="true">
            ?
          </span>
          <span className="nav-brand-text">GuessLab</span>
        </a>

        <button
          type="button"
          className={`nav-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-menu ${menuOpen ? "open" : ""}`}>
          <ul className="nav-links">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`nav-link ${activeSection === link.id ? "active" : ""}`}
                  onClick={(e) => handleNavClick(e, link.id)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="theme-switcher" aria-label="Theme switcher">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`theme-chip ${theme === item.id ? "active" : ""}`}
                onClick={() => onThemeChange(item.id)}
                aria-pressed={theme === item.id}
              >
                <span className="theme-dot" style={{ background: item.dot }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
