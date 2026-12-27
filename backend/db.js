/* ============================================================
   DATABASE CONNECTION (MySQL)
   Reads the connection details from your .env file and keeps a small
   "pool" of connections that the whole app shares.
   ============================================================ */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE || 'portfolio',

  // Online MySQL hosts (TiDB, Raff, Railway...) require an encrypted connection.
  // Set MYSQL_SSL=true in .env for them. Leave it out for MySQL on your own PC.
  ssl: process.env.MYSQL_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,

  waitForConnections: true,
  connectionLimit: 5,
  charset: 'utf8mb4',   // lets messages contain emojis and Indian-language text
  timezone: 'Z',        // dates are stored and read as UTC
});

// Make every connection use UTC, so dates are the same whatever the server's time zone is.
pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));

// Creates the "messages" table the first time the server starts.
async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name       VARCHAR(80)  NOT NULL,
      email      VARCHAR(120) NOT NULL,
      message    TEXT         NOT NULL,
      ip         VARCHAR(45)  NOT NULL DEFAULT '',
      is_read    TINYINT(1)   NOT NULL DEFAULT 0,
      created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_created_at (created_at)
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `);
}

module.exports = { pool, init };
