import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import NotesInput from './components/NotesInput.jsx';
import Results from './components/Results.jsx';
import SavedSets from './components/SavedSets.jsx';
import { AlertIcon } from './components/Icons.jsx';
import { SourceContext } from './lib/sourceContext.js';
import { splitIntoSections } from './lib/sections.js';
import { requestStudySet } from './lib/api.js';
import { useSettings } from './lib/settings.js';
import { DEFAULT_LEVEL } from './lib/levels.js';
import { deleteAll, deleteSet, loadSaved, saveSet } from './lib/storage.js';
import { SAMPLE_NAME, SAMPLE_NOTES, SAMPLE_RESULT } from './sampleData.js';

export default function App() {
  const [settings, updateSettings] = useSettings();
  const [notes, setNotes] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [readingLevel, setReadingLevel] = useState(DEFAULT_LEVEL);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [study, setStudy] = useState(null);
  const [saved, setSaved] = useState(loadSaved);
  const [saveMessage, setSaveMessage] = useState('');
  const [highlight, setHighlight] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);

  const resultsHeadingRef = useRef(null);
  const errorRef = useRef(null);
  const topRef = useRef(null);
  const returnFocusRef = useRef(null);

  // Move keyboard / screen-reader focus to the right place after big changes,
  // so users are never left "lost" on the page (WCAG 2.4.3 Focus Order).
  useEffect(() => {
    if (focusTarget === 'results') resultsHeadingRef.current?.focus();
    if (focusTarget === 'error') errorRef.current?.focus();
    if (focusTarget === 'top') topRef.current?.focus();
    if (focusTarget) setFocusTarget(null);
  }, [focusTarget]);

  const generate = useCallback(async (sections, level, name) => {
    setBusy(true);
    setError('');
    setSaveMessage('');
    setProgress('Making your study tools. This usually takes 15 to 45 seconds. Please wait.');
    const start = performance.now();
    const slowTimer = setTimeout(() => setProgress('Still working. Long notes can take up to a minute.'), 30000);
    try {
      const result = await requestStudySet({ sections, readingLevel: level });
      const seconds = Math.round((performance.now() - start) / 100) / 10;
      setStudy({ sections, result, readingLevel: level, seconds, isDemo: false, sourceName: name });
      setHighlight(null);
      setProgress(`Done. Your study tools are ready. Made in ${seconds} seconds.`);
      setFocusTarget('results');
    } catch (err) {
      setError(err.message);
      setProgress('');
      setFocusTarget('error');
    } finally {
      clearTimeout(slowTimer);
      setBusy(false);
    }
  }, []);

  const handleGenerate = () => generate(splitIntoSections(notes), readingLevel, sourceName);
  const handleRegenerate = (level) => {
    setReadingLevel(level);
    generate(study.sections, level, study.sourceName);
  };

  function handleDemo() {
    setError('');
    setNotes(SAMPLE_NOTES);
    setSourceName(SAMPLE_NAME);
    setStudy({ sections: splitIntoSections(SAMPLE_NOTES), result: SAMPLE_RESULT, readingLevel: 'standard', isDemo: true, sourceName: SAMPLE_NAME });
    setHighlight(null);
    setSaveMessage('');
    setProgress('Demo study tools are ready.');
    setFocusTarget('results');
  }

  function handleSave() {
    try {
      const { list, id } = saveSet(study);
      setSaved(list);
      setStudy((s) => ({ ...s, savedId: id }));
      setSaveMessage('Saved in this browser. You can open it again from "Saved on this device".');
    } catch (err) {
      setSaveMessage(err.message);
    }
  }

  function handleOpenSaved(entry) {
    setStudy(entry);
    setHighlight(null);
    setSaveMessage('');
    setFocusTarget('results');
  }

  // Home: back to the start page. Notes stay in the box, so nothing has to be typed again.
  function handleHome() {
    setStudy(null);
    setHighlight(null);
    setError('');
    setProgress('');
    setSaveMessage('');
    setFocusTarget('top');
  }

  function handleStartOver() {
    setStudy(null);
    setNotes('');
    setSourceName('');
    setHighlight(null);
    setProgress('');
    setFocusTarget('top');
  }

  // Jump to a note section, then let the user come back to where they were.
  const sourceApi = useMemo(
    () => ({
      showSource(id, fromEl) {
        returnFocusRef.current = fromEl;
        setHighlight(id);
        requestAnimationFrame(() => {
          const el = document.getElementById(`src-${id}`);
          if (!el) return;
          el.scrollIntoView({ behavior: settings.reduceMotion ? 'auto' : 'smooth', block: 'center' });
          el.focus({ preventScroll: true });
        });
      },
    }),
    [settings.reduceMotion]
  );

  function backFromSource() {
    const el = returnFocusRef.current;
    setHighlight(null);
    if (el && document.body.contains(el)) {
      el.scrollIntoView({ behavior: settings.reduceMotion ? 'auto' : 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  }

  return (
    <SourceContext.Provider value={sourceApi}>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Header settings={settings} onChange={updateSettings} onHome={handleHome} />

      <main id="main" tabIndex={-1}>
        <div className="intro" ref={topRef} tabIndex={-1}>
          <h1>Make your class notes easier to study</h1>
          <p className="lead">
            Upload or paste your notes. Get a summary, a concept map, vocabulary, flashcards and a practice quiz. Every item links back to your notes so you can check it.
          </p>
        </div>

        <SavedSets
          sets={saved}
          onOpen={handleOpenSaved}
          onDelete={(id) => {
            setSaved(deleteSet(id));
            if (study?.savedId === id) setStudy((s) => ({ ...s, savedId: undefined }));
          }}
          onDeleteAll={() => {
            setSaved(deleteAll());
            if (study?.savedId) setStudy((s) => ({ ...s, savedId: undefined }));
          }}
        />

        {!study && (
          <NotesInput
            notes={notes}
            setNotes={setNotes}
            sourceName={sourceName}
            setSourceName={setSourceName}
            readingLevel={readingLevel}
            setReadingLevel={setReadingLevel}
            busy={busy}
            onGenerate={handleGenerate}
            onDemo={handleDemo}
          />
        )}

        <div className="status-area">
          <p className={`progress${busy ? ' working' : ''}`} role="status" aria-live="polite">
            {busy && <span className="spinner" aria-hidden="true" />}
            {progress}
          </p>
          {error && (
            <div className="error-box" role="alert" tabIndex={-1} ref={errorRef}>
              <p className="error-title">
                <AlertIcon /> Something went wrong
              </p>
              <p>{error}</p>
              {study ? null : (
                <button type="button" className="btn btn-secondary" onClick={handleDemo}>
                  See the demo instead
                </button>
              )}
            </div>
          )}
        </div>

        {study && (
          <Results
            ref={resultsHeadingRef}
            study={study}
            busy={busy}
            highContrast={settings.contrast}
            highlight={highlight}
            onBack={backFromSource}
            onRegenerate={handleRegenerate}
            onSave={handleSave}
            onStartOver={handleStartOver}
            onHome={handleHome}
            saveMessage={saveMessage}
          />
        )}
      </main>

      <footer className="site-footer">
        <p className="made-with-love">
          Made with love by Enza <span aria-hidden="true">♥</span>
        </p>
        <p>
          AI-Powered Accessible Learning Assistant · Prototype by Enza Visco · Made for Deaf, hard-of-hearing and signing students, and useful for every student.
        </p>
        <p>This app does not translate into ASL. AI can make mistakes: always check items against your notes.</p>
      </footer>
    </SourceContext.Provider>
  );
}
