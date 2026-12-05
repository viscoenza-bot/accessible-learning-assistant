import { forwardRef, useState } from 'react';
import Tabs, { TabPanel } from './Tabs.jsx';
import Summary from './Summary.jsx';
import ConceptMap from './ConceptMap.jsx';
import Vocabulary from './Vocabulary.jsx';
import Flashcards from './Flashcards.jsx';
import Quiz from './Quiz.jsx';
import SourcePanel from './SourcePanel.jsx';
import { LEVELS, levelName } from '../lib/levels.js';
import { CardsIcon, MapIcon, QuizIcon, SummaryIcon, VocabIcon } from './Icons.jsx';

const Results = forwardRef(function Results({ study, busy, highContrast, highlight, onBack, onRegenerate, onSave, onStartOver, onHome, saveMessage }, headingRef) {
  const [tab, setTab] = useState('summary');
  const { result, sections } = study;
  const otherLevels = LEVELS.filter((l) => l.id !== study.readingLevel);

  const tabs = [
    { id: 'summary', label: 'Summary', icon: SummaryIcon, count: result.summary.length },
    { id: 'map', label: 'Concept map', icon: MapIcon },
    { id: 'vocab', label: 'Vocabulary', icon: VocabIcon, count: result.vocabulary.length },
    { id: 'cards', label: 'Flashcards', icon: CardsIcon, count: result.flashcards.length },
    { id: 'quiz', label: 'Quiz', icon: QuizIcon, count: result.quiz.length },
  ];

  return (
    <section className="results" aria-labelledby="results-title">
      <button type="button" className="btn btn-link back-home" onClick={onHome} disabled={busy}>
        ← Back to home
      </button>
      <div className="results-head card">
        <p className="eyebrow">Your study tools</p>
        <h2 id="results-title" ref={headingRef} tabIndex={-1}>
          {result.title}
        </h2>
        <ul className="meta">
          <li>Reading: {levelName(study.readingLevel)}</li>
          {study.isDemo ? <li>Demo results (pre-made, not from the AI)</li> : <li>Made in {study.seconds} seconds</li>}
          <li>{sections.length} note sections</li>
        </ul>
        {result.missing?.length > 0 && (
          <p className="field-error">
            Some parts could not be made this time ({result.missing.join(', ')}). Google's AI was busy. Try a Rewrite button to make them again.
          </p>
        )}
        <p className="ai-note">
          AI can make mistakes. Use the <strong>Check source</strong> buttons to compare each item with your notes.
        </p>
        <div className="result-actions">
          {otherLevels.map((l) => (
            <button key={l.id} type="button" className="btn btn-secondary" onClick={() => onRegenerate(l.id)} disabled={busy}>
              {busy ? 'Working…' : `Rewrite: ${l.name}`}
            </button>
          ))}
          <button type="button" className="btn btn-secondary" onClick={onSave} disabled={busy || study.savedId}>
            {study.savedId ? '✓ Saved on this device' : 'Save on this device'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onStartOver} disabled={busy}>
            Start over with new notes
          </button>
        </div>
        <p role="status" className="status-text">{saveMessage}</p>
      </div>

      <div className="results-grid">
        <div className="card tools">
          <Tabs tabs={tabs} active={tab} onChange={setTab} label="Study tools" />
          <TabPanel id="summary" active={tab}>
            <Summary items={result.summary} />
          </TabPanel>
          <TabPanel id="map" active={tab}>
            {tab === 'map' && <ConceptMap map={result.conceptMap} highContrast={highContrast} />}
          </TabPanel>
          <TabPanel id="vocab" active={tab}>
            <Vocabulary items={result.vocabulary} />
          </TabPanel>
          <TabPanel id="cards" active={tab}>
            <Flashcards items={result.flashcards} />
          </TabPanel>
          <TabPanel id="quiz" active={tab}>
            <Quiz items={result.quiz} />
          </TabPanel>
        </div>
        <SourcePanel sections={sections} highlight={highlight} onBack={onBack} />
      </div>
    </section>
  );
});

export default Results;
