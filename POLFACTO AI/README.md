# PolFacto.ai – Facts Over Narratives

PolFacto.ai checks whether a news headline, article or claim is **Authentic, Fake, Misleading or Unverified** by combining independent sources. It never calls something fake just because nothing was found.

**A student toolkit for verifying political information in the age of AI** (capstone project, District Haripur). The site teaches a five-step method, lists official sources, offers practice exercises and downloadable PDFs, collects anonymous feedback, and includes a verification tool that checks claims against fact-checks and Wikipedia evidence.

## Website pages
Home · About the Project · AI and Politics · Five Steps (with tick-box checklist) · Official Sources · Practice (3 interactive exercises) · Toolkit (3 PDFs) · Feedback (anonymous) · Verify a claim (tool) · History · How the tool works.

## Editing the website (no advanced skills needed)
| To change… | Edit this file |
|---|---|
| Researcher, supervisor, institution, footer, optional Google Form link | `frontend/src/siteConfig.js` |
| Five steps, AI-and-politics text, source links, practice exercises, feedback questions | `frontend/src/content.js` |
| PDF toolkit text | `toolkit-source/make_pdfs.py`, then `pip install reportlab` and `python toolkit-source/make_pdfs.py` (PDFs are written to `frontend/public/downloads/`) |
| Colours and fonts | top of `frontend/src/styles.css` (the `:root` block) |

On GitHub you can edit a file with the pencil icon and press **Commit changes**; Vercel redeploys by itself. **Never invent research findings.** Add them to `frontend/src/pages/About.jsx` only after your data is analysed.

## Before publishing: check every official link
Click each link and confirm it opens the right organisation's own website. Edit `content.js` if a link has changed.
- [ ] Pakistan Code: https://pakistancode.gov.pk/
- [ ] Supreme Court of Pakistan: https://www.supremecourt.gov.pk/
- [ ] National Assembly of Pakistan: https://www.na.gov.pk/
- [ ] Senate of Pakistan: https://senate.gov.pk/
- [ ] Provincial Assembly of Khyber Pakhtunkhwa: https://www.pakp.gov.pk/
- [ ] Election Commission of Pakistan: https://www.ecp.gov.pk/
- [ ] Government of Pakistan: https://www.pakistan.gov.pk/
- [ ] Government of Khyber Pakhtunkhwa: https://kp.gov.pk/
- [ ] Pakistan Bureau of Statistics: https://www.pbs.gov.pk/
- [ ] State Bank of Pakistan: https://www.sbp.org.pk/
- [ ] PILDAT: https://pildat.org/
- [ ] FAFEN: https://fafen.org/
- [ ] Geo News: https://www.geo.tv/
- [ ] Dawn: https://www.dawn.com/
- [ ] AFP Fact Check: https://factcheck.afp.com/
- [ ] Reuters Fact Check: https://www.reuters.com/fact-check/
- [ ] Google Fact Check Explorer: https://toolbox.google.com/factcheck/explorer

## Feedback data
The Feedback page stores five 1-5 ratings and an optional comment. It stores no name, email, IP address or browser ID. To download results as CSV, set `FEEDBACK_EXPORT_TOKEN` on Render, then open `https://YOUR-BACKEND/api/feedback/export?token=YOUR_TOKEN`. On Render's free plan the database is erased on every redeploy, so **download the CSV regularly** (or also use a Google Form via `VITE_FEEDBACK_FORM_URL`).

## How it works
| Engine | What it does | Role in the verdict |
|---|---|---|
| Google Fact Check Tools API | Finds existing fact-checks (publisher, rating, date, URL) | **Can verify or refute on its own** (close matches only) |
| Local ML model | TF-IDF + Logistic Regression from [AmadiWoldu/fake-news-detection](https://github.com/AmadiWoldu/fake-news-detection) (pre-trained model file included) | Weak writing-style hint, never decides alone |
| AI evidence check: web search (Tavily or Brave) + Wikipedia, read by Gemini (free tier) or Grok (paid) | The AI may only compare the claim with the passages found and must give an exact quote that our server verifies; a web source needs 2+ different websites | **Can verify or refute on its own** (marked as AI-based, not a professional fact-check) |

**Any one proper source is enough** to verify or refute; if sources disagree the result is Unverified. All engines run in parallel (`asyncio`). If one fails, the others still report, and the report lists unavailable services. No averaged "confidence %" is shown.

**Known limits:** Wikipedia is weak for very recent or local news, Gemini's free tier has per-model daily limits, Grok is **not free** (prepaid credits), Tavily's free key gives 1,000 searches a month, and Brave needs a credit card. Submitted text is sent to the AI and search providers. `MAX_AI_CHECKS_PER_DAY` caps daily use. the ML model was trained on one public dataset and mostly learns writing style, so it does not know whether new events are true. Fact-check coverage is limited, so many real stories will be "Unverified".

## Project structure
```
PolFacto.ai/
├── backend/        FastAPI app (main.py, controller.py, engines/, services/, database/, models/, tests/)
├── frontend/       React + Vite app (src/pages, src/components, src/services)
├── render.yaml     Render backend blueprint
├── toolkit-source/ make_pdfs.py (creates the downloadable PDFs)
├── .env.example    placeholders only
└── .gitignore
```

## Run locally on Windows (VS Code)
Install [Python 3.12](https://www.python.org/downloads/) (tick "Add to PATH"), [Node.js LTS](https://nodejs.org/) and [Git](https://git-scm.com/). Get a free Google key: Google Cloud Console → enable "Fact Check Tools API" → Credentials → Create API key.

**Backend** (VS Code → Terminal → New Terminal, PowerShell):
```powershell
copy .env.example .env          # then open .env and paste your keys
cd backend
python -m venv .venv            # private Python environment
.\.venv\Scripts\Activate.ps1    # activate it (if blocked: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned)
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Check http://localhost:8000/api/health – it should say `"google_key_configured": true`.

**Frontend** (second terminal):
```powershell
cd frontend
copy .env.example .env          # VITE_API_URL=http://localhost:8000
npm install
npm run dev
```
Open http://localhost:5173.

**Tests:** `pip install -r requirements-dev.txt` then `python -m pytest tests` (inside `backend`).

## 1. Upload to GitHub
1. github.com → **+** → **New repository** → name `factora` → leave "Add README/.gitignore" **unchecked** → **Create**.
2. In the project root:
```powershell
git init                                   # start tracking
git add .                                  # stage files (.gitignore keeps .env out)
git status                                 # CHECK: ".env" must NOT be listed
git commit -m "Initial commit: PolFacto.ai"    # save a snapshot
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/factora.git
git push -u origin main                    # upload (log in when asked)
```
If you ever pushed a key by mistake, delete that key in Google Cloud and create a new one.

## 2. Deploy the backend on Render (do this first)
1. render.com → sign up with GitHub → **New +** → **Web Service** → pick `factora`.
2. Settings: **Root Directory** `backend` · **Runtime** Python 3 · **Build Command** `pip install -r requirements.txt` · **Start Command** `uvicorn main:app --host 0.0.0.0 --port $PORT` · Instance **Free**.
   (Or use **New + → Blueprint**, which reads `render.yaml`.)
3. **Environment**: `PYTHON_VERSION` = `3.12.7`, `GOOGLE_FACTCHECK_API_KEY` = your key, `ALLOWED_ORIGINS` = `http://localhost:5173` for now.
4. Deploy. Open `https://YOUR-SERVICE.onrender.com/api/health`.

Free Render sleeps after ~15 min idle (first request takes ~30–60 s) and its disk is wiped on redeploy, so **history is lost on redeploy**. For permanent history use a paid disk or add PostgreSQL (only `backend/database/db.py` needs changing).

## 3. Deploy the frontend on Vercel
1. vercel.com → sign up with GitHub → **Add New → Project** → import `factora`.
2. **Root Directory:** `frontend` · **Framework:** Vite · **Build Command:** `npm run build` · **Output Directory:** `dist`.
3. **Environment Variables:** `VITE_API_URL` = `https://YOUR-SERVICE.onrender.com` (no trailing slash). This value is public; never put secret keys in Vercel variables for the frontend.
4. **Deploy** → you get `https://factora-xxxx.vercel.app`.

## 4. Connect them (CORS)
In Render → your service → **Environment** → set `ALLOWED_ORIGINS` = `https://factora-xxxx.vercel.app` (exact URL, no trailing slash; separate several with commas). Render restarts automatically.

**Auto-redeploy:** after this, `git add . && git commit -m "change" && git push` redeploys both Vercel and Render. If you change `VITE_API_URL`, click **Redeploy** in Vercel (variables are baked in at build time).

## Troubleshooting
| Problem | Fix |
|---|---|
| Browser console: *CORS policy blocked* | `ALLOWED_ORIGINS` on Render must exactly equal your Vercel URL (https, no `/` at end). |
| "Cannot reach the PolFacto.ai server" | Render is waking up – wait 60 s. Check `VITE_API_URL` and redeploy Vercel after changing it. |
| Vercel 404 when refreshing `/history` | `frontend/vercel.json` must exist (it rewrites all routes to `index.html`). Root Directory must be `frontend`. |
| Vercel build fails: `vite: not found` | Root Directory is wrong; set it to `frontend`. |
| Render build fails on scikit-learn | Set `PYTHON_VERSION` = `3.12.7`. |
| Report shows Google "Not configured" | Key missing in Render environment; add it and redeploy. |
| Google "Unavailable" | Key invalid, API not enabled, or quota used up (check Google Cloud Console). |
| Evidence check says Gemini quota used up | Limits are per model and reset daily (midnight Pacific). Add another model to `GEMINI_MODELS`, or wait. Check your limits at aistudio.google.com/rate-limit. |
| Evidence check says Grok credits ran out | Only if `AI_PROVIDER=grok`: add credits at console.x.ai. |
| Evidence check says no Gemini model was found | Update `GEMINI_MODELS` to current names (older models such as gemini-2.5-flash are being retired). |
| Evidence check "Not configured" | Add `GEMINI_API_KEY` (or `XAI_API_KEY` with `AI_PROVIDER=grok`) to Render. |
| No articles shown | Add a `TAVILY_API_KEY` (free) so web search can run. |
| 429 Too many requests | Built-in limit (10 checks/min per IP); change `RATE_LIMIT_PER_MINUTE`. |
| PowerShell won't activate venv | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then retry. |
| `.env` appears in `git status` | Run `git rm --cached .env` and commit; make sure `.gitignore` is in the root. |

## Security notes
The Google key lives only on the backend (Render environment). The browser never sees it. URL fetching blocks private/internal addresses. History is separated by an anonymous browser ID.
