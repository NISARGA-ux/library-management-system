import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('q');

    let students = [];
    if (search) {
      students = db.prepare('SELECT * FROM Students WHERE Name LIKE ? OR Student_ID LIKE ? OR Department LIKE ?').all(`%${search}%`, `%${search}%`, `%${search}%`);
    } else {
      students = db.prepare('SELECT * FROM Students').all();
    }
    
    return NextResponse.json(students);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { Student_ID, Name, Email, Phone, Department, Year } = data;
    
    const stmt = db.prepare(`
      INSERT INTO Students (Student_ID, Name, Email, Phone, Department, Year)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(Student_ID, Name, Email, Phone, Department, Year);
    
    return NextResponse.json({ success: true, Student_ID }, { status: 201 });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return NextResponse.json({ error: 'Student ID already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
