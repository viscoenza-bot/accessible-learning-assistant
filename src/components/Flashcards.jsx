import { useRef, useState } from 'react';
import SourceLinks from './SourceLinks.jsx';

export default function Flashcards({ items }) {
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(() => new Set());
  const cardRef = useRef(null);

  if (!items.length) return <p>No flashcards were made for these notes.</p>;
  const index = order[pos];
  const card = items[index];

  function go(delta) {
    setPos((p) => Math.min(order.length - 1, Math.max(0, p + delta)));
    setFlipped(false);
  }
  function shuffle() {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setPos(0);
    setFlipped(false);
    cardRef.current?.focus();
  }
  function toggleKnown() {
    setKnown((prev) => {
      const s = new Set(prev);
      s.has(index) ? s.delete(index) : s.add(index);
      return s;
    });
  }

  return (
    <>
      <h3 className="panel-heading">Flashcards</h3>
      <p className="hint">Read the question, think of the answer, then show the answer to check yourself.</p>

      <div className="flash-progress" aria-hidden="true">
        <div className="flash-progress-bar" style={{ width: `${((pos + 1) / order.length) * 100}%` }} />
      </div>

      <div ref={cardRef} tabIndex={-1} className={`flashcard${flipped ? ' flipped' : ''}`} aria-live="polite" aria-atomic="true">
        <p className="flash-counter">
          Card {pos + 1} of {order.length}
          {known.has(index) && <span className="known-badge"> · I know this</span>}
        </p>
        <p className="flash-side-label">{flipped ? 'Answer' : 'Question'}</p>
        <p className="flash-text">{flipped ? card.back : card.front}</p>
        {flipped && <p className="flash-question-reminder">Question: {card.front}</p>}
      </div>

      <div className="flash-controls">
        <button type="button" className="btn btn-primary" onClick={() => setFlipped((f) => !f)}>
          {flipped ? 'Show question' : 'Show answer'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => go(-1)} disabled={pos === 0}>
          ← Previous card
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => go(1)} disabled={pos === order.length - 1}>
          Next card →
        </button>
      </div>
      <div className="flash-controls secondary">
        <button type="button" className="btn btn-secondary" aria-pressed={known.has(index)} onClick={toggleKnown}>
          {known.has(index) ? '✓ Marked as known' : 'Mark as known'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={shuffle}>
          Shuffle cards
        </button>
        <p className="hint">
          You know {known.size} of {items.length} cards.
        </p>
      </div>
      <SourceLinks sources={card.sources} context={`card ${pos + 1}`} />
    </>
  );
}
