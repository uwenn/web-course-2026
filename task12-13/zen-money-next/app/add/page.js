"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AddTransaction() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [type, setType] = useState("expense");
    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState(
        new Date().toLocaleDateString("en-CA")
    );
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadCategories() {
            try {
                const response = await fetch("/api/categories");

                if (!response.ok) {
                    throw new Error("Failed to load categories");
                }

                const data = await response.json();
                setCategories(data);

                const firstCategory = data.find(
                    (category) => category.type === "expense"
                );

                if (firstCategory) {
                    setCategoryId(String(firstCategory.id));
                }
            } catch (err) {
                setError(err.message);
            }
        }

        loadCategories();
    }, []);

    const availableCategories = categories.filter(
        (category) => category.type === type
    );

    function changeType(newType) {
        setType(newType);

        const firstCategory = categories.find(
            (category) => category.type === newType
        );

        setCategoryId(firstCategory ? String(firstCategory.id) : "");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!amount || Number(amount) <= 0 || !categoryId || !date) {
            setError("Please fill in all required fields correctly.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/transactions", {
                method: "POST",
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
                throw new Error(data.error || "Failed to create transaction");
            }

            router.push("/");
            router.refresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="page-heading">
                <div>
                    <h1>Add transaction</h1>
                    <p className="subtitle">Record your income or expenses.</p>
                </div>
            </div>

            <form className="form-card" onSubmit={handleSubmit}>
                {error && <div className="error-message">{error}</div>}

                <div className="form-group">
                    <label>Transaction type</label>
                    <div className="filters">
                        <button
                            type="button"
                            className={`button ${type === "expense" ? "" : "button-secondary"
                                }`}
                            onClick={() => changeType("expense")}
                        >
                            Expense
                        </button>

                        <button
                            type="button"
                            className={`button ${type === "income" ? "" : "button-secondary"
                                }`}
                            onClick={() => changeType("income")}
                        >
                            Income
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="amount">Amount (€)</label>
                    <input
                        id="amount"
                        className="input"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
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
                        <option value="">Select category</option>
                        {availableCategories.map((category) => (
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
                        placeholder="Add a note (optional)"
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                    />
                </div>

                <div className="form-actions">
                    <Link href="/" className="button button-secondary">
                        Cancel
                    </Link>

                    <button className="button" type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save transaction"}
                    </button>
                </div>
            </form>
        </>
    );
}
