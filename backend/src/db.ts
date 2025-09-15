import mysql from 'mysql2/promise';


export const pool = mysql.createPool({
host: process.env.DB_HOST || '127.0.0.1',
user: process.env.DB_USER || 'root',
password: process.env.DB_PASS || 'root',
database: process.env.DB_NAME || 'pantry_db',
waitForConnections: true,
connectionLimit: 10
});