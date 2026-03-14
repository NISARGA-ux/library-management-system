import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const data = await request.json();
    const { Return_Date } = data;
    
    const issue = db.prepare('SELECT * FROM Issue_Record WHERE Issue_ID = ?').get(params.id);
    if (!issue) {
      return NextResponse.json({ error: 'Issue record not found' }, { status: 404 });
    }
    if (issue.Return_Date) {
      return NextResponse.json({ error: 'Book already returned' }, { status: 400 });
    }

    // Calculate Fine
    let fine = 0;
    const dueDateObj = new Date(issue.Due_Date);
    const returnDateObj = new Date(Return_Date);
    
    // If returned late
    if (returnDateObj > dueDateObj) {
      const diffTime = Math.abs(returnDateObj - dueDateObj);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      fine = diffDays * 10; // Rs. 10 per day
    }

    try {
      db.exec('BEGIN EXCLUSIVE TRANSACTION');
      
      // Update issue record with return date and fine
      db.prepare(`
        UPDATE Issue_Record 
        SET Return_Date = ?, Fine = ?
        WHERE Issue_ID = ?
      `).run(Return_Date, fine, params.id);
      
      // Increment available copies
      db.prepare(`
        UPDATE Books SET Copies_Available = Copies_Available + 1 WHERE Book_ID = ?
      `).run(issue.Book_ID);
      
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }

    return NextResponse.json({ success: true, Fine: fine });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
