
import { NextResponse } from "next/server";
import db from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const transaction = db
      .prepare(`
        SELECT
          transactions.*,
          categories.name AS category_name,
          categories.type AS category_type
        FROM transactions
        JOIN categories ON transactions.category_id = categories.id
        WHERE transactions.id = ?
      `)
      .get(Number(id));

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch transaction" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const transactionId = Number(id);
    const body = await request.json();

    const amount = Number(body.amount);
    const categoryId = Number(body.category_id);
    const date = body.date;
    const comment = body.comment?.trim() || "";

    if (
      !Number.isInteger(transactionId) ||
      transactionId <= 0 ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      !date
    ) {
      return NextResponse.json(
        { error: "Valid transaction data is required" },
        { status: 400 }
      );
    }

    const existing = db
      .prepare("SELECT id FROM transactions WHERE id = ?")
      .get(transactionId);

    if (!existing) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    const category = db
      .prepare("SELECT id FROM categories WHERE id = ?")
      .get(categoryId);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?, date = ?, comment = ?
      WHERE id = ?
    `).run(amount, categoryId, date, comment, transactionId);

    const updatedTransaction = db
      .prepare(`
        SELECT
          transactions.*,
          categories.name AS category_name,
          categories.type AS category_type
        FROM transactions
        JOIN categories ON transactions.category_id = categories.id
        WHERE transactions.id = ?
      `)
      .get(transactionId);

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const transactionId = Number(id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return NextResponse.json(
        { error: "Invalid transaction ID" },
        { status: 400 }
      );
    }

    const result = db
      .prepare("DELETE FROM transactions WHERE id = ?")
      .run(transactionId);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete transaction" },
      { status: 500 }
    );
  }
}
