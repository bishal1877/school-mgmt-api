const mysql = require("mysql2/promise");

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Add SSL only if explicitly required
if (process.env.DB_SSL === "true") {
  dbConfig.ssl = { rejectUnauthorized: false };
}

const pool = mysql.createPool(dbConfig);

// Initialize database and create table if not exists
const initializeDatabase = async () => {
  const connection = await pool.getConnection();
  try {
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS schools (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(255)   NOT NULL,
        address     VARCHAR(500)   NOT NULL,
        latitude    FLOAT(10, 6)   NOT NULL,
        longitude   FLOAT(10, 6)   NOT NULL,
        created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Database initialized — schools table ready");
  } finally {
    connection.release();
  }
};

module.exports = { pool, initializeDatabase };
