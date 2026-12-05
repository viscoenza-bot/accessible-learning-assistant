# Accessibility Decisions

**Goal:** WCAG 2.2 Level AA. Accessibility was part of the design from the start, not added at the end.

**Main users:** Deaf, hard-of-hearing and signing college students. For many, ASL is the first language and English is the second, so dense academic English is a real barrier. The app also has to work for keyboard users, screen-reader users, low-vision users, and students with cognitive or attention differences.

---

## 1. Decisions for Deaf and signing students

| Decision | Why |
|---|---|
| **No audio or voice anywhere** (no audio upload, no sound alerts, no video without captions) | Nothing in the app depends on hearing. All feedback is visual text. |
| **Three reading levels: Easy, Normal (default), Advanced** | Short sentences, everyday words, active voice, and one idea per sentence lower the English-as-a-second-language load. Each option shows an example sentence, so students can see the difference instead of guessing what a label means. |
| **Short, respectful labels (not "elementary")** | The users are adult college students. Labels describe the writing, not the reader, so no one feels talked down to. |
| **Key course terms are kept and explained, never removed** | Students still need the real vocabulary for exams. Simplifying must not hide the terms. |
| **AI told to avoid idioms and figures of speech** | Idioms ("in a nutshell", "the big picture") are hard for second-language readers and often have no ASL equivalent. |
| **Visual-first layout:** numbered steps, icons beside text labels, cards, concept map | Visual structure helps visual learners and reduces reading load. Icons never replace text. |
| **Concept map** of how ideas connect | Shows relationships spatially instead of in long paragraphs. |
| **No automatic ASL translation** | ASL is a full language with its own grammar. Bad machine "translation" would be harmful and disrespectful. The design leaves room to add verified ASL resources later. |

## 2. Decisions mapped to WCAG 2.2 success criteria

### Perceivable
| Criterion | How the app meets it |
|---|---|
| **1.1.1 Non-text Content (A)** | All icons are decorative (`aria-hidden`) and always appear next to visible text. The concept-map diagram has a text label, and its SVG is hidden from screen readers because a **complete text version** is shown with it. |
| **1.3.1 Info and Relationships (A)** | Real HTML structure: landmarks (`header`, `main`, `aside`, `footer`), one `h1` with ordered headings, `fieldset`/`legend` for radio groups and quiz questions, `dl` for vocabulary, `ol` for the summary, and labeled form fields. |
| **1.3.2 Meaningful Sequence (A)** | Reading order matches visual order. The notes panel comes after the study tools in the code. |
| **1.4.1 Use of Color (A)** | Quiz results are never shown by color alone: the text says "Correct!" or "Not quite", and options are marked "(correct answer)" or "(your answer)", with check or cross icons. |
| **1.4.3 Contrast Minimum (AA)** | Body text is 17.2:1, secondary text 8.7:1, brand purple 8.6:1, error red 6.5:1, and success green 6.3:1 on white. Red and green text on their tinted backgrounds stay above 5.5:1. |
| **1.4.4 Resize Text (AA)** | All sizes use `rem`. There is a built-in **Text size** setting (100% to 165%), and browser zoom works too. |
| **1.4.10 Reflow (AA)** | One-column layout on small screens. Tested at 320px wide with the largest text size: no sideways scrolling. |
| **1.4.11 Non-text Contrast (AA)** | Form borders are #767685 (4.5:1; 3:1 is required). Focus rings, buttons and selected states all pass 3:1. |
| **1.4.12 Text Spacing (AA)** | Layout does not break with extra spacing. The **Extra space** setting applies the exact WCAG values: line height 1.9, letter spacing 0.12em, word spacing 0.16em, paragraph spacing 2em. |
| **1.4.13 Content on Hover or Focus (AA)** | No hover-only content or tooltips. |

### Operable
| Criterion | How the app meets it |
|---|---|
| **2.1.1 Keyboard (A)** | Everything works with a keyboard alone: upload, reading level, consent, tabs, source links, flashcards, quiz and settings. |
| **2.1.2 No Keyboard Trap (A)** | The settings panel closes with **Escape** and returns focus to its button. There are no focus traps. |
| **2.1.4 Character Key Shortcuts (A)** | No single-key shortcuts that could be triggered by accident. |
| **2.2.1 Timing Adjustable (A)** | No time limits. The quiz and flashcards are untimed. |
| **2.3.3 Animation from Interactions (AAA, bonus)** | A **Reduce motion** setting is included, and the system "reduce motion" preference is respected automatically. |
| **2.4.1 Bypass Blocks (A)** | A **Skip to main content** link is the first thing the Tab key reaches. |
| **2.4.2 Page Titled (A)** | The page has a descriptive title. |
| **2.4.3 Focus Order (A)** | Focus is moved on purpose after big changes: to the results heading when tools are ready, to the error message when something fails, to the selected note section on **Check source**, and back again with **Back to where I was**. |
| **2.4.6 Headings and Labels (AA)** | Clear headings ("Add your notes", "Choose a reading level", "Privacy check"). Buttons say exactly what they do ("Check answer 2", not "Submit"). |
| **2.4.7 Focus Visible (AA)** & **2.4.11 Focus Not Obscured (AA, new in 2.2)** | A thick 3px outline plus a halo on every focused element, never hidden behind sticky content. |
| **2.5.3 Label in Name (A)** | Visible labels match accessible names. Source buttons show "S1" and announce "Check source: section S1 of your notes, for summary point 1". |
| **2.5.8 Target Size Minimum (AA, new in 2.2)** | All buttons are at least 44×44px, well above the 24×24px requirement. |

### Understandable
| Criterion | How the app meets it |
|---|---|
| **3.1.1 Language of Page (A)** | `<html lang="en">` |
| **3.2.1 / 3.2.2 On Focus / On Input (A)** | Nothing changes unexpectedly. Generating only starts when the button is pressed. |
| **3.3.1 Error Identification (A)** | Errors are shown in text next to the field, marked with `aria-invalid`, linked with `aria-describedby`, and focus moves to the field. |
| **3.3.2 Labels or Instructions (A)** | Every field has a visible label and help text (for example, "PDFs must contain real text"). |
| **3.3.3 Error Suggestion (AA)** | Every error message says what to do next ("Old Word files (.doc) are not supported. In Word, choose File > Save As > Word Document (.docx)…"). |
| **3.3.7 Redundant Entry (A, new in 2.2)** | Notes stay in the box after an error, and the **Rewrite** buttons reuse the same notes without re-uploading. |

### Robust
| Criterion | How the app meets it |
|---|---|
| **4.1.2 Name, Role, Value (A)** | Native HTML controls are used wherever possible. Custom tabs follow the WAI-ARIA Tabs pattern (`role="tablist"`/`tab`/`tabpanel`, `aria-selected`, `aria-controls`, roving tabindex, Arrow/Home/End keys). Toggle buttons use `aria-pressed`, and the settings button uses `aria-expanded`. |
| **4.1.3 Status Messages (AA)** | Progress ("Making your study tools…"), file reading status, quiz score, flashcard changes and search counts are announced through `role="status"` / `aria-live="polite"` without moving focus. Errors use `role="alert"`. |

## 3. Cognitive accessibility and trust

- **Three numbered steps** with one task each.
- **Students can check the AI's work.** Every item links to its source. Items with no source are clearly flagged instead of hidden.
- **Honest labels:** demo results are labeled "pre-made, not from the AI"; the footer says AI can make mistakes.
- **Predictable layout:** the same tab order and the same buttons every time.
- **Line length** is limited to about 70 characters for summary text.
- **Readable font:** Atkinson Hyperlegible (designed by the Braille Institute for low-vision readers) is used if installed, with system fonts as backup.

## 4. Other user needs supported

- **High contrast** setting: white and yellow on black (19:1 or more; all other colors in this mode stay above 8:1). It also follows the system "increase contrast" preference.
- **Windows forced-colors mode** is supported for selected states.
- The **concept map** has three views: diagram and text, diagram only, or text only.
- **Mobile** layout works down to 320px wide.

## 5. Known limitations

- The Mermaid diagram itself is not keyboard-explorable node by node. The text version gives the same information in a fully accessible form.
- The quality of plain-language output depends on the AI. It should be reviewed with Deaf student testers.
- Not yet tested with real Deaf student users (see TESTING.md for the plan).
- No verified ASL video resources yet. These are planned for the future.
