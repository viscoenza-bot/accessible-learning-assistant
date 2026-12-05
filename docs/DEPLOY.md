# Put the App Online (Free): GitHub + Render

This gives you a public link like `https://accessible-learning-assistant.onrender.com` that anyone can open.
Plan about 20–30 minutes the first time. Free plans and screens change, so the button names may be a little different.

---

## Before you start
1. **Make a NEW Gemini API key** at aistudio.google.com → Get API key → Create API key. Delete the old one (it was shared in a chat).
2. Have a **fresh, clean copy** of the project: unzip `accessible-learning-assistant.zip` into a new place. It has **no** `.env` file and **no** `node_modules` folder, which is exactly what you want to upload.

> ⚠️ **Never upload your `.env` file or your API key to GitHub.** GitHub projects can be seen by others, and bots search them for keys.

---

## Part 1: Upload the project to GitHub
1. Go to **github.com** and **Sign up** (free). Verify your email.
2. Click **+** (top right) → **New repository**.
   - Repository name: `accessible-learning-assistant`
   - Choose **Public** (or Private; Render works with both)
   - Leave everything else as it is → **Create repository**.
3. On the next page, click the link **"uploading an existing file"**.
4. Open your **clean** project folder in Finder. Select everything inside it (**⌘A**): `docs`, `server`, `src`, `index.html`, `package.json`, `package-lock.json`, `README.md`, `vite.config.js`.
   - Do **not** include `node_modules` or `.env`.
5. Drag them onto the GitHub upload page. Wait until every file shows.
6. Click **Commit changes**.

Check: your GitHub page should show the folders `docs`, `server`, `src` and the files. There should be no `.env` and no `node_modules`.

---

## Part 2: Put it online with Render
1. Go to **render.com** → **Get Started** → sign up **with GitHub** (easiest).
2. Click **New +** → **Web Service**.
3. Connect your GitHub account if asked, then pick **accessible-learning-assistant** → **Connect**.
4. Fill in the settings:

| Setting | Value |
|---|---|
| Name | `accessible-learning-assistant` (this becomes your web address) |
| Language / Runtime | **Node** |
| Branch | `main` |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Instance Type | **Free** |

5. Find **Environment Variables** (or "Advanced" → "Add Environment Variable") and add:

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | *your NEW key* |
| `GEMINI_MODEL` | `gemini-flash-lite-latest` |
| `RATE_LIMIT_PER_HOUR` | `10` |
| `NODE_VERSION` | `22` |

   (Do **not** add `PORT`; Render sets it automatically.)
6. Optional: set **Health Check Path** to `/api/health`.
7. Click **Create Web Service** (or **Deploy**).
8. Wait for the log to say **"Your service is live"** (3–5 minutes). Your link is at the top of the page, like `https://accessible-learning-assistant.onrender.com`.

**Test it:** open the link, upload or paste some notes, tick the privacy box, then click **Make my study tools**. (Or click the demo link to check the page loads.)

---

## Good to know
- **Sleeping:** free web services usually go to sleep after a period with no visitors. The first visit after that can take up to about a minute to wake up. Before presenting, open the link a few minutes early.
- **Usage limit:** each visitor can make 10 study sets per hour (change `RATE_LIMIT_PER_HOUR` in Render's Environment settings). This protects your free Gemini quota, because everyone shares your one key.
- **Updating the online app:** change files on GitHub (open a file → pencil icon → edit → Commit, or upload new files the same way as Part 1). Render rebuilds automatically in a few minutes.
- **Logs:** if something fails, Render → your service → **Logs** shows the same `[generate]` lines you saw in VS Code's terminal.
- **Privacy:** check Google's current Gemini API terms for the free tier (whether Google may keep or use what is sent). Tell users accurately in the privacy notice.

## Troubleshooting
| Problem | Fix |
|---|---|
| Build fails with "Cannot find package.json" | The files are inside an extra folder on GitHub. Upload the files themselves, not the folder that contains them, or set **Root Directory** in Render to that folder's name. |
| "The AI is not set up yet" | `GEMINI_API_KEY` is missing in Render → Environment. Add it, then **Manual Deploy → Deploy latest commit**. |
| Page loads but AI says key not accepted | Re-copy the key into Render (no spaces), then redeploy. |
| Very slow first load | The free service was asleep. Wait about a minute and refresh. |
