# SkillPath BD: Bangladesh's Course Finder

**Discover. Compare. Plan. Grow.**
Built for the TechArenaX Vibe Coding Challenge Season 01 (theme: Empower People; category: Education & Skill Development).

SkillPath BD helps students discover, compare, save and plan around practical courses from Bangladeshi EdTech platforms and training providers. The catalog focuses on professional, technology and IELTS training. No account is needed.

## Data honesty
The 16 records in `backend/src/data/opportunities.ts` were checked against official provider/course pages on 2026-12-12 (`dataStatus: "verified"`). Each record links to its official course page; any fee, discount, syllabus, date, delivery mode or certificate detail not confirmed there is left unavailable and shown as "Not announced" or "Syllabus not provided". Deadlines are never generated. This is a manually maintained seed catalog, not a live feed; re-check the linked source and update `verifiedAt` when refreshing it. A provider is included only when a relevant course and its official course page could be verified.

## Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, lucide-react
- **Backend:** Node.js, Express 4, TypeScript, zod validation
- **Storage:** JSON-style seed data on the server; `localStorage` for saved items, compare list and advisor preferences
- **AI:** optional LLM call via the backend, with a transparent rule-based fallback

## Run locally
Requires Node.js 18 or newer.

```bash
# Terminal 1: API
cd backend
cp .env.example .env
npm install
npm run dev            # http://localhost:4000

# Terminal 2: web app
cd frontend
cp .env.example .env.local
npm install
npm run dev            # http://localhost:3000
```

Production builds:
```bash
cd backend  && npm run build && npm start
cd frontend && npm run build && npm start
```

## Environment variables
| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `PORT` | API port (default 4000; Render sets it) |
| | `CORS_ORIGIN` | Comma-separated allowed frontend origins |
| | `ANTHROPIC_API_KEY` | Optional. Enables AI-assisted recommendations |
| | `LLM_MODEL` | Optional model name (default `claude-sonnet-4-5`) |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | Base URL of the API, no trailing slash |

Never commit `.env` files. The API key stays on the server and is never sent to the browser.

## Pages
`/` landing · `/dashboard` · `/explore` · `/courses/[id]` · `/compare` · `/deadlines` · `/advisor` · `/saved`

## API
All responses use `{ "success": true, "data": ..., "meta"?: ... }` or `{ "success": false, "error": { "message", "details"? } }`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/opportunities` | Course list. Query: `q`, `category`, `provider`, `type`, `level`, `mode`, `price` (`free`, `under-2000`, `2000-10000`, `over-10000`, `not-announced`), `duration`, `enrollmentStatus`, `sort` (`relevance`, price/duration ascending or descending, `verified-newest`, `deadline`, `title`) |
| GET | `/api/opportunities/featured` | Featured courses from the verified catalog |
| GET | `/api/opportunities/:id` | One course (404 if unknown) |
| GET | `/api/categories` | Category counts and provider, type, level, mode, duration and enrollment-status facets |
| GET | `/api/deadlines` | Grouped: `closingSoon`, `open`, `closed`, `notAnnounced`, plus `upcoming` |
| POST | `/api/compare` | Body `{ "ids": ["a","b"] }` (2 to 3). Returns course platform, fee, duration, level, outline, certificate, deadline and learning-outcome data |
| POST | `/api/recommendations` | Body `{ education, skills, interests, currentLevel, careerGoal, category?, budget?, hoursPerWeek }`. Recommendations are selected only from the verified catalog. Rate limited to 20 per minute per IP |

Deadline status (`open`, `closing-soon` within 7 days, `closed`, `not-announced`) and `daysLeft` are computed on the server only for valid dates.

## How the AI Advisor works
1. **Rule-based engine (always runs).** Catalog courses are scored against the student's goal, preferred category, interests, skills, level, budget, study time and verified deadlines. Closed courses and options over budget are excluded. Every match returns its human-readable reasons and a score. The timeline uses only listed course durations or study hours.
2. **Optional LLM refinement.** If `ANTHROPIC_API_KEY` is set, the top candidates (as JSON) are sent to the model, which may only choose ids from that list and write reasons. Unknown ids are discarded. On any error, timeout (8 s) or invalid output, the rule-based result is returned. The UI shows which method produced the answer.

The Advisor never invents courses or links: every recommendation is a verified Bangladeshi catalog record. Unknown fees and dates remain unavailable rather than being estimated.

## Deployment
**Backend on Render (Web Service)**
- The root-level `render.yaml` defines a free service with root directory `backend`, build command `npm install && npm run build`, start command `npm start` and health check `/api/health`.
- Set `CORS_ORIGIN` in Render to the exact production Vercel origin after it is known. `ANTHROPIC_API_KEY` is optional; without it the Advisor uses its rule-based fallback.
- Free instances sleep when idle, so the first request can take 30 to 60 seconds. The app shows loading states and allows up to 45 s per request.

**Frontend on Vercel**
- Root directory: `frontend`; framework preset: Next.js
- Env: `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com`
- Redeploy the frontend after changing this variable (it is inlined at build time). Add the final Vercel URL to the backend `CORS_ORIGIN`.

## Known limitations
- Catalog entries cover six providers: Programming Hero, Ostad, Creative IT Institute, 10 Minute School (IELTS only), Learn with Sumit and CPS Academy. Some requested platforms and course categories are not represented because an eligible course with sufficiently verifiable official details could not be confirmed during this pass.
- There is no admin interface or automatic source refresh; enrollment dates, fees and availability can change after the verification date.
- The LLM path was not run here because no API key was available; only the rule-based path was tested.
- Not tested on real mobile devices or in Safari/Firefox. No automated unit tests are included.
- Rate limiting is in memory, so it resets on restart and is per instance.
- Fonts use the system stack with Inter as a first choice if installed (no external font download).
