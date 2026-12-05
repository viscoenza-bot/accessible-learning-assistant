// Splits notes into small numbered sections (S1, S2, ...).
// The AI must cite these IDs, so every summary point, flashcard and quiz answer
// can link back to the exact part of the notes it came from.

const MIN_WORDS = 25;   // tiny blocks (like headings) are joined to the next block
const MAX_WORDS = 140;  // long blocks are split at sentence boundaries
const TARGET_WORDS = 100;

const wordCount = (s) => (s.match(/\S+/g) || []).length;

function splitLongBlock(block) {
  if (wordCount(block) <= MAX_WORDS) return [block];
  const sentences = block.match(/[^.!?]+(?:[.!?]+["')\]]*|$)\s*/g) || [block];
  const chunks = [];
  let current = '';
  for (const s of sentences) {
    if (current && wordCount(current) + wordCount(s) > TARGET_WORDS) {
      chunks.push(current.trim());
      current = '';
    }
    current += s;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export function splitIntoSections(rawText) {
  const text = (rawText || '')
    .replace(/\r\n?/g, '\n')
    .replace(/-\n(?=[a-z])/g, '')      // re-join words hyphenated across lines
    .replace(/[ \t ]+/g, ' ');

  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);

  // Join very short blocks (headings, bullet fragments) with what follows.
  const merged = [];
  let carry = '';
  for (const b of blocks) {
    const combined = carry ? `${carry}\n${b}` : b;
    if (wordCount(combined) < MIN_WORDS) {
      carry = combined;
    } else {
      merged.push(combined);
      carry = '';
    }
  }
  if (carry) {
    if (merged.length) merged[merged.length - 1] += `\n${carry}`;
    else merged.push(carry);
  }

  return merged.flatMap(splitLongBlock).map((t, i) => ({ id: `S${i + 1}`, text: t }));
}

export const MAX_NOTE_CHARS = 100_000;
