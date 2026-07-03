const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'root123',
  multipleStatements: true, // Crucial for running multi-query schema scripts
  dateStrings: true
};

let pool;

const initializeDatabase = async () => {
  try {
    // 1. Establish connection to MySQL without specifying database first
    const connection = await mysql.createConnection(dbConfig);
    console.log('MySQL server connection established.');

    // 2. Create database if not exists
    const dbName = process.env.DB_NAME || 'iocl_logbook';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database "${dbName}" ensured.`);
    await connection.end();

    // 3. Reconnect with database selected to load schema
    const poolConfig = {
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    };
    
    pool = mysql.createPool(poolConfig);
    const poolConn = await pool.getConnection();

    // 4. Check if tables exist by querying information_schema
    const [tables] = await poolConn.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = ?`,
      [dbName]
    );

    // If tables are not populated, run schema.sql
    if (tables.length === 0) {
      console.log('Database empty. Applying schema.sql...');
      // Read schema.sql from database directory
      const schemaPath = path.join(__dirname, '..', '..', '..', 'database', 'schema.sql');
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        await poolConn.query(schemaSql);
        console.log('schema.sql applied successfully.');
      } else {
        console.warn(`schema.sql not found at path: ${schemaPath}`);
      }
    }

    // 5. Seed Initial Admin User if not exists
    const [userRows] = await poolConn.query('SELECT COUNT(*) as count FROM users');
    if (userRows[0].count === 0) {
      console.log('Seeding default administrator user...');
      const passwordHash = await bcrypt.hash('admin123', 10);
      
      // Get Admin role ID
      const [roleRows] = await poolConn.query("SELECT id FROM roles WHERE name = 'Admin'");
      const adminRoleId = roleRows[0] ? roleRows[0].id : 1;

      await poolConn.query(
        `INSERT INTO users (username, email, password_hash, role_id, status) 
         VALUES (?, ?, ?, ?, ?)`,
        ['admin', 'admin@iocl.co.in', passwordHash, adminRoleId, 'Active']
      );
      console.log('Initial admin user seeded. Username: admin, Password: admin123');
    }

    poolConn.release();
    console.log('Database initialization complete.');
  } catch (error) {
    console.error('Error during database initialization:', error.message);
  }
};

// Start initialization immediately
initializeDatabase();

// Export pool getter function or proxy pool object
const getPool = () => {
  if (!pool) {
    // Return a temporary pool connection configuration if not loaded yet
    pool = mysql.createPool({
      ...dbConfig,
      database: process.env.DB_NAME || 'iocl_logbook',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
};

module.exports = {
  query: async (sql, params) => getPool().query(sql, params),
  execute: async (sql, params) => getPool().execute(sql, params),
  getConnection: async () => getPool().getConnection()
};
