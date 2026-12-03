const express = require('express');
const db = require('../db');
const { isValidType } = require('../validation');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const categories = db.prepare(
      'SELECT id, name, type FROM categories ORDER BY id'
    ).all();

    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not retrieve categories' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, type } = req.body;

    if (typeof name !== 'string' || !name.trim() || !isValidType(type)) {
      return res.status(400).json({
        error: 'name must be a non-empty string and type must be income or expense'
      });
    }

    const result = db.prepare(
      'INSERT INTO categories (name, type) VALUES (?, ?)'
    ).run(name.trim(), type);

    const category = db.prepare(
      'SELECT id, name, type FROM categories WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json(category);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Category name already exists' });
    }

    console.error(error);
    res.status(500).json({ error: 'Could not create category' });
  }
});

module.exports = router;
