const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3");

let database;

// Caminhos relativos em DATABASE_FILE partem da raiz do projeto (onde fica o .env).
const PROJECT_ROOT = path.join(__dirname, "..", "..", "..");

const DEFAULT_DATABASE_FILE = path.join(
  __dirname,
  "..",
  "..",
  "data",
  "cenario-3-nexus.db",
);

function resolveDatabaseFile() {
  const configured = process.env.DATABASE_FILE;
  if (!configured) {
    return DEFAULT_DATABASE_FILE;
  }

  return path.resolve(PROJECT_ROOT, configured);
}

function openDatabase(fileName) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(fileName, (error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(db);
    });
  });
}

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });
}

function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row);
    });
  });
}

function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
}

function close(db) {
  return new Promise((resolve, reject) => {
    db.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

async function initializeDatabase() {
  if (database) {
    return database;
  }

  const fileName = resolveDatabaseFile();
  fs.mkdirSync(path.dirname(fileName), { recursive: true });
  database = await openDatabase(fileName);

  await run(
    database,
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
  );

  await run(
    database,
    `CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`,
  );

  await run(
    database,
    "CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)",
  );
  await run(
    database,
    "CREATE INDEX IF NOT EXISTS idx_tasks_id_user_id ON tasks(id, user_id)",
  );

  return database;
}

async function closeDatabase() {
  if (!database) {
    return;
  }

  await close(database);
  database = undefined;
}

module.exports = {
  DEFAULT_DATABASE_FILE,
  resolveDatabaseFile,
  initializeDatabase,
  closeDatabase,
  run: (sql, params) => initializeDatabase().then((db) => run(db, sql, params)),
  get: (sql, params) => initializeDatabase().then((db) => get(db, sql, params)),
  all: (sql, params) => initializeDatabase().then((db) => all(db, sql, params)),
};
