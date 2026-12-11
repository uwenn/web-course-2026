
import { NextResponse } from "next/server";
import db from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const categories = db
    .prepare("SELECT * FROM categories ORDER BY name ASC")
    .all();

  return NextResponse.json(categories);
}

export async function POST(request) {
  try {
    const { name, type } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    if (!["income", "expense"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid category type" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();

    const existing = db
      .prepare("SELECT id FROM categories WHERE LOWER(name) = LOWER(?)")
      .get(trimmedName);

    if (existing) {
      return NextResponse.json(
        { error: "Category already exists" },
        { status: 409 }
      );
    }

    const result = db
      .prepare("INSERT INTO categories (name, type) VALUES (?, ?)")
      .run(trimmedName, type);

    const category = db
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(result.lastInsertRowid);

    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const id = Number(new URL(request.url).searchParams.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Valid category ID is required" },
      { status: 400 }
    );
  }

  const category = db
    .prepare("SELECT id FROM categories WHERE id = ?")
    .get(id);

  if (!category) {
    return NextResponse.json(
      { error: "Category not found" },
      { status: 404 }
    );
  }

  const used = db
    .prepare("SELECT COUNT(*) AS count FROM transactions WHERE category_id = ?")
    .get(id);

  if (used.count > 0) {
    return NextResponse.json(
      { error: "This category is used by transactions and cannot be deleted." },
      { status: 409 }
    );
  }

  db.prepare("DELETE FROM categories WHERE id = ?").run(id);

  return NextResponse.json({
    message: "Category deleted successfully",
  });
}
