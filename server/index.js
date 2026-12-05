// Small backend server.
// Its main job is to keep the Gemini API key private: the browser never sees the key.
// Notes are passed straight to the AI and back. They are NOT logged or saved on the server.

import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateStudySet, AIError, MODEL } from './gemini.js';

const app = express();
const PORT = process.env.PORT || 8787;
const MAX_TOTAL_CHARS = 120_000; // roughly 20+ pages of notes
const MAX_SECTIONS = 250;

app.use(express.json({ limit: '2mb' }));
// On hosting services (like Render) requests pass through a proxy; this lets us see each visitor's real address.
app.set('trust proxy', 1);

// ---- Usage limit ----
// When the app is public, everyone shares ONE free Gemini key. This stops one person from using it all up.
// Change with RATE_LIMIT_PER_HOUR in .env (or in the hosting service's settings).
const LIMIT_PER_HOUR = Number(process.env.RATE_LIMIT_PER_HOUR) || 10;
const usage = new Map(); // visitor address -> list of request times
function rateLimit(req, res, next) {
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;
  const times = (usage.get(req.ip) || []).filter((t) => t > hourAgo);
  if (times.length >= LIMIT_PER_HOUR) {
    const minutes = Math.ceil((times[0] + 60 * 60 * 1000 - now) / 60000);
    return res.status(429).json({
      error: `You have made ${LIMIT_PER_HOUR} study sets in the last hour, which is the limit for this free prototype. Please try again in about ${minutes} minute${minutes === 1 ? '' : 's'}, or use the demo.`,
    });
  }
  times.push(now);
  usage.set(req.ip, times);
  next();
}
// Clean up old entries every 10 minutes so memory does not grow.
setInterval(() => {
  const hourAgo = Date.now() - 60 * 60 * 1000;
  for (const [ip, times] of usage) {
    const recent = times.filter((t) => t > hourAgo);
    if (recent.length) usage.set(ip, recent);
    else usage.delete(ip);
  }
}, 10 * 60 * 1000).unref();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY), model: MODEL });
});

app.post('/api/generate', rateLimit, async (req, res) => {
  const { sections, readingLevel } = req.body || {};

  // --- Check the request ---
  if (!Array.isArray(sections) || sections.length === 0) {
    return res.status(400).json({ error: 'No notes were sent. Please add your notes and try again.' });
  }
  if (sections.length > MAX_SECTIONS) {
    return res.status(400).json({ error: 'These notes are too long. Please upload a shorter file (about 20 pages or less).' });
  }
  const clean = [];
  let total = 0;
  for (const s of sections) {
    if (!s || typeof s.id !== 'string' || typeof s.text !== 'string') {
      return res.status(400).json({ error: 'The notes were not in the expected format.' });
    }
    total += s.text.length;
    clean.push({ id: s.id.slice(0, 10), text: s.text });
  }
  if (total > MAX_TOTAL_CHARS) {
    return res.status(400).json({ error: 'These notes are too long. Please upload a shorter file (about 20 pages or less).' });
  }
  const level = ['plain', 'simple'].includes(readingLevel) ? readingLevel : 'standard';

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: 'The AI is not set up yet: the server has no Gemini API key. Add GEMINI_API_KEY to the .env file and restart, or try the demo.',
    });
  }

  try {
    const result = await generateStudySet({ sections: clean, readingLevel: level });
    res.json(result);
  } catch (err) {
    // Log only the error, never the student's notes.
    console.error('[generate] failed:', err.status || '', err.message);
    const status = err instanceof AIError ? err.httpStatus : 500;
    res.status(status).json({ error: err instanceof AIError ? err.message : 'Something went wrong while making your study tools. Please try again.' });
  }
});

// In production (npm start after npm run build), also serve the built website.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(process.env.GEMINI_API_KEY ? `Gemini model: ${MODEL}` : 'No GEMINI_API_KEY found in .env (demo mode still works).');
});
