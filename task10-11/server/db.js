const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.sqlite'));

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL CHECK (amount > 0),
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

const categoryCount = db.prepare(
  'SELECT COUNT(*) AS count FROM categories'
).get().count;

if (categoryCount === 0) {
  const insertCategory = db.prepare(
    'INSERT INTO categories (name, type) VALUES (?, ?)'
  );

  const addInitialCategories = db.transaction(() => {
    insertCategory.run('Food', 'expense');
    insertCategory.run('Salary', 'income');
    insertCategory.run('Entertainment', 'expense');
  });

  addInitialCategories();
}

module.exports = db;
