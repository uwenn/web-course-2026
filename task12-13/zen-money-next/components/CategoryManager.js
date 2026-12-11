
"use client";

import { useEffect, useState } from "react";

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadCategories() {
    const response = await fetch("/api/categories");

    if (!response.ok) {
      throw new Error("Failed to load categories");
    }

    setCategories(await response.json());
  }

  useEffect(() => {
    loadCategories().catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, type }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create category");
      }

      setName("");
      setMessage("Category created successfully.");
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this category?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete category");
      }

      setMessage("Category deleted successfully.");
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="section-card" style={{ marginTop: 24 }}>
      <div className="section-heading">
        <h2>Categories</h2>
      </div>

      {error && <div className="error-message">{error}</div>}
      {message && <p className="income-value">{message}</p>}

      <form onSubmit={handleSubmit}>
        <div className="filters">
          <input
            className="input"
            placeholder="Category name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <select
            className="select"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <button className="button" type="submit">
            Add category
          </button>
        </div>
      </form>

      <div className="transaction-list">
        {categories.map((category) => (
          <div className="transaction-item" key={category.id}>
            <div className="transaction-info">
              <span className="transaction-name">{category.name}</span>
              <span className="transaction-meta">{category.type}</span>
            </div>

            <button
              className="button button-danger small-button"
              type="button"
              onClick={() => handleDelete(category.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
