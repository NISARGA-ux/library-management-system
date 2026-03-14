import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid'; // need to handleuuid

export async function GET(request) {
  try {
    const issues = db.prepare(`
      SELECT ir.*, s.Name as StudentName, b.Title as BookTitle 
      FROM Issue_Record ir
      JOIN Students s ON ir.Student_ID = s.Student_ID
      JOIN Books b ON ir.Book_ID = b.Book_ID
      ORDER BY ir.Issue_Date DESC
    `).all();
    
    return NextResponse.json(issues);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { Student_ID, Book_ID, Issue_Date, Due_Date } = data;
    
    // Check if book has available copies
    const book = db.prepare('SELECT Copies_Available FROM Books WHERE Book_ID = ?').get(Book_ID);
    if (!book || book.Copies_Available <= 0) {
      return NextResponse.json({ error: 'No copies available for this book' }, { status: 400 });
    }
    
    // Check if student exists
    const student = db.prepare('SELECT Student_ID FROM Students WHERE Student_ID = ?').get(Student_ID);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Begin transaction
    const issueId = 'ISSUE-' + Date.now();
    
    try {
      db.exec('BEGIN EXCLUSIVE TRANSACTION');
      
      // Create issue record
      db.prepare(`
        INSERT INTO Issue_Record (Issue_ID, Student_ID, Book_ID, Issue_Date, Due_Date, Fine)
        VALUES (?, ?, ?, ?, ?, 0)
      `).run(issueId, Student_ID, Book_ID, Issue_Date, Due_Date);
      
      // Decrement copies available
      db.prepare(`
        UPDATE Books SET Copies_Available = Copies_Available - 1 WHERE Book_ID = ?
      `).run(Book_ID);
      
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    
    return NextResponse.json({ success: true, Issue_ID: issueId }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
