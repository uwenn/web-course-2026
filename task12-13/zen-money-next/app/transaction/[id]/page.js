
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function TransactionPage() {
  const params = useParams();
  const id = params.id;
  const router = useRouter();

  const [transaction, setTransaction] = useState(null);
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [transactionResponse, categoriesResponse] =
          await Promise.all([
            fetch(`/api/transactions/${id}`),
            fetch("/api/categories"),
          ]);

        if (!transactionResponse.ok) {
          throw new Error("Transaction not found");
        }

        if (!categoriesResponse.ok) {
          throw new Error("Failed to load categories");
        }

        const transactionData = await transactionResponse.json();
        const categoriesData = await categoriesResponse.json();

        setTransaction(transactionData);
        setCategories(categoriesData);
        setAmount(String(transactionData.amount));
        setCategoryId(String(transactionData.category_id));
        setDate(transactionData.date);
        setComment(transactionData.comment || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  async function handleSave(event) {
    event.preventDefault();
    setError("");

    if (!amount || Number(amount) <= 0 || !categoryId || !date) {
      setError("Please fill in all required fields correctly.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`/api/transactions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Number(amount),
          category_id: Number(categoryId),
          date,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update transaction");
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <div className="loading">Loading transaction...</div>;
  }

  if (!transaction) {
    return (
      <div className="form-card">
        <p className="error-message">
          {error || "Transaction not found"}
        </p>
        <Link href="/" className="button button-secondary">
          Back to overview
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Transaction details</h1>
          <p className="subtitle">View and edit your transaction.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSave}>
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label htmlFor="amount">Amount (€)</label>
          <input
            id="amount"
            className="input"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            className="select"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
          >
            {categories
              .filter(
                (category) =>
                  category.type === transaction.category_type
              )
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            className="input"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            className="textarea"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>

        <div className="form-actions">
          <Link href="/" className="button button-secondary">
            Back
          </Link>

          <button className="button" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>

        <button
          className="button button-danger"
          type="button"
          style={{ width: "100%", marginTop: 12 }}
          onClick={handleDelete}
        >
          Delete transaction
        </button>
      </form>
    </>
  );
}
