import { useId, useState } from 'react';
import SourceLinks from './SourceLinks.jsx';

export default function Vocabulary({ items }) {
  const [query, setQuery] = useState('');
  const searchId = useId();
  const q = query.trim().toLowerCase();
  const shown = q ? items.filter((v) => `${v.term} ${v.definition}`.toLowerCase().includes(q)) : items;

  if (!items.length) return <p>No vocabulary words were found in these notes.</p>;
  return (
    <>
      <h3 className="panel-heading">Vocabulary: important words</h3>
      <div className="search-row">
        <label htmlFor={searchId}>Search words</label>
        <input id={searchId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-describedby={`${searchId}-count`} />
        <p id={`${searchId}-count`} className="hint" role="status">
          Showing {shown.length} of {items.length} words
        </p>
      </div>
      <dl className="vocab-list">
        {shown.map((v) => (
          <div key={v.term} className="vocab-item">
            <dt>{v.term}</dt>
            <dd>
              <p>{v.definition}</p>
              <SourceLinks sources={v.sources} context={v.term} />
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
