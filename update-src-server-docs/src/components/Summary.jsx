import SourceLinks from './SourceLinks.jsx';

export default function Summary({ items }) {
  if (!items.length) return <p>No summary was made for these notes.</p>;
  return (
    <>
      <h3 className="panel-heading">Summary: the key ideas</h3>
      <ol className="summary-list">
        {items.map((s, i) => (
          <li key={i} className="summary-item">
            <p className="summary-point">{s.point}</p>
            <SourceLinks sources={s.sources} context={`summary point ${i + 1}`} />
          </li>
        ))}
      </ol>
    </>
  );
}
