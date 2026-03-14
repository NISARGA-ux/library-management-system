import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "cse@123",
  database: "libraryDB"
});

export default db;