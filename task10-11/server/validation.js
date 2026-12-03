const db = require('./db');

function isValidType(type) {
  return type === 'income' || type === 'expense';
}

function isPositiveNumber(value) {
  return value !== '' && value !== null &&
    value !== undefined && Number.isFinite(Number(value)) &&
    Number(value) > 0;
}

function isPositiveInteger(value) {
  return /^\d+$/.test(String(value)) && Number.isInteger(Number(value)) &&
    Number(value) > 0;
}

function isValidDate(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function categoryExists(id) {
  return Boolean(
    db.prepare('SELECT id FROM categories WHERE id = ?').get(id)
  );
}

module.exports = {
  isValidType,
  isPositiveNumber,
  isPositiveInteger,
  isValidDate,
  categoryExists
};
