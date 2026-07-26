# Smart Ticketing & Lead System (MVP)

A minimal full-stack app: customers submit an inquiry, AI reads it and
auto-categorizes it as **Sales**, **Support**, or **General** with a priority
and a draft reply, and the team reviews everything on an admin dashboard.

```
smart-ticketing-system/
├── backend/          Flask REST API + MySQL models + AI triage
└── frontend/          Next.js inquiry form + admin dashboard
```

## How it works

1. A customer fills out the form at `/` (name, email, company, message).
2. The Flask API sends the message to an AI model via **OpenRouter**
   (openrouter.ai — one API key, many models, including free ones) with a
   structured-JSON prompt, and gets back: `category`, `priority`,
   `confidence`, `summary`, and a `suggested_response`.
3. The ticket and the raw AI call are both saved to MySQL (`tickets` and
   `ai_logs` tables) — `ai_logs` is a full audit trail of every AI decision.
4. The team works tickets from `/admin`: filter by category/status, expand a
   ticket to read the full message, change its status, and edit/send the
   AI-drafted reply.

If no `OPENROUTER_API_KEY` is set, the backend automatically falls back to a
simple keyword-based classifier so the whole app still runs end-to-end
without a live key (useful for a first test run) — but note this fallback is
*not* AI, just a heuristic, so add a key before treating this as meeting an
"uses AI" requirement.

---

## Prerequisites

- **Python 3.9+**
- **Node.js 18+** and npm
- **MySQL 8+** running locally (or a hosted instance)

## 1. Database (MySQL)

Create the database and tables from the provided schema.

**macOS / Linux:**
```bash
mysql -u root -p < backend/schema.sql
```

**Windows (PowerShell):**
```powershell
Get-Content backend\schema.sql | mysql -u root -p
```

This creates the `smart_ticketing` database with `tickets` and `ai_logs`
tables (see `backend/schema.sql` for the full schema and an optional
least-privilege app user). Flask-SQLAlchemy will also auto-create these
tables on first run if they don't exist yet — but the `smart_ticketing`
database itself needs to exist first either way.

## 2. Get a free AI key (OpenRouter)

1. Sign up at [openrouter.ai](https://openrouter.ai) — no credit card required.
2. Generate a key at [openrouter.ai/keys](https://openrouter.ai/keys) and copy it.

## 3. Backend (Flask)

**macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

> If PowerShell blocks the activation script, run this once (as your normal
> user, not admin), then try activating again:
> `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

Open `.env` and set:
- `DB_USER` / `DB_PASSWORD` / `DB_NAME` — your real MySQL credentials
- `OPENROUTER_API_KEY` — the key from step 2 (leave blank to use the built-in
  keyword fallback classifier instead, though that's not real AI — see note above)
- `AI_MODEL` — defaults to a free model. The free lineup on OpenRouter
  rotates, so if you get a 404/model-not-found error, check
  [openrouter.ai/models?max_price=0](https://openrouter.ai/models?max_price=0)
  and paste a current `:free` model ID here — no code changes needed.

Start the server:
```bash
python app.py
```

The API starts on `http://localhost:5000`. Health check: `GET /api/health`
should return `{"status": "ok", ...}`.

Optional: seed a few demo tickets (runs AI triage for real if you set a key):
```bash
python seed.py
```

### API reference

| Method | Path                    | Description                                   |
|--------|--------------------------|------------------------------------------------|
| POST   | `/api/tickets`           | Submit an inquiry (runs AI triage, returns the ticket) |
| GET    | `/api/tickets`           | List tickets — query params: `category`, `status`, `priority`, `q` |
| GET    | `/api/tickets/<id>`      | Get one ticket, including its AI call log     |
| PATCH  | `/api/tickets/<id>`      | Update `status`, `category`, `priority`, or `suggested_response` |
| DELETE | `/api/tickets/<id>`      | Delete a ticket                               |
| GET    | `/api/stats`             | Totals by category, status, priority, avg. AI confidence |

## 4. Frontend (Next.js)

Open a **second terminal** — leave the backend running in the first.

**macOS / Linux:**
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

**Windows (PowerShell):**
```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

> **Windows troubleshooting:** if `npm run dev` fails with a
> `Failed to load SWC binary` / `not a valid Win32 application` error, it's
> usually a corrupted native module, not a code issue. Try, in order:
> 1. Confirm 64-bit Node: `node -p "process.arch"` should print `x64`.
> 2. Clean reinstall: delete `node_modules` and `package-lock.json`, run
>    `npm cache clean --force`, then `npm install` again.
> 3. Install the [VC++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe),
>    restart your terminal, and retry.
> 4. If your project folder is inside a OneDrive-synced directory, move it
>    to a plain local path (e.g. `C:\dev\smart-ticketing-system`) and
>    reinstall — OneDrive sync can corrupt native binaries mid-install.

## 5. Try it

- `http://localhost:3000` — submit an inquiry, wait a couple seconds for the
  AI call, and see it get categorized.
- `http://localhost:3000/admin` — see it land on the dashboard, filter by
  category/status, and edit the AI-drafted reply.

---

## Notes on the AI layer

- Prompting and parsing logic lives entirely in `backend/ai_service.py` —
  it's the only file that talks to OpenRouter, via a plain HTTP call to its
  OpenAI-compatible `/chat/completions` endpoint (no vendor SDK needed).
- Every call (success or failure) is logged to `ai_logs` with the model
  used, latency, and the returned category/priority/confidence, so you
  have a full audit trail for debugging or quality review.
- Swap `AI_MODEL` in `.env` to try a different model — free or paid, from
  any provider OpenRouter supports (Meta, Google, DeepSeek, OpenAI, etc.).
  No code changes needed, just the model ID string.
- Free models can be less reliable at returning clean JSON than paid ones.
  `ai_service.py` strips markdown fences and extracts the first `{...}`
  block as a safety net; if parsing still fails, it logs the error and
  falls back to the keyword classifier for that one ticket rather than
  erroring out the whole request.
- Free-tier rate limits on OpenRouter are modest (roughly 20 requests/min,
  50/day without adding credit) — fine for development and demos, not for
  production traffic.


