// Reads text out of uploaded files, right in the browser.
// PDF.js for PDFs, Mammoth.js for Word (.docx). Nothing is uploaded at this step.

export const ACCEPTED =
  '.pdf,.docx,.pptx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain';
const MAX_FILE_MB = 15;

export async function extractTextFromFile(file) {
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    throw new Error(`This file is larger than ${MAX_FILE_MB} MB. Please upload a smaller file.`);
  }
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return extractPdf(file);
  if (name.endsWith('.docx')) return extractDocx(file);
  if (name.endsWith('.pptx')) return extractPptx(file);
  if (name.endsWith('.ppt')) {
    throw new Error('Old PowerPoint files (.ppt) are not supported. In PowerPoint, choose File > Save As > PowerPoint Presentation (.pptx), then upload again.');
  }
  if (name.endsWith('.doc')) {
    throw new Error('Old Word files (.doc) are not supported. In Word, choose File > Save As > Word Document (.docx), then upload again.');
  }
  if (name.endsWith('.txt') || name.endsWith('.md') || file.type.startsWith('text/')) return file.text();
  throw new Error('This file type is not supported. Please upload a PDF, a Word file (.docx), a PowerPoint file (.pptx), or a text file.');
}

async function extractPdf(file) {
  const pdfjs = await import('pdfjs-dist');
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  let doc;
  try {
    doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  } catch (err) {
    if (err?.name === 'PasswordException') throw new Error('This PDF is password-protected. Please remove the password and upload it again.');
    throw new Error('This PDF could not be opened. It may be damaged. Try saving it again, or paste the text instead.');
  }

  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    let text = '';
    let lastY = null;
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = item.transform?.[5];
      // A big jump down the page usually means a new paragraph.
      if (lastY !== null && y !== undefined && lastY - y > (item.height || 12) * 1.8 && !text.endsWith('\n\n')) {
        text += text.endsWith('\n') ? '\n' : '\n\n';
      }
      text += item.str;
      if (item.hasEOL) text += '\n';
      if (y !== undefined) lastY = y;
    }
    pages.push(text.trim());
  }
  const all = pages.filter(Boolean).join('\n\n');
  if (all.replace(/\s/g, '').length < 40) {
    throw new Error('No text was found in this PDF. It may be a scanned image. This prototype only works with PDFs that contain real text. Try copying and pasting the text instead.');
  }
  return all;
}

async function extractDocx(file) {
  const mammoth = (await import('mammoth/mammoth.browser.js')).default;
  try {
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    if (!value.trim()) throw new Error('empty');
    return value;
  } catch {
    throw new Error('No text could be read from this Word file. Try saving it again as .docx, or paste the text instead.');
  }
}

// PowerPoint (.pptx) files are zip folders of XML. We read the text on each slide,
// in slide order, plus the speaker notes, which often hold the most explanation.
async function extractPptx(file) {
  const JSZip = (await import('jszip')).default;
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error('This PowerPoint file could not be opened. Try saving it again as .pptx, or paste the text instead.');
  }

  const slideNum = (path) => Number(path.match(/(\d+)\.xml$/)?.[1] || 0);
  const slidePaths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => slideNum(a) - slideNum(b));

  const parser = new DOMParser();
  const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

  // Text of one slide or notes page: one line per paragraph.
  const readText = (xml, skipPlaceholders = false) => {
    const doc = parser.parseFromString(xml, 'application/xml');
    const lines = [];
    for (const shape of Array.from(doc.getElementsByTagNameNS('*', 'sp'))) {
      // In notes pages, skip the slide image and slide-number placeholders.
      if (skipPlaceholders) {
        const ph = shape.getElementsByTagNameNS('*', 'ph')[0];
        if (ph && ph.getAttribute('type') !== 'body') continue;
      }
      for (const p of Array.from(shape.getElementsByTagNameNS(A_NS, 'p'))) {
        const line = Array.from(p.getElementsByTagNameNS(A_NS, 't'))
          .map((t) => t.textContent)
          .join('')
          .trim();
        // End each bullet with a period so it reads as its own sentence.
        if (line) lines.push(/[.!?:;]$/.test(line) ? line : `${line}.`);
      }
    }
    return lines;
  };

  const blocks = [];
  for (const path of slidePaths) {
    const n = slideNum(path);
    const lines = readText(await zip.file(path).async('string'));

    // Find this slide's speaker notes through its relationships file.
    let notes = [];
    const rels = zip.file(`ppt/slides/_rels/slide${n}.xml.rels`);
    if (rels) {
      const target = (await rels.async('string')).match(/Target="\.\.\/notesSlides\/(notesSlide\d+\.xml)"/)?.[1];
      const notesFile = target && zip.file(`ppt/notesSlides/${target}`);
      if (notesFile) notes = readText(await notesFile.async('string'), true);
    }

    if (!lines.length && !notes.length) continue;
    let block = `Slide ${n}\n${lines.join('\n')}`;
    if (notes.length) block += `\nSpeaker notes: ${notes.join(' ')}`;
    blocks.push(block);
  }

  const all = blocks.join('\n\n');
  if (all.replace(/\s/g, '').length < 40) {
    throw new Error('Very little text was found in this PowerPoint. If the slides are mostly pictures, please paste your notes instead.');
  }
  return all;
}
