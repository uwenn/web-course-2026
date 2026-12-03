
import {
    getCategories,
    createCategory,
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
} from './api.js';

import {
    renderCategories,
    renderTransactions,
    renderSummary,
    showMessage,
    setDefaultDate,
    setTodayLabel
} from './ui.js';

let categories = [];
let transactions = [];
let editingTransactionId = null;

const transactionForm = document.getElementById('transaction-form');
const categoryForm = document.getElementById('category-form');
const filterForm = document.getElementById('filter-form');

const amountInput = document.getElementById('amount');
const transactionCategory = document.getElementById('transaction-category');
const transactionDate = document.getElementById('transaction-date');
const commentInput = document.getElementById('comment');

const filterType = document.getElementById('filter-type');
const filterCategory = document.getElementById('filter-category');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');

const transactionFormTitle = document.getElementById('transaction-form-title');
const saveTransactionButton = document.getElementById('save-transaction');
const cancelEditButton = document.getElementById('cancel-edit');
const resetFiltersButton = document.getElementById('reset-filters');

async function loadCategories() {
    try {
        categories = await getCategories();
        renderCategories(categories);
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function loadTransactions(filters = {}) {
    try {
        transactions = await getTransactions(filters);
        renderTransactions(transactions);
        renderSummary(transactions);
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function loadApplication() {
    await loadCategories();
    await loadTransactions();
    setDefaultDate();
    setTodayLabel();
}

function getTransactionData() {
    return {
        amount: Number(amountInput.value),
        category_id: Number(transactionCategory.value),
        date: transactionDate.value,
        comment: commentInput.value.trim()
    };
}

function resetTransactionForm() {
    transactionForm.reset();
    editingTransactionId = null;
    transactionFormTitle.textContent = 'New transaction';
    saveTransactionButton.innerHTML = 'Save transaction <span>↗</span>';
    cancelEditButton.classList.add('hidden');
    setDefaultDate();
}

function getCurrentFilters() {
    return {
        type: filterType.value,
        category_id: filterCategory.value,
        from: filterFrom.value,
        to: filterTo.value
    };
}

transactionForm.addEventListener('submit', async event => {
    event.preventDefault();

    const transaction = getTransactionData();

    if (!transaction.category_id) {
        showMessage('Please select a category', true);
        return;
    }

    try {
        if (editingTransactionId !== null) {
            await updateTransaction(editingTransactionId, transaction);
            showMessage('Transaction updated successfully');
        } else {
            await createTransaction(transaction);
            showMessage('Transaction added successfully');
        }

        resetTransactionForm();
        await loadTransactions(getCurrentFilters());
    } catch (error) {
        showMessage(error.message, true);
    }
});

categoryForm.addEventListener('submit', async event => {
    event.preventDefault();

    const nameInput = document.getElementById('new-category-name');
    const typeInput = document.getElementById('new-category-type');

    const category = {
        name: nameInput.value.trim(),
        type: typeInput.value
    };

    try {
        await createCategory(category);
        categoryForm.reset();
        await loadCategories();
        showMessage('Category added successfully');
    } catch (error) {
        showMessage(error.message, true);
    }
});

filterForm.addEventListener('submit', async event => {
    event.preventDefault();
    await loadTransactions(getCurrentFilters());
});

resetFiltersButton.addEventListener('click', async () => {
    filterForm.reset();
    await loadTransactions();
});

document.getElementById('transactions-list').addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === 'edit') {
        const transaction = transactions.find(item => item.id === id);

        if (!transaction) {
            return;
        }

        editingTransactionId = id;
        transactionFormTitle.textContent = 'Edit transaction';
        saveTransactionButton.innerHTML = 'Save changes <span>↗</span>';
        cancelEditButton.classList.remove('hidden');

        amountInput.value = transaction.amount;
        transactionCategory.value = transaction.category_id;
        transactionDate.value = transaction.date;
        commentInput.value = transaction.comment || '';

        transactionForm.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }

    if (action === 'delete') {
        const confirmed = confirm('Are you sure you want to delete this transaction?');

        if (!confirmed) {
            return;
        }

        try {
            await deleteTransaction(id);
            showMessage('Transaction deleted successfully');
            await loadTransactions(getCurrentFilters());
        } catch (error) {
            showMessage(error.message, true);
        }
    }
});

cancelEditButton.addEventListener('click', () => {
    resetTransactionForm();
    showMessage('Editing cancelled');
});

loadApplication();
