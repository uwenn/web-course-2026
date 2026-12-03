const API_URL = 'http://localhost:3001';

async function request(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
    }

    return data;
}

// Categories

export async function getCategories() {
    return request('/categories');
}

export async function createCategory(category) {
    return request('/categories', {
        method: 'POST',
        body: JSON.stringify(category)
    });
}

// Transactions

export async function getTransactions(filters = {}) {
    const params = new URLSearchParams();

    if (filters.category_id) {
        params.append('category_id', filters.category_id);
    }

    if (filters.type) {
        params.append('type', filters.type);
    }

    if (filters.from) {
        params.append('from', filters.from);
    }

    if (filters.to) {
        params.append('to', filters.to);
    }

    const query = params.toString();

    return request(`/transactions${query ? `?${query}` : ''}`);
}

export async function createTransaction(transaction) {
    return request('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction)
    });
}

export async function updateTransaction(id, transaction) {
    return request(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(transaction)
    });
}

export async function deleteTransaction(id) {
    return request(`/transactions/${id}`, {
        method: 'DELETE'
    });
}