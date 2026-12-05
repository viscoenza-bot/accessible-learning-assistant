import { useSource } from '../lib/sourceContext.js';
import { AlertIcon, SourceIcon } from './Icons.jsx';

// "Check source" buttons. Each one jumps to the part of the notes an item came from,
// so students can check that the AI got it right.
export default function SourceLinks({ sources, context }) {
  const { showSource } = useSource();
  if (!sources?.length) {
    return (
      <p className="source-missing">
        <AlertIcon /> No source found in your notes. Check this one carefully.
      </p>
    );
  }
  return (
    <p className="source-links">
      <span className="source-label">
        <SourceIcon /> Check source:
      </span>
      {sources.map((id) => (
        <button
          key={id}
          type="button"
          className="source-chip"
          aria-label={`Check source: section ${id} of your notes${context ? `, for ${context}` : ''}`}
          onClick={(e) => showSource(id, e.currentTarget)}
        >
          {id}
        </button>
      ))}
    </p>
  );
}
