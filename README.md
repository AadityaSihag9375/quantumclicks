# Quantumclicks — Client Intake (Sprint 3 build)

Public-facing enquiry forms for Quantumclicks, plus a working backend that stores
short-form submissions and returns a reference number.

Part of **QC-PROJ-002 — Client Intake + Proposal Engine**.

---

## What is in here

| Area | Status |
| --- | --- |
| Home page (choose short or detailed) | Done |
| **Short** enquiry form — 5 sections, every question from `QC-SALES-004A` | Done |
| **Detailed** enquiry form — 10 sections, every question from `QC-SALES-004B` | Done |
| Review-before-submit screen | Done |
| Confirmation page with reference number | Done |
| Backend: save submission, generate reference | Done (short form is the tested path; the detailed form posts through the same endpoint) |
| Tier-matching rules engine | Not built — Sprint 4 |
| Staff review dashboard | Not built — Sprint 4 |
| PDF proposal generation | Not built — Sprint 4 |
| HubSpot Contact + Deal creation | Not built — Sprint 4 (hook point marked in `src/routes/enquiry.js`) |
| Email notification to hello@quantumclicks.com.au | Not built — Sprint 4 (same hook point) |

---

## Running it

You need **Node.js 18 or newer** (Node 22.5+ is best — it has SQLite built in,
so nothing needs compiling).

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start
```

Then open <http://localhost:3000>.

`npm run dev` does the same thing but restarts when you save a file.

The database file is created automatically at `data/intake.db` the first
time the server starts. Delete that file to wipe all submissions.

---

## Folder layout

```
quantumclicks-intake/
├── server.js                  Express app: static files + API + 404
├── package.json
├── .env.example               Copy to .env
│
├── src/
│   ├── sqlite.js              Driver adapter: node:sqlite, falls back to better-sqlite3
│   ├── db.js                  Schema, reference-number generation, queries
│   └── routes/
│       └── enquiry.js         POST /api/enquiry/:formType, GET lookups
│
├── data/                      SQLite file lives here (git-ignored)
│
└── public/
    ├── index.html             Home — pick short or detailed
    ├── short.html             Short enquiry (mounts the short schema)
    ├── detailed.html          Detailed enquiry (mounts the detailed schema)
    ├── confirmation.html      Success page, reads ?ref= from the URL
    ├── 404.html
    ├── css/
    │   └── styles.css         All styling. Brand tokens are at the top.
    └── js/
        ├── schema-short.js    The 5 sections, as data
        ├── schema-detailed.js The 10 sections, as data
        └── form-engine.js     Renders any schema, one section per screen
```

### The important idea: questions are data, not markup

Nobody writes HTML for a question. Each questionnaire is a plain JavaScript
object in `public/js/schema-*.js`, and `form-engine.js` turns it into screens.

To change a question, edit the schema. To add one, add an object:

```js
{
  id: 'parking_available',        // becomes the database key — keep it stable
  number: '2.4',                  // the number from the Word document, for reference
  label: 'Do you offer on-site parking?',
  hint: 'Optional context shown under the label.',
  type: 'radio',                  // text | email | tel | textarea | radio | checkbox | url-list
  required: true,
  options: ['Yes', 'No']          // radio and checkbox only
}
```

Supported extras:

- `tall: true` — taller textarea
- `count: 5` — how many boxes a `url-list` renders
- `placeholder: 'https://'`
- `showIf: { field: 'primary_action', equals: 'Something else (describe below)' }`
  — only show this question when another answer matches. Hidden questions are
  skipped by validation, storage, and the review screen.

Adding a whole new section is just another entry in the `sections` array. The
progress bar, step counter, review screen, and Back/Continue all adjust
themselves.

---

## API

### `POST /api/enquiry/short` · `POST /api/enquiry/detailed`

```json
{ "answers": { "contact_name": "…", "business_name": "…", "email": "…", "…": "…" } }
```

Keys are the `id` values from the schema. Success:

```json
{ "ok": true, "reference": "QC-2026-0001" }
```

Validation failure returns `400` with `{ "ok": false, "errors": ["…"] }`.
The server independently checks name, business name, and email — the browser
checks are for the user's benefit, not a security boundary.

### `GET /api/enquiry/:reference`

Used by `confirmation.html` to prove the row really was written, so the success
page never claims success on the strength of a URL alone.

### `GET /api/submissions`

Everything, newest first. **Development only — Sprint 4 must put this behind
staff authentication before it goes anywhere near production.**

---

## Database

One table, `submissions`:

- `answers_json` holds the complete answer set exactly as submitted, so nothing
  is lost when the questionnaire wording changes.
- The flat columns beside it (`business_name`, `email`, `budget_band`,
  `timeline`, `project_type`, …) are denormalised copies of the fields the staff
  dashboard will want to list, sort, and search on.
- `status` starts at `New` and is the field Sprint 4's pipeline will move
  through *New → Under Review → Proposal Sent → Signed / Lost*.

Reference numbers look like `QC-2026-0001`. The counter restarts each calendar
year and is generated inside the same transaction as the insert, so two
simultaneous submissions can never claim the same number.

---

## Notes on decisions we made

**Contact details were added to both forms.** The Word questionnaires were
emailed back, so they never asked for an email address — the reply-to came free
with the email. A web form has no such thing, so `email` (required) and `phone`
(optional) were added to section 1 of each form. Worth confirming this is what
Quantumclicks wants before it goes live.

**Answers are saved to the browser as you go.** A 25-question form is a lot to
lose to an accidental tab close. Drafts live in `localStorage`, are restored on
return with a visible "Start over" option, and are cleared on successful submit.
Nothing is sent to the server until the person presses Submit.

**Australian English throughout**, per the brief — *colour*, *optimise*,
*organisation*.

**Every generated page carries the standard footer:**
© 2025–2026 Quantum Clicks. All rights reserved.

---

## What Sprint 4 picks up

1. Tier-matching rules engine (the table in the project brief), flagging
   anything ambiguous as *Needs Manual Review* rather than guessing.
2. Staff dashboard with authentication, status pipeline, and proposal editing.
3. Branded PDF proposal generation.
4. HubSpot Contact + Deal creation and the notification email — both belong at
   the marked hook point in `src/routes/enquiry.js`, immediately after the row
   is saved.
5. **Hard business rule:** no proposal is ever emailed to a prospect without a
   staff member clicking Send after review.
