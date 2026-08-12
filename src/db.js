'use strict';

const path = require('path');
const fs = require('fs');
const sqlite = require('./sqlite');

const DB_FILE = path.resolve(
  __dirname,
  '..',
  process.env.DATABASE_FILE || 'data/intake.db'
);

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = sqlite.open(DB_FILE);

// WAL gives better concurrency, but it needs shared memory the filesystem may
// not provide (network drives, some containers). Fall back silently if so.
try {
  db.exec('PRAGMA journal_mode = WAL;');
} catch (error) {
  console.warn('[db] WAL journal unavailable, using the default journal mode.');
}
db.exec('PRAGMA foreign_keys = ON;');

/**
 * One row per completed enquiry.
 *
 * `answers_json` holds the full answer set exactly as submitted, so we never
 * lose data when the questionnaire wording changes. The flat columns above it
 * are denormalised copies of the handful of fields the staff dashboard will
 * want to list and search on later.
 */
db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    reference      TEXT    NOT NULL UNIQUE,
    form_type      TEXT    NOT NULL CHECK (form_type IN ('short', 'detailed')),
    status         TEXT    NOT NULL DEFAULT 'New',
    contact_name   TEXT,
    business_name  TEXT,
    email          TEXT,
    phone          TEXT,
    project_type   TEXT,
    budget_band    TEXT,
    timeline       TEXT,
    answers_json   TEXT    NOT NULL,
    user_agent     TEXT,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions (created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_submissions_status     ON submissions (status);
`);

/**
 * Reference numbers look like QC-2026-0001 and restart their counter each
 * calendar year. Generated inside the same transaction as the insert so two
 * simultaneous submissions can never claim the same number.
 */
function nextReference(year) {
  const prefix = process.env.REFERENCE_PREFIX || 'QC';
  const like = `${prefix}-${year}-%`;
  const row = db
    .prepare(
      `SELECT reference FROM submissions
        WHERE reference LIKE ?
        ORDER BY reference DESC
        LIMIT 1`
    )
    .get(like);

  const lastNumber = row ? parseInt(row.reference.split('-').pop(), 10) : 0;
  return `${prefix}-${year}-${String(lastNumber + 1).padStart(4, '0')}`;
}

const insertStatement = db.prepare(`
  INSERT INTO submissions
    (reference, form_type, contact_name, business_name, email, phone,
     project_type, budget_band, timeline, answers_json, user_agent)
  VALUES
    (@reference, @form_type, @contact_name, @business_name, @email, @phone,
     @project_type, @budget_band, @timeline, @answers_json, @user_agent)
`);

const createSubmission = db.transaction((payload) => {
  const year = new Date().getFullYear();
  const reference = nextReference(year);
  const info = insertStatement.run({ reference, ...payload });
  return { id: info.lastInsertRowid, reference };
});

function getByReference(reference) {
  return db
    .prepare('SELECT * FROM submissions WHERE reference = ?')
    .get(reference);
}

function listSubmissions(limit = 100) {
  return db
    .prepare(
      `SELECT id, reference, form_type, status, contact_name, business_name,
              email, project_type, budget_band, timeline, created_at
         FROM submissions
        ORDER BY created_at DESC
        LIMIT ?`
    )
    .all(limit);
}

module.exports = { db, createSubmission, getByReference, listSubmissions, DB_FILE };
