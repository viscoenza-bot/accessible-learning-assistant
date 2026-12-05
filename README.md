# NoteBloom 🌸
### AI-Powered Accessible Learning Assistant

*Watch your notes bloom into study tools.*

**Prototype by Enza Visco · AHC 695 Final Project · December 2026**

NoteBloom is a web app that turns class notes into clear, visual study tools. It is designed for Deaf, hard-of-hearing and signing students (many of whom use ASL as a first language and English as a second), and it is useful for any college student.

Students upload a **PDF**, **Word (.docx)** or **PowerPoint (.pptx)** file, or paste their notes. For PowerPoint, the text and speaker notes on every slide are used. Google's Gemini AI then makes:

| Study tool | What it does |
|---|---|
| **Summary** | 5–8 short key ideas |
| **Concept map** | A diagram of how ideas connect, **plus a full text version** for screen readers |
| **Vocabulary** | Key terms with simple definitions, searchable |
| **Flashcards** | Question/answer cards with "mark as known" and shuffle |
| **Practice quiz** | Multiple-choice questions with instant feedback and a score |

**Reading level:** students choose **Easy** (very short sentences, about a grade 4–6 reading level, written respectfully for adults), **Normal** (plain language, the default) or **Advanced** (standard academic English). Each choice shows an example sentence. Key course terms always stay in and are explained.

**Source checking:** every summary point, vocabulary word, flashcard and quiz answer has **Check source** buttons (S1, S2…). Each button jumps to the exact section of the student's notes it came from, then **Back to where I was** returns focus. If the AI cannot point to a source, the item is clearly flagged: *"No source found in your notes. Check this one carefully."*

---

## 1. Run it on a Mac (step by step)

You need **Node.js** (version 22.12 or newer). You do **not** need Python.

1. **Install Node.js.** Go to **nodejs.org**, download the **LTS** version (macOS Installer, `.pkg`), and install it with the default options.
2. **Unzip** the project folder (double-click the `.zip` file).
3. **Open the folder in VS Code.** On the Welcome screen click **Open…** and choose the `accessible-learning-assistant` folder. If VS Code asks *"Do you trust the authors?"*, click **Yes**.
4. **Open the terminal** in VS Code: menu **Terminal → New Terminal**.
5. **Install the parts the app needs** (only the first time; takes 1–2 minutes):
   ```
   npm install
   ```
6. **Add your Gemini API key:**
   - In VS Code's file list, right-click `.env.example` → **Copy**, then right-click the empty space → **Paste**. Rename the copy to exactly `.env`.
     *(Or type this in the terminal: `cp .env.example .env`)*
   - Open `.env` and paste your key after `GEMINI_API_KEY=` (no spaces, no quotes). Save the file (**⌘S**).
   - Get a free key at **aistudio.google.com** → **Get API key**.
7. **Start the app:**
   ```
   npm run dev
   ```
8. Open **http://localhost:5173** in your browser (hold **⌘** and click the link in the terminal).

To stop the app, click in the terminal and press **Control + C**.

**No key yet, or no internet?** Click **"Or see a demo with pre-made results"**. Demo mode needs no AI and no internet, which makes it a good backup for a live presentation.

### Put it online so anyone can use it
See **[docs/DEPLOY.md](docs/DEPLOY.md)** for step-by-step, free instructions using GitHub + Render. The public version limits each visitor to 10 study sets per hour, to protect your free AI quota.

### Optional: one-server mode
```
npm run build
npm start
```
Then open **http://localhost:8787**.

### Troubleshooting

| Message | What to do |
|---|---|
| `command not found: npm` | Node.js is not installed. Install it (step 1), then **quit and reopen VS Code**. |
| "The AI is not set up yet" | `.env` is missing or the key is empty. Check the file is named exactly `.env`, then stop (Control + C) and run `npm run dev` again. |
| "The Gemini API key was not accepted" | Make a new key in AI Studio and paste it into `.env`. |
| "The AI model … was not found" | Google retired the model. In `.env`, set `GEMINI_MODEL=` to a current model name listed in AI Studio. |
| "The AI service is busy" | Google is overloaded. The app already retries and tries backup models; wait a minute and try again. |
| "The free AI limit was reached" | Wait a minute and try again. |
| "No text was found in this PDF" | The PDF is a scanned image. Copy and paste the text instead. |

---

## 2. How it works

```
Browser (React + Vite)                       Server (Node + Express)            Google
┌──────────────────────────────┐            ┌─────────────────────────┐        ┌─────────┐
│ 1. Read file in the browser  │            │ Keeps the API key       │        │ Gemini  │
│    PDF.js / Mammoth.js       │  sections  │ secret (.env)           │ prompt │   API   │
│ 2. Split into sections S1…Sn │ ─────────► │ Builds the prompt       │ ─────► │         │
│ 3. Show study tools          │ ◄───────── │ Checks & cleans the     │ ◄───── │         │
│    Mermaid.js concept map    │   JSON     │ AI's JSON answer        │  JSON  │         │
└──────────────────────────────┘            └─────────────────────────┘        └─────────┘
```

1. **Text extraction happens in the browser.** PDF.js reads PDFs, Mammoth.js reads Word files, and JSZip reads PowerPoint slides and speaker notes. The student can check and edit the text before anything is sent.
2. **Sectioning.** Notes are split into numbered sections of about 25–140 words (`src/lib/sections.js`).
3. **Privacy consent.** The student must check *"I understand. Send my notes to Google's AI"* before anything is sent.
4. **The server** (`server/index.js`) receives the sections, adds the secret API key, and calls Gemini (`server/gemini.js`). The prompt tells the AI to use **only** the notes, to cite section IDs for every item, to keep key terms, and to avoid idioms.
5. **Validation.** The server never trusts the AI's output blindly. It removes source IDs that don't exist in the notes, drops broken quiz questions (such as a wrong answer index), and removes concept-map links to missing ideas.
6. **Display.** React shows the tools in accessible tabs. The concept map is drawn by Mermaid.js from structured data, with a text outline generated from the same data.

### Project structure
```
server/
  index.js          Express server: /api/generate, /api/health, input limits
  gemini.js         Prompt, Gemini API call, error messages, output validation
src/
  App.jsx           Page layout, focus management, generate/save/demo logic
  styles.css        All styles, high-contrast theme, spacing, reduced motion
  sampleData.js     Sample notes + hand-made demo results
  lib/
    extract.js      PDF.js, Mammoth.js and JSZip (PowerPoint) text extraction
    sections.js     Splits notes into S1, S2, … sections
    settings.js     Display settings (text size, contrast, spacing, motion)
    storage.js      Optional "Save on this device" (browser localStorage)
    api.js          Calls our server
  components/
    Header.jsx      App name + Display settings panel
    NotesInput.jsx  Steps 1–3: notes, reading level, privacy consent
    Results.jsx     Results header, tabs and notes panel
    Tabs.jsx        ARIA tabs with arrow-key navigation
    Summary.jsx, ConceptMap.jsx, Vocabulary.jsx, Flashcards.jsx, Quiz.jsx
    SourceLinks.jsx "Check source" buttons
    SourcePanel.jsx "Your notes" panel with numbered sections
    SavedSets.jsx   Saved study sets list
docs/
  ACCESSIBILITY.md  Accessibility decisions mapped to WCAG 2.2
  TESTING.md        Test plan, results so far, and logs to fill in
  PRESENTATION.md   10-minute presentation outline and demo script
  DEPLOY.md         How to put the app online for free (GitHub + Render)
```

---

## 3. Privacy

- Students are told **before** uploading that notes go to Google's Gemini AI, and must agree with a checkbox.
- The API key is stored only in `.env` on the server. It is never sent to the browser. `.env` is listed in `.gitignore`.
- When the app is public, each visitor can make 10 study sets per hour, so one person cannot use up the shared free AI quota.
- The server does **not** log or store notes. Error logs contain only the error, never the notes.
- Notes are saved **only** if the student clicks **Save on this device**, and then only in that browser's local storage. Students can delete saved sets at any time.
- Students are reminded to remove private personal information before sending.

> ⚠️ **Never share your `.env` file** or put your API key on slides, in screenshots, or on GitHub. If a key leaks, delete it in AI Studio and make a new one.

---

## 4. Accessibility summary

The app aims to meet **WCAG 2.2 Level AA**. See **[docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)** for every decision and the success criterion it supports. In short:

- Visual-first layout: numbered steps, icons with text labels, cards, a concept map
- Text size (4 levels), high contrast, extra text spacing, and reduce motion settings
- Plain-language reading level
- Full keyboard use: skip link, visible focus, arrow-key tabs, managed focus
- Screen reader support: landmarks, headings, labels, live status messages, text version of the concept map
- Works on phones and at 400% zoom (no sideways scrolling at 320px wide)
- No audio anywhere, so nothing depends on hearing

**What this app does NOT do:** it does not translate English into ASL. ASL is a complete language with its own grammar, and AI cannot translate it reliably yet. The design leaves room to add verified ASL resources (for example, links to vetted ASL vocabulary videos for course terms) in the future.

---

## 5. Limits of this prototype

- PDFs must contain real text; scanned images are not supported (no OCR).
- Old `.doc` Word and `.ppt` PowerPoint files are not supported (save as `.docx` / `.pptx`).
- Text inside pictures on slides is not read.
- About 20 pages of notes at most per request.
- AI output can still contain mistakes. This is why every item links to its source.
- Saved study sets stay in one browser on one device.

## 6. Technologies

React 18 + Vite · Node.js + Express · Google Gemini API (`gemini-flash-lite-latest` by default (3 requests run in parallel for speed), with automatic retry and backup models) · PDF.js · Mammoth.js · JSZip · Mermaid.js · Tested with axe-core and Playwright
