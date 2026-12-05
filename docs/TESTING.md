# Testing Plan and Results

The proposal set four success criteria:
1. A student can upload a 10-page file and get all study tools in **under one minute**.
2. At least **9 out of 10** summary points, flashcards and quiz answers are **accurate**.
3. The app **passes automated accessibility checks** and **works with only a keyboard**.
4. **Most student testers** say the app helped them understand their class material.

---

## A. Automated accessibility testing (done during development)

Tool: **axe-core 4.x** run in Chrome through Playwright, with rule sets WCAG 2.0/2.1/2.2 A and AA plus best practices.

| Screen / state tested | axe violations |
|---|---|
| Start page | 0 |
| Form with validation error showing | 0 |
| Results: Summary tab | 0 |
| Results: Concept map tab (diagram + text) | 0 |
| Results: Quiz tab with answer feedback | 0 |
| Results: Flashcards tab (answer showing) | 0 |
| Results: Vocabulary tab | 0 |
| High contrast mode + largest text size | 0 |

Reflow check: at **320px wide** with default and largest text sizes, the page width stayed at 320px (no horizontal scrolling).

**To do yourself before presenting:** run **Lighthouse** (Chrome DevTools → Lighthouse → Accessibility) and the **axe DevTools** browser extension, and record the scores here.

| Tool | Page | Score / issues | Date |
|---|---|---|---|
| Lighthouse Accessibility | Start page | | |
| Lighthouse Accessibility | Results (demo) | | |
| axe DevTools | Start page | | |
| axe DevTools | Results (demo) | | |

## B. Keyboard-only testing (automated parts done; repeat by hand)

| Task | Expected | Result |
|---|---|---|
| Press Tab once on page load | "Skip to main content" appears | ✅ Passed (automated) |
| Submit without agreeing to privacy | Error shown, focus moves to checkbox | ✅ Passed (automated) |
| Generate study tools | Focus moves to results heading | ✅ Passed (automated) |
| Arrow Right / End in tabs | Moves to next / last tab | ✅ Passed (automated) |
| Press a "Check source" button | Focus moves to that note section, highlighted | ✅ Passed (automated) |
| Press "Back to where I was" | Focus returns to the same source button | ✅ Passed (automated) |
| Escape in Display settings | Panel closes, focus returns to button | ✅ Passed (automated) |
| Complete the whole quiz with keyboard only | Possible | ☐ Check by hand |
| Use flashcards with keyboard only | Possible | ☐ Check by hand |

**On a Mac:** to make Tab reach every control in Safari, turn on System Settings → Keyboard → **Keyboard navigation**, and in Safari → Settings → Advanced → **Press Tab to highlight each item on a webpage**. Chrome works without this.

## C. Screen reader testing (do by hand: VoiceOver on Mac)

Turn VoiceOver on and off with **⌘ + F5**. Use **Control + Option + arrow keys** to move.

| Check | Result / notes |
|---|---|
| Headings list (VO + U → Headings) shows a logical outline | |
| Upload field is announced with its label and help text | |
| "Making your study tools…" is announced while waiting | |
| Results heading is read when tools are ready | |
| Tabs are announced as "tab, 2 of 5, selected" | |
| Concept map text version is read clearly | |
| Quiz feedback "Correct!" / "Not quite…" is announced | |
| Source buttons announce which section they go to | |

## D. AI accuracy testing (do with your own notes: at least 5 subjects)

For each subject, upload real notes, then check **every** item against the source sections. Count an item as an **error** if it is wrong, made up (not in the notes), or cites the wrong section.

| # | Subject | Pages | Time (sec) | Summary correct | Flashcards correct | Quiz correct | Made-up facts? | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | / | / | / | | |
| 2 | | | | / | / | / | | |
| 3 | | | | / | / | / | | |
| 4 | | | | / | / | / | | |
| 5 | | | | / | / | / | | |
| | **Total** | | **avg:** | / | / | / | | |

**Success = at least 90% correct overall, and average time under 60 seconds.** The app shows "Made in X seconds" on every result, which makes timing easy to record.

Also try each subject at **Easy** and **Normal** and note whether key terms were kept and explained.

## E. Student feedback (Deaf and signing students)

⚠️ **Ask your instructor whether IRB approval is needed before collecting feedback.**

Short survey (1 = strongly disagree, 5 = strongly agree):
1. The app was easy to use.
2. The plain-language option helped me understand the material.
3. The concept map helped me see how ideas connect.
4. The flashcards and quiz helped me study.
5. I could check where each answer came from.
6. The app helped me understand my class material.
7. (Open) What would make this app more useful to you?
8. (Open) Would verified ASL resources (for example, sign videos for key terms) help you?

| Tester | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Comments |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## F. File upload tests (done during development)
- PDF with real text: text read correctly.
- Word (.docx): text read correctly.
- PowerPoint (.pptx) with 3 slides and speaker notes: slide titles, bullets and speaker notes read in slide order; 0 axe violations after upload.

## G. Server-side validation tests (done during development)

Using a mock Gemini server:
- A made-up source ID (`S999`) was **removed**; a real one (`S1`) was kept.
- A source written as `[S2]` was cleaned to `S2`.
- A quiz question with one option and an invalid answer index was **dropped**.
- A concept-map link to a missing idea was **dropped**.
- A summary point with no source was kept and **flagged in the UI** ("No source found…").
- A response wrapped in ```` ```json ```` fences was read correctly.
- The API key was sent only in the `x-goog-api-key` header, from the server.
