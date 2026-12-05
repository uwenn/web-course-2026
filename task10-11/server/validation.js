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
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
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
