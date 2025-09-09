const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
});

connection.connect((err) => {
  if (err) {
    console.error('❌ MySQL connection error:', err);
    return;
  }
  console.log('✅ Connected to MySQL database');

  // 🔎 Log the active database so we know we're writing to the right one
  connection.query('SELECT DATABASE() AS db', (e, r) => {
    if (e) return console.error('DB check error:', e);
    console.log('🗄 Using DB:', r[0].db);
  });
});

module.exports = connection; // <-- make sure this is spelled exactly like this








