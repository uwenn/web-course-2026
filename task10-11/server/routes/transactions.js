const express = require('express');
const db = require('../db');
const {
  isValidType,
  isPositiveNumber,
  isPositiveInteger,
  isValidDate,
  categoryExists
} = require('../validation');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const conditions = [];
    const params = [];

    if (category_id !== undefined) {
      if (!isPositiveInteger(category_id)) {
        return res.status(400).json({
          error: 'category_id must be a positive integer'
        });
      }

      conditions.push('transactions.category_id = ?');
      params.push(Number(category_id));
    }

    if (type !== undefined) {
      if (!isValidType(type)) {
        return res.status(400).json({
          error: 'type must be income or expense'
        });
      }

      conditions.push('categories.type = ?');
      params.push(type);
    }

    if (from !== undefined) {
      if (!isValidDate(from)) {
        return res.status(400).json({ error: 'from must use YYYY-MM-DD format' });
      }

      conditions.push('transactions.date >= ?');
      params.push(from);
    }

    if (to !== undefined) {
      if (!isValidDate(to)) {
        return res.status(400).json({ error: 'to must use YYYY-MM-DD format' });
      }

      conditions.push('transactions.date <= ?');
      params.push(to);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const transactions = db.prepare(`
      SELECT
        transactions.id,
        transactions.amount,
        transactions.category_id,
        transactions.date,
        transactions.comment,
        categories.name AS category_name,
        categories.type AS type
      FROM transactions
      JOIN categories ON categories.id = transactions.category_id
      ${whereClause}
      ORDER BY transactions.date DESC, transactions.id DESC
    `).all(...params);

    res.json(transactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not retrieve transactions' });
  }
});

router.post('/', (req, res) => {
  try {
    const { amount, category_id, date, comment = '' } = req.body;
    const numericCategoryId = Number(category_id);

    if (!isPositiveNumber(amount)) {
      return res.status(400).json({
        error: 'amount must be a number greater than 0'
      });
    }

    if (!isPositiveInteger(category_id) || !categoryExists(numericCategoryId)) {
      return res.status(400).json({
        error: 'category_id must refer to an existing category'
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        error: 'date must use YYYY-MM-DD format'
      });
    }

    if (typeof comment !== 'string') {
      return res.status(400).json({ error: 'comment must be a string' });
    }

    const result = db.prepare(`
      INSERT INTO transactions (amount, category_id, date, comment)
      VALUES (?, ?, ?, ?)
    `).run(Number(amount), numericCategoryId, date, comment);

    const transaction = db.prepare(`
      SELECT
        transactions.id,
        transactions.amount,
        transactions.category_id,
        transactions.date,
        transactions.comment,
        categories.name AS category_name,
        categories.type AS type
      FROM transactions
      JOIN categories ON categories.id = transactions.category_id
      WHERE transactions.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not create transaction' });
  }
});

module.exports = router;
