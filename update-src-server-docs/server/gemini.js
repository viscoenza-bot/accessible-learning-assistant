// Talks to Google's Gemini API and checks what comes back.
// Every study item must point to the note sections it came from, so students can verify it.

export const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const API_BASE = process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const TOTAL_BUDGET_MS = Number(process.env.GEMINI_TOTAL_TIMEOUT_MS) || 90_000; // give up after ~90 seconds in total
const PER_CALL_TIMEOUT_MS = 40_000; // one slow answer can't use up the whole budget

export class AIError extends Error {
  constructor(message, httpStatus = 502) {
    super(message);
    this.httpStatus = httpStatus;
  }
}

const SYSTEM_PROMPT = `You are a careful study assistant for college students, including Deaf and hard-of-hearing students who use American Sign Language (ASL) as their first language and English as their second language.

You turn a student's class notes into study tools. Follow these rules exactly:
1. Use ONLY information that is in the notes. Do not add outside facts, examples, numbers, or names. If the notes do not say it, do not write it.
2. The notes are split into numbered sections like [S1], [S2]. For every item you write, list the section IDs it came from in "sources" (1 to 3 IDs). Only use IDs that appear in the notes. If an item is not supported by the notes, leave it out.
3. Keep important course terms. Never replace a key term with a simpler word; explain it instead.
4. Avoid idioms, slang, sarcasm, and figures of speech.
5. Reply with JSON only, matching the format you are given.`;

const LEVEL_RULES = {
  standard:
    'READING LEVEL: Standard academic English. Write clearly and precisely, at a college level, with well-organized sentences.',
  simple:
    'READING LEVEL: Very easy to read (about a grade 4 to 6 reading level). The readers are adults in college, so be respectful and never childish. Use very short sentences (about 10 words or fewer). Use the most common English words. Put only one idea in each sentence. Keep every key course term, and right after it explain it in very simple words. Keep flashcard answers and quiz options very short. Do not use idioms, figures of speech, or long lists inside sentences.',
  plain:
    'READING LEVEL: Plain language. Use short sentences (about 15 words or fewer). Use common, everyday words and active voice. Put one idea in each sentence. Keep every key course term, and explain it in simple words the first time it appears. Do not use idioms or figures of speech.',
};

// The work is split into 3 smaller requests that run AT THE SAME TIME.
// Shorter answers come back much faster than one long answer.
const PARTS = [
  {
    name: 'summary and vocabulary',
    format: `Return JSON in exactly this shape:
{
  "title": "short title for these notes (max 8 words)",
  "summary": [ { "point": "one key idea", "sources": ["S1"] } ],
  "vocabulary": [ { "term": "key term", "definition": "short, clear definition", "sources": ["S2"] } ]
}
Amounts: summary 5-8 points; vocabulary 6-12 terms.`,
  },
  {
    name: 'flashcards and quiz',
    format: `Return JSON in exactly this shape:
{
  "flashcards": [ { "front": "question or term", "back": "answer", "sources": ["S3"] } ],
  "quiz": [ { "question": "question", "options": ["A", "B", "C", "D"], "answerIndex": 0, "explanation": "why the answer is right, using the notes", "sources": ["S4"] } ]
}
Amounts: flashcards 8-12 cards; quiz 5-8 questions, each with exactly 4 options and exactly one correct answer (answerIndex is 0-3; vary its position).`,
  },
  {
    name: 'concept map',
    format: `Return JSON in exactly this shape:
{
  "conceptMap": {
    "nodes": [ { "id": "n1", "label": "main idea (1-5 words)" } ],
    "edges": [ { "from": "n1", "to": "n2", "label": "short verb phrase, e.g. 'contains'" } ]
  }
}
Amounts: 6-12 nodes, with n1 as the main topic, and every node connected by at least one edge.`,
  },
];

function buildUserPrompt(sections, readingLevel, format) {
  const notes = sections.map((s) => `[${s.id}] ${s.text}`).join('\n\n');
  return `${LEVEL_RULES[readingLevel]}\n\n${format}\n\nCLASS NOTES:\n"""\n${notes}\n"""`;
}

// Backup models: if the main model is busy, slow or retired, the app tries these in order.
// Fastest ("lite") models come first. Change them in .env with GEMINI_FALLBACK_MODELS=model-a,model-b
const FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-flash-lite-latest,gemini-3.5-flash-lite,gemini-flash-latest,gemini-3.5-flash')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
const MODELS = [...new Set([MODEL, ...FALLBACK_MODELS])];
const RETRIES_PER_MODEL = 1; // one extra try when Google says it is busy
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function generateStudySet({ sections, readingLevel }) {
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  const started = Date.now();

  const results = await Promise.allSettled(
    PARTS.map((part) => runWithFallback(part.name, buildUserPrompt(sections, readingLevel, part.format), deadline))
  );

  const merged = {};
  const missing = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') Object.assign(merged, r.value);
    else missing.push(PARTS[i].name);
  });
  if (missing.length === PARTS.length) throw results[0].reason;

  console.log(`[generate] all done in ${Math.round((Date.now() - started) / 1000)}s${missing.length ? ` (missing: ${missing.join(', ')})` : ''}`);
  const out = validateStudySet(merged, new Set(sections.map((s) => s.id)));
  out.missing = missing;
  return out;
}

async function runWithFallback(label, prompt, deadline) {
  let lastError = null;
  for (const model of MODELS) {
    for (let attempt = 0; attempt <= RETRIES_PER_MODEL; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining < 5_000) {
        console.warn(`[generate] ${label}: out of time, giving up`);
        throw new AIError('Google\'s AI is very slow or busy right now. Please try again in a few minutes, or use the demo.', 503);
      }
      const t0 = Date.now();
      try {
        const text = await callGemini(model, prompt, Math.min(PER_CALL_TIMEOUT_MS, remaining));
        let parsed;
        try {
          parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
        } catch {
          throw Object.assign(new AIError('The AI sent back an answer we could not read. Please try again.', 502), { retryable: true });
        }
        console.log(`[generate] ${label}: ${model} answered in ${Math.round((Date.now() - t0) / 1000)}s`);
        return parsed;
      } catch (err) {
        lastError = err;
        // Wrong key: no point trying other models.
        if (err.status === 401 || err.status === 403 || err.keyProblem) throw err;
        // Model not found, too slow, or bad request: move on to the next model.
        if (err.status === 404 || err.status === 504 || err.status === 400) {
          console.warn(`[generate] ${label}: ${model} ${err.status === 504 ? 'was too slow' : `failed (${err.status})`}, trying the next model`);
          break;
        }
        if (!err.retryable) throw err;
        console.warn(`[generate] ${label}: ${model} busy (${err.status || err.message}), trying again`);
        if (attempt < RETRIES_PER_MODEL) await sleep(1000);
      }
    }
  }
  throw lastError || new AIError('The AI service is busy right now. Please try again in a moment.', 503);
}

// Models that rejected our "turn thinking off" setting. We remember them and stop sending it.
const noThinkingControl = new Set();

async function callGemini(model, prompt, timeoutMs) {
  const useThinkingControl = !noThinkingControl.has(model);
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
      // Skip the slow "thinking" step: this task is about rewording the notes, not hard reasoning.
      ...(useThinkingControl ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(`${API_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw Object.assign(new AIError('The AI took too long to answer. Please try again, or try shorter notes.', 504), { status: 504, retryable: true });
    }
    throw Object.assign(new AIError('Could not reach the AI service. Check your internet connection and try again.', 502), { retryable: true });
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    // Some models don't allow turning thinking off: remember that and ask again without it.
    if (response.status === 400 && useThinkingControl && /thinking/i.test(detail)) {
      noThinkingControl.add(model);
      return callGemini(model, prompt, timeoutMs);
    }
    const err = friendlyError(response.status, detail, model);
    err.status = response.status;
    err.retryable = response.status === 429 || response.status >= 500;
    throw err;
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  if (!candidate || candidate.finishReason === 'SAFETY') {
    throw new AIError('The AI could not make study tools from these notes. Please try different notes.', 422);
  }
  // Skip "thought" parts some newer models include; keep only the answer text.
  return (candidate.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
}

function friendlyError(status, detail, model) {
  if (status === 400 && /API key|API_KEY/i.test(detail)) return Object.assign(new AIError('The Gemini API key was not accepted. Check the key in the .env file.', 502), { keyProblem: true });
  if (status === 401 || status === 403) return new AIError('The Gemini API key was not accepted, or does not have access to this model. Check the key in the .env file.', 502);
  if (status === 404) return new AIError(`The AI model "${model}" was not found. Set GEMINI_MODEL in .env to a current model name.`, 502);
  if (status === 429) return new AIError('The free AI limit was reached for now. Please wait a minute and try again.', 429);
  if (status >= 500) return new AIError('The AI service is busy right now. Please try again in a moment.', 503);
  return new AIError('The AI service returned an error. Please try again.', 502);
}

// ---------- Checking the AI's answer ----------
// We never trust the AI's output blindly: clean every field, drop broken items,
// and remove any source ID that does not exist in the student's notes.

const str = (v, max = 600) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function cleanSources(v, validIds) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const id of v) {
    const norm = String(id).replace(/[[\]\s]/g, '').toUpperCase();
    if (validIds.has(norm) && !out.includes(norm)) out.push(norm);
  }
  return out.slice(0, 4);
}

export function validateStudySet(raw, validIds) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const arr = (v) => (Array.isArray(v) ? v : []);

  const summary = arr(r.summary)
    .map((x) => ({ point: str(x?.point), sources: cleanSources(x?.sources, validIds) }))
    .filter((x) => x.point);

  const vocabulary = arr(r.vocabulary)
    .map((x) => ({ term: str(x?.term, 120), definition: str(x?.definition), sources: cleanSources(x?.sources, validIds) }))
    .filter((x) => x.term && x.definition);

  const flashcards = arr(r.flashcards)
    .map((x) => ({ front: str(x?.front, 300), back: str(x?.back), sources: cleanSources(x?.sources, validIds) }))
    .filter((x) => x.front && x.back);

  const quiz = arr(r.quiz)
    .map((x) => {
      const options = arr(x?.options).map((o) => str(o, 300)).filter(Boolean).slice(0, 5);
      const answerIndex = Number.parseInt(x?.answerIndex, 10);
      return {
        question: str(x?.question, 400),
        options,
        answerIndex,
        explanation: str(x?.explanation),
        sources: cleanSources(x?.sources, validIds),
      };
    })
    .filter((x) => x.question && x.options.length >= 2 && x.answerIndex >= 0 && x.answerIndex < x.options.length);

  const nodesIn = arr(r.conceptMap?.nodes);
  const idMap = new Map();
  const nodes = [];
  nodesIn.forEach((n, i) => {
    const label = str(n?.label, 80);
    if (!label) return;
    const safeId = `n${i + 1}`;
    idMap.set(String(n?.id ?? safeId), safeId);
    nodes.push({ id: safeId, label });
  });
  const edges = arr(r.conceptMap?.edges)
    .map((e) => ({ from: idMap.get(String(e?.from)), to: idMap.get(String(e?.to)), label: str(e?.label, 60) }))
    .filter((e) => e.from && e.to && e.from !== e.to);

  if (!summary.length && !flashcards.length && !quiz.length) {
    throw new AIError('The AI did not return usable study tools. Please try again.', 502);
  }

  return {
    title: str(r.title, 100) || 'Your study set',
    summary,
    vocabulary,
    flashcards,
    quiz,
    conceptMap: { nodes, edges },
  };
}
