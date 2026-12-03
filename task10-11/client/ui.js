const transactionsList = document.getElementById('transactions-list');
const categoryList = document.getElementById('category-list');

const balanceValue = document.getElementById('balance-value');
const incomeValue = document.getElementById('income-value');
const expenseValue = document.getElementById('expense-value');
const transactionCount = document.getElementById('transaction-count');

const transactionCategory = document.getElementById('transaction-category');
const filterCategory = document.getElementById('filter-category');
const categoryCount = document.getElementById('category-count');

const statusMessage = document.getElementById('status-message');

export function formatMoney(value) {
    return `${Number(value).toFixed(2)}`;
}

export function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle('error', isError);
}

export function renderCategories(categories) {
    categoryList.innerHTML = '';
    transactionCategory.innerHTML = '<option value="">Select category</option>';
    filterCategory.innerHTML = '<option value="">All categories</option>';

    categoryCount.textContent = `${categories.length} categories`;

    if (categories.length === 0) {
        categoryList.innerHTML = '<p class="muted">No categories yet</p>';
        return;
    }

    categories.forEach(category => {
        const item = document.createElement('div');
        item.className = 'category-item';

        const name = document.createElement('span');
        name.className = 'category-name';
        name.textContent = category.name;

        const type = document.createElement('span');
        type.className = 'category-type';
        type.textContent = category.type;

        item.append(name, type);
        categoryList.append(item);

        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        transactionCategory.append(option);

        const filterOption = document.createElement('option');
        filterOption.value = category.id;
        filterOption.textContent = category.name;
        filterCategory.append(filterOption);
    });
}

export function renderTransactions(transactions) {
    transactionsList.innerHTML = '';

    if (transactions.length === 0) {
        transactionsList.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No transactions found
                </td>
            </tr>
        `;
        return;
    }

    transactions.forEach(transaction => {
        const row = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.textContent = transaction.date;

        const categoryCell = document.createElement('td');
        categoryCell.textContent = transaction.category_name || 'Unknown';

        const commentCell = document.createElement('td');
        commentCell.textContent = transaction.comment || '—';

        const typeCell = document.createElement('td');
        typeCell.textContent = transaction.type;
        typeCell.className = transaction.type === 'income'
            ? 'income-text'
            : 'expense-text';

        const amountCell = document.createElement('td');
        const sign = transaction.type === 'income' ? '+' : '-';
        amountCell.textContent = `${sign}${formatMoney(transaction.amount)}`;
        amountCell.className = typeCell.className;

        const actionsCell = document.createElement('td');
        const actions = document.createElement('div');
        actions.className = 'action-buttons';

        const editButton = document.createElement('button');
        editButton.className = 'action-button';
        editButton.textContent = 'Edit';
        editButton.dataset.action = 'edit';
        editButton.dataset.id = transaction.id;

        const deleteButton = document.createElement('button');
        deleteButton.className = 'action-button delete-button';
        deleteButton.textContent = 'Delete';
        deleteButton.dataset.action = 'delete';
        deleteButton.dataset.id = transaction.id;

        actions.append(editButton, deleteButton);
        actionsCell.append(actions);

        row.append(
            dateCell,
            categoryCell,
            commentCell,
            typeCell,
            amountCell,
            actionsCell
        );

        transactionsList.append(row);
    });
}

export function renderSummary(transactions) {
    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {
        if (transaction.type === 'income') {
            income += Number(transaction.amount);
        } else {
            expenses += Number(transaction.amount);
        }
    });

    balanceValue.textContent = formatMoney(income - expenses);
    incomeValue.textContent = formatMoney(income);
    expenseValue.textContent = formatMoney(expenses);
    transactionCount.textContent = transactions.length;
}

export function setDefaultDate() {
    const dateInput = document.getElementById('transaction-date');
    dateInput.value = new Date().toISOString().split('T')[0];
}

export function setTodayLabel() {
    const todayLabel = document.getElementById('today-label');

    todayLabel.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}