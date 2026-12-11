
"use client";

import CategoryManager from "@/components/CategoryManager";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount);

export default function Home() {
  const [transactions, setTransactions] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (type) params.set("type", type);
      if (categoryId) params.set("categoryId", categoryId);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      if (search.trim()) params.set("search", search.trim());

      const [categoriesResponse, allResponse, filteredResponse] =
        await Promise.all([
          fetch("/api/categories"),
          fetch("/api/transactions"),
          fetch(`/api/transactions?${params.toString()}`),
        ]);

      if (!categoriesResponse.ok || !allResponse.ok || !filteredResponse.ok) {
        throw new Error("Failed to load data");
      }

      const [categoriesData, allData, filteredData] = await Promise.all([
        categoriesResponse.json(),
        allResponse.json(),
        filteredResponse.json(),
      ]);

      setCategories(categoriesData);
      setAllTransactions(allData);
      setTransactions(filteredData);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [type, categoryId, dateFrom, dateTo, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const income = allTransactions
    .filter((item) => item.category_type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = allTransactions
    .filter((item) => item.category_type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = income - expenses;

  async function deleteTransaction(id) {
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function resetFilters() {
    setType("");
    setCategoryId("");
    setDateFrom("");
    setDateTo("");
    setSearch("");
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Overview</h1>
          <p className="subtitle">Track your income and expenses.</p>
        </div>

        <Link href="/add" className="button">
          + Add transaction
        </Link>
      </div>

      <section className="summary-grid">
        <div className="summary-card">
          <p className="summary-label">Total balance</p>
          <p className="summary-value">{formatMoney(balance)}</p>
        </div>

        <div className="summary-card">
          <p className="summary-label">Total income</p>
          <p className="summary-value income-value">
            {formatMoney(income)}
          </p>
        </div>

        <div className="summary-card">
          <p className="summary-label">Total expenses</p>
          <p className="summary-value expense-value">
            {formatMoney(expenses)}
          </p>
        </div>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h2>Transactions</h2>
          <span className="subtitle">{transactions.length} records</span>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="filters">
          <input
            className="input"
            type="text"
            placeholder="Search comments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="select"
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setCategoryId("");
            }}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>

          <select
            className="select"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">All categories</option>
            {categories
              .filter((category) => !type || category.type === type)
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>

          <input
            className="input"
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            aria-label="Date from"
          />

          <input
            className="input"
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            aria-label="Date to"
          />

          <button
            className="button button-secondary"
            type="button"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <h3>No transactions found</h3>
            <p>Try changing your filters or add a new transaction.</p>
          </div>
        ) : (
          <div className="transaction-list">
            {transactions.map((transaction) => {
              const isIncome = transaction.category_type === "income";

              return (
                <div className="transaction-item" key={transaction.id}>
                  <div className="transaction-info">
                    <div className="transaction-icon">
                      {isIncome ? "+" : "−"}
                    </div>

                    <div>
                      <p className="transaction-name">
                        {transaction.category_name}
                      </p>
                      <p className="transaction-meta">
                        {transaction.date}
                        {transaction.comment
                          ? ` · ${transaction.comment}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="transaction-right">
                    <span
                      className={`transaction-amount ${isIncome ? "income-value" : "expense-value"
                        }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatMoney(Number(transaction.amount))}
                    </span>

                    <div className="transaction-actions">
                      <Link
                        className="small-button"
                        href={`/transaction/${transaction.id}`}
                      >
                        View
                      </Link>

                      <button
                        className="small-button"
                        type="button"
                        onClick={() => deleteTransaction(transaction.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <CategoryManager />
    </>
  );
}
