
import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "database.sqlite");

const globalForDb = globalThis;

const db =
  globalForDb.sqlite ||
  new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_category
  ON transactions(category_id);

  CREATE INDEX IF NOT EXISTS idx_transactions_date
  ON transactions(date);
`);

const categoriesCount = db
  .prepare("SELECT COUNT(*) AS count FROM categories")
  .get();

if (categoriesCount.count === 0) {
  const insertCategory = db.prepare(`
    INSERT INTO categories (name, type)
    VALUES (?, ?)
  `);

  insertCategory.run("Salary", "income");
  insertCategory.run("Freelance", "income");
  insertCategory.run("Food", "expense");
  insertCategory.run("Transport", "expense");
  insertCategory.run("Shopping", "expense");
}

globalForDb.sqlite = db;

export default db;
