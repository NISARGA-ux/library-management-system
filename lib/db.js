import { DatabaseSync } from 'node:sqlite';
import path from 'path';

// Define the absolute path for the database file
const dbPath = path.join(process.cwd(), 'library.db');

// Connect to the database using Node's built-in sqlite module
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL');

export default db;
