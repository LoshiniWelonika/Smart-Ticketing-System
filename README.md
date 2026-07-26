# Smart Ticketing & Lead System (MVP)

A minimal full-stack app: customers submit an inquiry, AI (Claude) reads it and
auto-categorizes it as **Sales**, **Support**, or **General** with a priority
and a draft reply, and the team reviews everything on an admin dashboard.

```
smart-ticketing-system/
├── backend/          Flask REST API + MySQL models + AI triage
└── frontend/          Next.js inquiry form + admin dashboard
```

## How it works

1. A customer fills out the form at `/` (name, email, company, message).
2. The Flask API sends the message to Claude with a structured-JSON prompt
   and gets back: `category`, `priority`, `confidence`, `summary`, and a
   `suggested_response`.
3. The ticket and the raw AI call are both saved to MySQL (`tickets` and
   `ai_logs` tables) — `ai_logs` is a full audit trail of every AI decision.
4. The team works tickets from `/admin`: filter by category/status, expand a
   ticket to read the full message, change its status, and edit/send the
   AI-drafted reply.

If no `ANTHROPIC_API_KEY` is set, the backend automatically falls back to a
simple keyword-based classifier so the whole app still runs end-to-end
without a live key (useful for a first test run).

---

## 1. Database (MySQL)

Install MySQL locally (or use a hosted instance), then create the database.
You can either let Flask-SQLAlchemy create the tables automatically on first
run, or run the schema by hand:

```bash
mysql -u root -p < backend/schema.sql
```

This creates the `smart_ticketing` database with `tickets` and `ai_logs`
tables (see `backend/schema.sql` for the full schema and an optional
least-privilege app user).

## 2. Backend (Flask)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env:
#   - DB_USER / DB_PASSWORD / DB_NAME to match your MySQL setup
#   - ANTHROPIC_API_KEY to your key from https://console.anthropic.com/
#     (leave blank to use the built-in keyword fallback classifier)

python app.py
```

The API starts on `http://localhost:5000`. Health check: `GET /api/health`.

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

## 3. Frontend (Next.js)

```bash
cd frontend
npm install

cp .env.local.example .env.local
# edit if your API isn't on localhost:5000

npm run dev
```

Open `http://localhost:3000` for the inquiry form, and
`http://localhost:3000/admin` for the dashboard.

---

## Notes on the AI layer

- Prompting and parsing logic lives entirely in `backend/ai_service.py` —
  it's the only file that talks to the Anthropic API.
- Every call (success or failure) is logged to `ai_logs` with the model
  used, latency, and the returned category/priority/confidence, so you
  have a full audit trail for debugging or quality review.
- Swap `AI_MODEL` in `.env` to try a different Claude model.

## What's intentionally left out of this MVP

To keep this a buildable, runnable starting point rather than a production
system, it does **not** include: authentication/login for the admin
dashboard, email notifications, pagination on large ticket lists, or rate
limiting on the public form. Each is a natural next step once the core flow
is validated.
