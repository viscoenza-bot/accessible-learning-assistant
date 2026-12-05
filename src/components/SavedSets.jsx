import { levelName } from '../lib/levels.js';

export default function SavedSets({ sets, onOpen, onDelete, onDeleteAll }) {
  if (!sets.length) return null;
  return (
    <section className="card saved" aria-labelledby="saved-title">
      <h2 id="saved-title" className="panel-title">Saved on this device</h2>
      <p className="hint">These study sets are stored only in this browser. Delete them when you no longer need them.</p>
      <ul className="saved-list">
        {sets.map((s) => (
          <li key={s.id}>
            <span className="saved-name">
              <strong>{s.result.title}</strong>
              <span className="hint-inline">
                {' '}
                · saved {new Date(s.savedAt).toLocaleDateString()} · {levelName(s.readingLevel).toLowerCase()}
              </span>
            </span>
            <span className="saved-actions">
              <button type="button" className="btn btn-secondary btn-small" onClick={() => onOpen(s)}>
                Open<span className="visually-hidden"> {s.result.title}</span>
              </button>
              <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(s.id)}>
                Delete<span className="visually-hidden"> {s.result.title}</span>
              </button>
            </span>
          </li>
        ))}
      </ul>
      {sets.length > 1 && (
        <button type="button" className="btn btn-link" onClick={onDeleteAll}>
          Delete all saved study sets
        </button>
      )}
    </section>
  );
}
