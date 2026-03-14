import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request) {
  try {
    const totalStudents = db.prepare('SELECT COUNT(*) as count FROM Students').get().count;
    const totalBooks = db.prepare('SELECT SUM(Copies_Available) as count FROM Books').get().count || 0;
    
    const issuedBooksQuery = db.prepare('SELECT COUNT(*) as count FROM Issue_Record WHERE Return_Date IS NULL');
    const totalIssuedBooks = issuedBooksQuery.get().count;
    
    // Calculate Overdue Books
    // Need current date for overdue calculation (SQLite DATE('now') might be UTC, so doing it in JS or querying)
    const today = new Date().toISOString().split('T')[0];
    const overdueBooks = db.prepare('SELECT COUNT(*) as count FROM Issue_Record WHERE Return_Date IS NULL AND Due_Date < ?').get(today).count;

    const totalFinesResult = db.prepare('SELECT SUM(Fine) as total FROM Issue_Record').get();
    const totalFines = totalFinesResult.total || 0;

    return NextResponse.json({
      totalStudents,
      totalBooks,
      totalIssuedBooks,
      overdueBooks,
      totalFines,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
