
import { NextResponse } from "next/server";
import db from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const type = searchParams.get("type");
    const categoryId = searchParams.get("categoryId");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const search = searchParams.get("search");

    let query = `
      SELECT
        transactions.*,
        categories.name AS category_name,
        categories.type AS category_type
      FROM transactions
      JOIN categories ON transactions.category_id = categories.id
      WHERE 1 = 1
    `;

    const params = [];

    if (type && ["income", "expense"].includes(type)) {
      query += " AND categories.type = ?";
      params.push(type);
    }

    if (categoryId) {
      query += " AND transactions.category_id = ?";
      params.push(Number(categoryId));
    }

    if (dateFrom) {
      query += " AND transactions.date >= ?";
      params.push(dateFrom);
    }

    if (dateTo) {
      query += " AND transactions.date <= ?";
      params.push(dateTo);
    }

    if (search) {
      query += " AND transactions.comment LIKE ?";
      params.push(`%${search}%`);
    }

    query += " ORDER BY transactions.date DESC, transactions.id DESC";

    const transactions = db.prepare(query).all(...params);

    return NextResponse.json(transactions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const amount = Number(body.amount);
    const categoryId = Number(body.category_id);
    const date = body.date;
    const comment = body.comment?.trim() || "";

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      !date
    ) {
      return NextResponse.json(
        { error: "Valid amount, category and date are required" },
        { status: 400 }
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

    const result = db
      .prepare(`
        INSERT INTO transactions (amount, category_id, date, comment)
        VALUES (?, ?, ?, ?)
      `)
      .run(amount, categoryId, date, comment);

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
      .get(result.lastInsertRowid);

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 }
    );
  }
}
