'use strict';

/**
 * Tiny SQLite driver adapter.
 *
 * Prefers Node's built-in `node:sqlite` (Node 22.5+) so a fresh clone needs no
 * native compilation at all. Falls back to `better-sqlite3` on older Node.
 * Both expose the same small surface used by src/db.js:
 *
 *   connection.exec(sql)
 *   connection.prepare(sql) -> { run(params), get(params), all(params) }
 *   connection.transaction(fn)
 */

function openBuiltin(file) {
  const { DatabaseSync } = require('node:sqlite');
  const handle = new DatabaseSync(file);

  const wrap = (statement) => ({
    run(params) {
      const info = params === undefined ? statement.run() : statement.run(params);
      return { lastInsertRowid: Number(info.lastInsertRowid), changes: Number(info.changes) };
    },
    get(...args) { return statement.get(...args); },
    all(...args) { return statement.all(...args); }
  });

  return {
    driver: 'node:sqlite',
    exec: (sql) => handle.exec(sql),
    prepare: (sql) => wrap(handle.prepare(sql)),
    transaction(fn) {
      return (...args) => {
        handle.exec('BEGIN');
        try {
          const result = fn(...args);
          handle.exec('COMMIT');
          return result;
        } catch (error) {
          handle.exec('ROLLBACK');
          throw error;
        }
      };
    }
  };
}

function openBetterSqlite3(file) {
  const Database = require('better-sqlite3');
  const handle = new Database(file);

  return {
    driver: 'better-sqlite3',
    exec: (sql) => handle.exec(sql),
    prepare: (sql) => handle.prepare(sql),
    transaction: (fn) => handle.transaction(fn)
  };
}

function open(file) {
  try {
    return openBuiltin(file);
  } catch (builtinError) {
    try {
      return openBetterSqlite3(file);
    } catch (fallbackError) {
      const message =
        'Could not open a SQLite database.\n' +
        `  node:sqlite    -> ${builtinError.message}\n` +
        `  better-sqlite3 -> ${fallbackError.message}\n` +
        'Use Node 22.5 or newer, or run: npm install better-sqlite3';
      throw new Error(message);
    }
  }
}

module.exports = { open };
