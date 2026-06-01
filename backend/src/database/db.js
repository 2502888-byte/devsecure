const Database = require("better-sqlite3");
const path = require("path");

// Database file sits at backend/devsecure.db
const DB_PATH = path.join(__dirname, "../../devsecure.db");

const db = new Database(DB_PATH);

// Performance: enable WAL mode so reads don't block writes
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ─── CREATE TABLES ────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE,
    password    TEXT    NOT NULL,
    role        TEXT    NOT NULL DEFAULT 'user',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS projects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    name        TEXT    NOT NULL,
    language    TEXT    NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS analyses (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    project_name    TEXT    NOT NULL,
    language        TEXT    NOT NULL,
    code_snippet    TEXT    NOT NULL,
    score_total     REAL,
    score_security  REAL,
    score_syntax    REAL,
    score_complexity REAL,
    score_standards REAL,
    analyzed_at     TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS findings (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    analysis_id   INTEGER NOT NULL,
    module        TEXT    NOT NULL,
    severity      TEXT    NOT NULL,
    line_number   INTEGER,
    code_snippet  TEXT,
    message       TEXT    NOT NULL,
    suggestion    TEXT,
    owasp_ref     TEXT,
    FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
  );
`);

console.log("✅ Database connected — devsecure.db ready");

module.exports = db;
