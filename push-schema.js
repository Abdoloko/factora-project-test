const fs = require('fs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  try {
    // Read the UTF-16LE generated file
    let sql = fs.readFileSync('schema.sql', 'utf16le');
    // Strip BOM if present
    if (sql.charCodeAt(0) === 0xFEFF) {
      sql = sql.slice(1);
    }
    
    console.log('SQL read successfully. Connecting to DB...');
    
    await pool.query(sql);
    console.log('✅ Database schema pushed successfully via pg client!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error executing schema:', err);
    process.exit(1);
  }
}

main();
