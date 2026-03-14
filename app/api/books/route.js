import { NextResponse } from 'next/server';
import db from '@/lib/mysql';

// GET books
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q');

    let rows;

    if (search) {
      const query = `
        SELECT * FROM Books
        WHERE Title LIKE ? 
        OR Author LIKE ? 
        OR Book_ID LIKE ? 
        OR Category LIKE ?
      `;

      const [result] = await db.query(query, [
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
      ]);

      rows = result;
    } else {
      const [result] = await db.query("SELECT * FROM Books");
      rows = result;
    }

    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ADD new book
export async function POST(request) {
  try {
    const data = await request.json();
    const { Book_ID, Title, Author, Publisher, Category, Copies_Available } = data;

    const query = `
      INSERT INTO Books
      (Book_ID, Title, Author, Publisher, Category, Copies_Available)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    await db.query(query, [
      Book_ID,
      Title,
      Author,
      Publisher,
      Category,
      parseInt(Copies_Available) || 0
    ]);

    return NextResponse.json({ success: true, Book_ID }, { status: 201 });

  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "Book ID already exists" }, { status: 400 });
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}