import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request) {
  try {
    const overdueBooks = db.prepare(`
      SELECT ir.*, s.Name as StudentName, b.Title as BookTitle 
      FROM Issue_Record ir
      JOIN Students s ON ir.Student_ID = s.Student_ID
      JOIN Books b ON ir.Book_ID = b.Book_ID
      WHERE ir.Return_Date IS NULL AND ir.Due_Date < date('now')
      ORDER BY ir.Due_Date ASC
    `).all();
    
    return NextResponse.json(overdueBooks);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
