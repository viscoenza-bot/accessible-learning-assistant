# 10-Minute Presentation Plan

**Before class:** run `npm run dev`, open http://localhost:5173, make the browser window large, and close other tabs. Have a real notes PDF ready. **Never show your `.env` file or API key on screen.** If Wi-Fi or the AI fails, use **"See a demo with pre-made results"**: it works offline.

**Accessibility of the presentation itself:** turn on captions (for example, PowerPoint or Google Slides live captions, or ask about CART or an interpreter if needed). Face the audience when speaking, and describe what you click ("I'm pressing Tab to move to the upload button").

| Time | Section | What to say / show |
|---|---|---|
| 0:00–1:00 | **The problem** | Deaf and hard-of-hearing students often study from written notes and transcripts. For many, ASL is the first language and English the second, so dense academic English is a barrier. Most study tools don't offer visual or plain-language options. |
| 1:00–2:00 | **The solution** | **NoteBloom**: a web app that turns notes into a summary, concept map, vocabulary, flashcards and quiz, with a plain-language option and a source link on every item. |
| 2:00–6:00 | **Live demo** | 1. Upload a PDF and show the extracted text. 2. Choose **Easy**. 3. Show the **privacy check** and try to continue without checking the box to show the error message. 4. Make the tools and point out the time ("Made in X seconds"). 5. Click **Check source** on a summary point to show the jump and highlight, then **Back to where I was**. 6. Concept map: diagram and text version. 7. Flashcards: show answer. 8. Quiz: answer one wrong, and point out that feedback uses words and icons, not just color. 9. Click **Rewrite: Advanced** to compare. |
| 6:00–8:30 | **Accessibility decisions** | **Keyboard-only demo:** unplug or ignore the mouse; Tab to the skip link, arrow keys through tabs, Escape to close settings. **Display settings:** high contrast, largest text, extra spacing. Optional: 20 seconds of VoiceOver (⌘F5) reading a tab and the quiz feedback. Mention: no audio anywhere, WCAG 2.2 AA target, 44px targets, a text version of every diagram, and **why there is no ASL translation** (ASL is a full language; AI can't translate it reliably). |
| 8:30–9:30 | **Testing and results** | axe: 0 violations across 8 screens; 320px reflow check; your Lighthouse score; your accuracy results across 5 subjects (from TESTING.md); student feedback if collected. |
| 9:30–10:00 | **Limits and next steps** | No scanned PDFs (OCR next), test with Deaf students, add verified ASL vocabulary videos, account sync. Thank the audience and take questions. |

## Course concepts to name out loud
- **WCAG 2.2 AA**, with the **POUR** principles (Perceivable, Operable, Understandable, Robust)
- **Universal Design**: built for Deaf students, better for everyone
- **Semantic HTML first, ARIA only when needed** (the tabs pattern)
- **Focus management** and **status messages** (4.1.3)
- **Plain language**
- **Nothing about us without us**: plan to test with Deaf users
- **Privacy by design**: consent, key kept on the server, no saving by default
- **Responsible AI**: source checking, flagged unsupported items, honest limits

## Likely questions
- *Why "NoteBloom"?* The name says what the app does (notes grow into study tools) without needing explanation. That supports cognitive accessibility, and the student is the focus, not the maker.
- *Why Gemini?* It has a free tier and good JSON output. The server code is isolated in one file, so another model could be swapped in.
- *How do you stop made-up facts?* The prompt says to use only the notes and cite sections; the server removes fake section IDs; items without a source are flagged; students can check every item.
- *Why not translate to ASL?* ASL has its own grammar. Poor machine translation would mislead students. Verified human-made resources are the plan.
