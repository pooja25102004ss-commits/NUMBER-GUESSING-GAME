export default function LoadingOverlay({ visible, message = "Loading game arena..." }) {
  return (
    <div
      className={`loading-overlay ${visible ? "show" : "hide"}`}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
    >
      <div className="loader-card">
        <div className="loader-orb">
          <div className="loader-ring" />
          <span className="loader-glyph">?</span>
        </div>
        <p className="loader-text">{message}</p>
        <div className="loader-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
