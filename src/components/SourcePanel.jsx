// "Your notes" panel: the original notes, split into numbered sections.
export default function SourcePanel({ sections, highlight, onBack }) {
  return (
    <aside className="source-panel card" aria-labelledby="notes-title">
      <h2 id="notes-title" className="panel-title">Your notes</h2>
      <p className="hint">Each study item links back to a section here (S1, S2…), so you can check the AI's work.</p>
      <div className="source-scroll" tabIndex={0} role="region" aria-label="Your notes, by section">
        {sections.map((s) => (
          <section
            key={s.id}
            id={`src-${s.id}`}
            tabIndex={-1}
            className={`source-section${highlight === s.id ? ' highlighted' : ''}`}
            aria-labelledby={`src-label-${s.id}`}
          >
            <p className="source-id" id={`src-label-${s.id}`}>
              Section {s.id}
              {highlight === s.id && <span className="visually-hidden"> (the source you selected)</span>}
            </p>
            <p className="source-text">{s.text}</p>
            {highlight === s.id && (
              <button type="button" className="btn btn-secondary btn-small" onClick={onBack}>
                ← Back to where I was
              </button>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}
