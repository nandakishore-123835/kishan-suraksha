require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'kisan_suraksha',
  });
  const hash = await bcrypt.hash('admin123', 10);
  await conn.execute(
    'INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = ?, role = ?',
    ['Admin', '9999999999', hash, 'admin', hash, 'admin']
  );
  console.log('Admin user ready: phone 9999999999, password admin123');
  await conn.end();
}
seed().catch((e) => { console.error(e); process.exit(1); });
