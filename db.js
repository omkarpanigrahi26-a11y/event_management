// db.js — handles MySQL connection

const mysql = require('mysql2');

// Create a connection pool (more stable than single connection)
const pool = mysql.createPool({
  host: 'localhost',         // MySQL server (keep as localhost)
  user: 'root',              // your MySQL username
  password: 'Omkar@1126', // replace with your MySQL password
  database: 'EventRegistrationSystem', // your database name
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Export promise-based pool
const promisePool = pool.promise();

module.exports = promisePool;
