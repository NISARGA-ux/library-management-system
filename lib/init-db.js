const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'library.db');
const db = new DatabaseSync(dbPath);

console.log('Initializing database schema with node:sqlite...');

// Create Students table
db.prepare(`
  CREATE TABLE IF NOT EXISTS Students (
    Student_ID TEXT PRIMARY KEY,
    Name TEXT NOT NULL,
    Email TEXT NOT NULL,
    Phone TEXT NOT NULL,
    Department TEXT NOT NULL,
    Year TEXT NOT NULL
  )
`).run();

// Create Books table
db.prepare(`
  CREATE TABLE IF NOT EXISTS Books (
    Book_ID TEXT PRIMARY KEY,
    Title TEXT NOT NULL,
    Author TEXT NOT NULL,
    Publisher TEXT NOT NULL,
    Category TEXT NOT NULL,
    Copies_Available INTEGER NOT NULL DEFAULT 0
  )
`).run();

// Create Issue_Record table
db.prepare(`
  CREATE TABLE IF NOT EXISTS Issue_Record (
    Issue_ID TEXT PRIMARY KEY,
    Student_ID TEXT NOT NULL,
    Book_ID TEXT NOT NULL,
    Issue_Date TEXT NOT NULL,
    Due_Date TEXT NOT NULL,
    Return_Date TEXT,
    Fine INTEGER DEFAULT 0,
    FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
    FOREIGN KEY (Book_ID) REFERENCES Books(Book_ID)
  )
`).run();

console.log('Database initialized successfully with Students, Books, and Issue_Record tables.');
db.close();
