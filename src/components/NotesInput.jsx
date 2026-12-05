import { useRef, useState } from 'react';
import { ACCEPTED, extractTextFromFile } from '../lib/extract.js';
import { MAX_NOTE_CHARS } from '../lib/sections.js';
import { SAMPLE_NAME, SAMPLE_NOTES } from '../sampleData.js';
import { AlertIcon, LockIcon, UploadIcon } from './Icons.jsx';
import { LEVELS } from '../lib/levels.js';

export default function NotesInput({ notes, setNotes, sourceName, setSourceName, readingLevel, setReadingLevel, busy, onGenerate, onDemo }) {
  const [consent, setConsent] = useState(false);
  const [fileStatus, setFileStatus] = useState('');
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState({});
  const notesRef = useRef(null);
  const consentRef = useRef(null);
  const fileRef = useRef(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    setFileStatus(`Reading "${file.name}"…`);
    try {
      const text = await extractTextFromFile(file);
      setNotes(text.trim());
      setSourceName(file.name);
      const words = (text.match(/\S+/g) || []).length;
      setFileStatus(`Done. Read ${words.toLocaleString()} words from "${file.name}". You can check or edit the text below.`);
      setErrors((x) => ({ ...x, notes: undefined }));
    } catch (err) {
      setFileStatus('');
      setFileError(err.message);
    } finally {
      e.target.value = '';
    }
  }

  function useSample() {
    setNotes(SAMPLE_NOTES);
    setSourceName(SAMPLE_NAME);
    setFileError('');
    setFileStatus('Sample biology notes added below.');
    setErrors((x) => ({ ...x, notes: undefined }));
  }

  function submit(e) {
    e.preventDefault();
    const next = {};
    const words = (notes.match(/\S+/g) || []).length;
    if (words < 30) next.notes = 'Please add your notes first (at least 30 words).';
    else if (notes.length > MAX_NOTE_CHARS) next.notes = 'These notes are too long. Please use about 20 pages or less.';
    if (!consent) next.consent = 'Please check this box to agree before your notes are sent to the AI.';
    setErrors(next);
    if (next.notes) return notesRef.current?.focus();
    if (next.consent) return consentRef.current?.focus();
    onGenerate();
  }

  const wordCount = (notes.match(/\S+/g) || []).length;

  return (
    <form className="card input-card" onSubmit={submit} noValidate aria-labelledby="step1-title">
      {/* Step 1 */}
      <section className="step" aria-labelledby="step1-title">
        <h2 id="step1-title" className="step-title">
          <span className="step-num" aria-hidden="true">1</span> Add your notes
        </h2>

        <div className="upload-row">
          <div className="upload-box">
            <UploadIcon />
            <label htmlFor="file-input" className="upload-label">
              Upload a file <span className="hint-inline">(PDF, Word .docx, PowerPoint .pptx, or .txt)</span>
            </label>
            <input id="file-input" ref={fileRef} type="file" accept={ACCEPTED} onChange={handleFile} aria-describedby="file-help file-error" disabled={busy} />
            <p id="file-help" className="hint">PDFs must contain real text. Scanned pictures of pages will not work yet. For PowerPoint, the text and speaker notes on each slide are used.</p>
          </div>
          <div className="or" aria-hidden="true">or</div>
          <div className="sample-box">
            <p>No notes with you?</p>
            <button type="button" className="btn btn-secondary" onClick={useSample} disabled={busy}>
              Use sample biology notes
            </button>
          </div>
        </div>

        <p className="status-text" role="status" aria-live="polite">{fileStatus}</p>
        <div id="file-error">
          {fileError && (
            <p className="field-error" role="alert">
              <AlertIcon /> {fileError}
            </p>
          )}
        </div>

        <label htmlFor="notes" className="field-label">
          Your notes {sourceName && <span className="hint-inline">from {sourceName}</span>}
        </label>
        <p id="notes-help" className="hint">Paste your notes here, or upload a file above. You can edit the text before you continue.</p>
        <textarea
          id="notes"
          ref={notesRef}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (!e.target.value) setSourceName('');
          }}
          rows={10}
          aria-describedby={`notes-help notes-count${errors.notes ? ' notes-error' : ''}`}
          aria-invalid={Boolean(errors.notes)}
          disabled={busy}
        />
        <p id="notes-count" className="hint">{wordCount.toLocaleString()} words</p>
        {errors.notes && (
          <p id="notes-error" className="field-error">
            <AlertIcon /> {errors.notes}
          </p>
        )}
      </section>

      {/* Step 2 */}
      <section className="step" aria-labelledby="step2-title">
        <h2 id="step2-title" className="step-title">
          <span className="step-num" aria-hidden="true">2</span> Choose a reading level
        </h2>
        <fieldset className="choice-cards">
          <legend className="visually-hidden">Writing style</legend>
          {LEVELS.map((l) => (
            <label key={l.id} className={`choice-card${readingLevel === l.id ? ' selected' : ''}`}>
              <input type="radio" name="level" value={l.id} checked={readingLevel === l.id} onChange={() => setReadingLevel(l.id)} disabled={busy} />
              <span className="choice-title">{l.name}</span>
              <span className="choice-example">"{l.example}"</span>
            </label>
          ))}
        </fieldset>
      </section>

      {/* Step 3 */}
      <section className="step" aria-labelledby="step3-title">
        <h2 id="step3-title" className="step-title">
          <span className="step-num" aria-hidden="true">3</span> Privacy check
        </h2>
        <div className="privacy-box" id="privacy-info">
          <LockIcon />
          <ul>
            <li>Your notes will be sent to <strong>Google's Gemini AI</strong> to make your study tools. Google's terms apply to what you send.</li>
            <li>This app does <strong>not</strong> save your notes, unless you choose "Save on this device" later.</li>
            <li>Please remove private personal information (names, ID numbers, health information) before you continue.</li>
          </ul>
        </div>
        <label className="check consent">
          <input
            ref={consentRef}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked) setErrors((x) => ({ ...x, consent: undefined }));
            }}
            aria-describedby={`privacy-info${errors.consent ? ' consent-error' : ''}`}
            aria-invalid={Boolean(errors.consent)}
            disabled={busy}
          />
          <span>I understand. Send my notes to Google's AI.</span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="field-error">
            <AlertIcon /> {errors.consent}
          </p>
        )}
      </section>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-large" disabled={busy} aria-describedby="time-hint">
          {busy ? 'Making your study tools…' : 'Make my study tools'}
        </button>
        <p id="time-hint" className="hint">Usually takes 15 to 45 seconds.</p>
        <button type="button" className="btn btn-link" onClick={onDemo} disabled={busy}>
          Or see a demo with pre-made results (no AI, no internet needed)
        </button>
      </div>
    </form>
  );
}
