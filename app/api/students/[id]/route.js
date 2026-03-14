import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const student = db.prepare('SELECT * FROM Students WHERE Student_ID = ?').get(params.id);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    return NextResponse.json(student);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const data = await request.json();
    const { Name, Email, Phone, Department, Year } = data;
    
    const stmt = db.prepare(`
      UPDATE Students 
      SET Name = ?, Email = ?, Phone = ?, Department = ?, Year = ?
      WHERE Student_ID = ?
    `);
    
    const info = stmt.run(Name, Email, Phone, Department, Year, params.id);
    
    if (info.changes === 0) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, id: params.id });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const stmt = db.prepare('DELETE FROM Students WHERE Student_ID = ?');
    const info = stmt.run(params.id);
    
    if (info.changes === 0) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    // Check if there are active issue records preventing deletion
    if (error.message.includes('FOREIGN KEY constraint failed')) {
       return NextResponse.json({ error: 'Cannot delete student with active issue records' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
