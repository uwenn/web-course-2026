const express = require('express');
const categoriesRouter = require('./categories');
const transactionsRouter = require('./transactions');
const transactionByIdRouter = require('./transactionById');

const router = express.Router();

router.use('/categories', categoriesRouter);
router.use('/transactions', transactionsRouter);
router.use('/transactions', transactionByIdRouter);

module.exports = router;
