import { useState } from "react";

const STORAGE_KEY = "ngg-feedback-notes";

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function FeedbackForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState("Medium");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [notes, setNotes] = useState(loadNotes);

  function validate() {
    const next = {};
    if (name.trim().length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address or leave it blank.";
    }
    if (message.trim().length < 8) {
      next.message = "Please share a short note or feedback (at least 8 characters).";
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setTimeout(() => {
      const entry = {
        id: Date.now(),
        name: name.trim(),
        tier,
        message: message.trim(),
        date: new Date().toLocaleDateString(),
      };
      const updated = [entry, ...notes].slice(0, 3);
      setNotes(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      setName("");
      setEmail("");
      setMessage("");
      setSubmitting(false);
      setSuccess("Thanks! Your feedback was saved successfully.");
    }, 550);
  }

  function handleClearNotes() {
    setNotes([]);
    setSuccess("");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  return (
    <section className="card feedback-card">
      <div className="card-heading">
        <h2>Share Feedback &amp; Ideas</h2>
        <span className="card-hint">Saved in your browser</span>
      </div>

      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="fb-name">Name</label>
            <input
              id="fb-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder="e.g. Pooja"
              className={errors.name ? "input-invalid" : ""}
              disabled={submitting}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fb-email">Email (optional)</label>
            <input
              id="fb-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              placeholder="you@example.com"
              className={errors.email ? "input-invalid" : ""}
              disabled={submitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="fb-tier">Favorite Difficulty</label>
          <select
            id="fb-tier"
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            disabled={submitting}
          >
            <option value="Easy">Easy (1–50)</option>
            <option value="Medium">Medium (1–100)</option>
            <option value="Hard">Hard (1–200)</option>
          </select>
        </div>

        <div className="form-field">
          <div className="label-row">
            <label htmlFor="fb-message">Message</label>
            <span className="char-count">{message.length}/250</span>
          </div>
          <textarea
            id="fb-message"
            rows={3}
            maxLength={250}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
            }}
            placeholder="What feature or challenge should we add next?"
            className={errors.message ? "input-invalid" : ""}
            disabled={submitting}
          />
          {errors.message && <span className="field-error">{errors.message}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting ? (
              <span className="btn-content">
                <span className="btn-spinner" aria-hidden="true" />
                Sending...
              </span>
            ) : (
              "Send Feedback"
            )}
          </button>
        </div>

        {success && (
          <p className="success-toast" role="status">
            <span className="success-icon" aria-hidden="true">✓</span>
            {success}
          </p>
        )}
      </form>

      {notes.length > 0 && (
        <div className="saved-notes">
          <div className="saved-notes-head">
            <h3>Recent Notes</h3>
            <button type="button" className="text-btn" onClick={handleClearNotes}>
              Clear
            </button>
          </div>
          <div className="notes-list">
            {notes.map((note) => (
              <article key={note.id} className="note-item">
                <div className="note-meta">
                  <strong>{note.name}</strong>
                  <span className="note-chip">{note.tier}</span>
                  <span className="note-date">{note.date}</span>
                </div>
                <p>{note.message}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
