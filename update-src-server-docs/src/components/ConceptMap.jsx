import { useEffect, useId, useMemo, useRef, useState } from 'react';

// Clean a label so it is safe inside Mermaid's quoted label syntax.
const safe = (s) => s.replace(/["`]/g, "'").replace(/[<>{}[\]|#;]/g, ' ').replace(/\s+/g, ' ').trim();

export function toMermaid({ nodes, edges }) {
  const lines = ['flowchart TD'];
  nodes.forEach((n, i) => lines.push(i === 0 ? `  ${n.id}(["${safe(n.label)}"])` : `  ${n.id}["${safe(n.label)}"]`));
  edges.forEach((e) => lines.push(e.label ? `  ${e.from} -->|"${safe(e.label)}"| ${e.to}` : `  ${e.from} --> ${e.to}`));
  if (nodes.length) lines.push(`  classDef main font-weight:bold`, `  class ${nodes[0].id} main`);
  return lines.join('\n');
}

export default function ConceptMap({ map, highContrast }) {
  const [view, setView] = useState('both');
  const [error, setError] = useState('');
  const ref = useRef(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const code = useMemo(() => toMermaid(map), [map]);
  const byId = useMemo(() => Object.fromEntries(map.nodes.map((n) => [n.id, n])), [map]);

  useEffect(() => {
    if (!map.nodes.length || view === 'text') return;
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: highContrast ? 'dark' : 'base',
          themeVariables: highContrast
            ? { primaryColor: '#000000', primaryTextColor: '#ffffff', primaryBorderColor: '#ffff00', lineColor: '#ffff00', fontSize: '18px' }
            : { primaryColor: '#ece9ff', primaryTextColor: '#1b1b1f', primaryBorderColor: '#3b2fc9', lineColor: '#4a4a55', fontSize: '18px', edgeLabelBackground: '#ffffff' },
          flowchart: { htmlLabels: false, useMaxWidth: true, curve: 'basis' },
        });
        const { svg } = await mermaid.render(`cmap-${uid}-${Date.now()}`, code);
        if (cancelled || !ref.current) return;
        ref.current.innerHTML = svg;
        const svgEl = ref.current.querySelector('svg');
        if (svgEl) {
          // The diagram is described by the text outline, so hide the SVG's internal text from screen readers.
          svgEl.setAttribute('aria-hidden', 'true');
          svgEl.setAttribute('focusable', 'false');
          svgEl.removeAttribute('role');
        }
        setError('');
      } catch {
        if (!cancelled) setError('The diagram could not be drawn. The text version below has the same information.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, highContrast, view, uid, map.nodes.length]);

  if (!map.nodes.length) return <p>No concept map was made for these notes.</p>;

  // Text outline: each idea, with what it connects to.
  const outgoing = (id) => map.edges.filter((e) => e.from === id);
  const incoming = (id) => map.edges.filter((e) => e.to === id);

  return (
    <>
      <h3 className="panel-heading">Concept map: how the ideas connect</h3>
      <fieldset className="view-toggle">
        <legend>Show</legend>
        {[
          ['both', 'Diagram and text'],
          ['diagram', 'Diagram only'],
          ['text', 'Text only'],
        ].map(([v, label]) => (
          <label key={v} className="segment">
            <input type="radio" name={`cmap-view-${uid}`} checked={view === v} onChange={() => setView(v)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      {view !== 'text' && (
        <figure className="cmap-figure">
          <div
            ref={ref}
            className="cmap-diagram"
            role="img"
            aria-label={`Concept map diagram with ${map.nodes.length} ideas. The main idea is ${map.nodes[0].label}. ${view === 'both' ? 'A text version follows.' : 'Choose "Text only" or "Diagram and text" for a version a screen reader can read.'}`}
          />
          {error && <p className="field-error">{error}</p>}
          <figcaption className="hint">Arrows point from an idea to a related idea. The word on each arrow says how they are related.</figcaption>
        </figure>
      )}

      {view !== 'diagram' && (
        <section className="cmap-outline" aria-labelledby={`outline-${uid}`}>
          <h4 id={`outline-${uid}`}>Text version of the concept map</h4>
          <ul>
            {map.nodes.map((n, i) => {
              const out = outgoing(n.id);
              const inc = incoming(n.id);
              return (
                <li key={n.id}>
                  <strong>{n.label}</strong>
                  {i === 0 && ' (main idea)'}
                  {(out.length > 0 || inc.length > 0) && (
                    <ul>
                      {out.map((e, k) => (
                        <li key={`o${k}`}>
                          {n.label} → {e.label || 'connects to'} → {byId[e.to]?.label}
                        </li>
                      ))}
                      {inc.map((e, k) => (
                        <li key={`i${k}`} className="incoming">
                          {byId[e.from]?.label} → {e.label || 'connects to'} → {n.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
