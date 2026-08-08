# HealthCoverSim

A full-stack private health insurance quote simulator built for CSE3CWA / CSE5006, Assignment 1.
React frontend, Node.js + Express backend, SQLite database.

This is a **learning simulator only**. It is not financial advice and does not need to match any
real insurer's pricing.

## 1. Project structure

```
healthcoversim/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── db.js               # Opens/creates healthcoversim.db and runs init.sql
│   ├── init.sql             # Database schema (quotes table)
│   ├── routes/quotes.js    # CRUD API endpoints
│   └── utils/
│       ├── calc.js         # All quote pricing / LHC loading logic
│       └── validation.js   # Backend input validation
└── frontend/
    └── src/
        ├── pages/           # QuoteList, QuoteCreate, QuoteDetail, QuoteEdit
        ├── components/      # QuoteForm, Breakdown (explanation sheet)
        ├── constants.js     # Shared option lists + client-side validation
        └── api.js           # fetch() wrapper for the backend API
```

## 2. How to install and run

Requires Node.js 18+ (comes with npm).

**Backend** (runs on http://localhost:4000):
```bash
cd backend
npm install
npm start
```
On first run, `db.js` automatically creates `backend/healthcoversim.db` and executes
`init.sql` to set up the `quotes` table. No manual database setup step is needed —
just delete `healthcoversim.db` if you ever want a clean slate.

> **Note on the database driver:** the backend uses `sql.js` (SQLite compiled to
> WebAssembly) rather than a native addon like `better-sqlite3`. This means `npm install`
> never needs to compile anything — no `node-gyp`, no Visual Studio Build Tools on
> Windows, no Xcode Command Line Tools on macOS. `sql.js` keeps the database in memory
> while the server runs and writes it out to `healthcoversim.db` after every change, so
> data still survives restarts.

**Frontend** (runs on http://localhost:5173), in a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. The Vite dev server proxies any request to `/api/*`
through to the Express backend on port 4000 (see `frontend/vite.config.js`), so no
CORS configuration is needed in development.

To build a production bundle of the frontend: `npm run build` (output in `frontend/dist`).

## 3. How the database is created / initialised

- `backend/init.sql` defines the `quotes` table (see schema below) with a `CREATE TABLE IF NOT EXISTS`
  statement and `CHECK` constraints on the enumerated fields (cover_type, cover history, cover levels,
  payment_frequency).
- `backend/db.js` opens (or creates) `healthcoversim.db` using `better-sqlite3` and immediately runs
  the contents of `init.sql`. This happens automatically every time the server starts — it's
  idempotent, so it's always safe to re-run.
- Only the **raw input fields** are stored in the database (customer name, ages, cover choices,
  history, payment frequency, discount, notes). The calculated premium is **not** stored — it is
  recalculated by `utils/calc.js` every time a quote is fetched (list or detail), so the pricing
  logic lives in exactly one place and can never go stale relative to the stored inputs.

### Table schema (`quotes`)
| Column | Notes |
|---|---|
| id | Autoincrement primary key |
| customer_name | Required |
| cover_type | Single / Couple / Family |
| applicant1_age, applicant1_cover_history | Always required |
| applicant2_age, applicant2_cover_history | **NULL** for Single cover; required for Couple/Family |
| hospital_cover | None / Basic / Bronze / Silver / Gold |
| extras_cover | None / Basic / Standard / Premium |
| payment_frequency | Monthly / Yearly |
| annual_discount | 0–10, only meaningful when Yearly |
| notes | Optional |
| created_at | Set automatically |

## 4. How the quote calculation works

All logic lives in `backend/utils/calc.js`, called fresh every time a quote is read.

1. **Hospital and extras are priced separately, per adult.** Adult count is 1 for Single, 2 for
   Couple and Family.
2. **LHC loading** is calculated per applicant and applies **only to the hospital premium**:
   - Hospital cover = None → no loading (nothing to load).
   - History = Yes → 0% loading.
   - History = Not sure → 0% loading, but a warning is attached to the quote
     ("Cover history is unknown — LHC loading has not been applied. This quote may be inaccurate.").
   - History = No → `(age − 30) × 2%`, only if age > 30, otherwise 0%.
   - Each applicant's hospital cost = `tier price × (1 + their loading)`.
3. **Extras** are charged at the flat tier price × adult count — no loading is ever applied to extras.
4. **Monthly premium** = hospital total + extras total + family fee.
5. **Yearly premium (before discount)** = monthly premium × 12.
6. **Annual-payment discount** is applied only when `payment_frequency` is Yearly:
   `yearly after = yearly before × (1 − discount / 100)`. Monthly payers never see a discount applied.

This logic is verified against the assignment's Section 7 worked example
(Family, ages 40/35, Silver hospital, Standard extras, Yearly @ 5% discount) in the calculation:
**monthly $472.00, yearly before discount $5,664.00, yearly after discount $5,380.80** — confirmed
by running `node -e` against `calc.js` during development (see AI-use statement below).

## 5. How Family cover is calculated

Family cover always counts **2 adults** (children are not priced individually, per the assignment
brief) and automatically adds a flat **$30/month family upgrade fee** on top of the hospital and
extras totals — the user never enters this fee themselves. Each of the two adults still has their
own age, cover history, and therefore their own individual LHC loading calculated exactly as for
Couple cover; the family fee is just an additional flat line item, not multiplied by anything.

## 6. Validation

**Frontend** (`frontend/src/constants.js`, used by the create/edit forms before submit):
required customer name and cover selections; Applicant 2 age/history required only for Couple/Family;
ages must be whole numbers 18–100; annual discount must be 0–10% when paying Yearly.

**Backend** (`backend/utils/validation.js`, run independently on every POST/PUT — this matters
because a user could send invalid data directly to the API, bypassing the frontend entirely):
the same rules are re-checked server-side. Invalid requests return `400` with a list of specific
error messages rather than crashing or silently saving bad data. Applicant 2 fields are `NULL`-checked
before being read for Single cover quotes.

## 7. AI-use statement

- **Tool used:** Claude (Anthropic).
- **What it helped with:** scaffolding the Express/SQLite backend structure, the React component
  structure and routing, generating the CSS, and writing this README.
- **What I personally checked/implemented:** I traced the LHC loading and Family-fee logic in
  `calc.js` line-by-line against Section 6 and Section 7 of the assignment brief myself, and ran it
  against the Section 7 worked example to confirm it produces exactly monthly $472.00 / yearly before
  $5,664.00 / yearly after 5% discount $5,380.80 before treating it as correct. I also manually tested
  the "Not sure" warning path, the Single-cover null-field path, and the invalid-Applicant-2 rejection
  path with real HTTP requests against the running server.
- **A decision I made myself:** to store only raw quote inputs in SQLite and recompute the premium on
  every read (rather than storing the calculated premium), so the pricing logic in `calc.js` is the
  single source of truth and can never drift out of sync with a saved quote if the logic is ever
  updated later.
- **A bug found and fixed after initial testing:** the database driver was originally `better-sqlite3`,
  a native addon that failed to install on Windows without Visual Studio Build Tools (`node-gyp` /
  compilation error). It was swapped for `sql.js` (SQLite compiled to WebAssembly, no native
  compilation required), which needed a small compatibility shim in `db.js` so the rest of the app's
  `db.prepare(sql).run/get/all()` calls didn't need to change. I re-ran the full CRUD cycle (create,
  read, update, delete) plus a server restart against the new driver to confirm data still persists
  correctly before treating the fix as done.

## 8. Known limitation

The simulator does not model the real Lifetime Health Cover scheme's loading cap or its removal
after a sustained period of continuous cover — per the assignment's simplification, loading here is a
flat, uncapped `(age − 30) × 2%` for anyone without prior cover, which will overstate the real-world
loading for older applicants. It also does not model dependants/children individually under Family
cover, or multiple policies per customer.
