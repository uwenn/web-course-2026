const express = require('express');
const db = require('../db');
const {
  isPositiveNumber,
  isPositiveInteger,
  isValidDate,
  categoryExists
} = require('../validation');

const router = express.Router();

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!isPositiveInteger(id)) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }

    const existing = db.prepare(
      'SELECT id FROM transactions WHERE id = ?'
    ).get(Number(id));

    if (!existing) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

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

    db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?, date = ?, comment = ?
      WHERE id = ?
    `).run(Number(amount), numericCategoryId, date, comment, Number(id));

    const updated = db.prepare(`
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
    `).get(Number(id));

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not update transaction' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!isPositiveInteger(id)) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }

    const result = db.prepare(
      'DELETE FROM transactions WHERE id = ?'
    ).run(Number(id));

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not delete transaction' });
  }
});

module.exports = router;
