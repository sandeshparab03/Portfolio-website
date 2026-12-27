/* ============================================================
   MESSAGES  (all the SQL for the "messages" table lives here)
   The "?" marks are filled in safely by the mysql2 library, so nothing a
   visitor types can ever change the SQL command (no SQL injection).
   ============================================================ */
const { pool } = require('../db');

// Turn a database row into the object the API sends to the admin page.
function toApi(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    read: Boolean(row.is_read),
    createdAt: row.created_at,
  };
}

module.exports = {
  // Save a new message from the contact form.
  async create({ name, email, message, ip }) {
    const [result] = await pool.execute(
      'INSERT INTO messages (name, email, message, ip) VALUES (?, ?, ?, ?)',
      [name, email, message, ip || '']
    );
    return result.insertId;
  },

  // Newest first.
  async list(limit = 500) {
    const max = Math.min(Math.max(parseInt(limit, 10) || 500, 1), 1000);
    const [rows] = await pool.query(
      `SELECT id, name, email, message, is_read, created_at
         FROM messages ORDER BY created_at DESC, id DESC LIMIT ${max}`
    );
    return rows.map(toApi);
  },

  // Mark one message read/unread. Returns the message, or null if it doesn't exist.
  async setRead(id, read) {
    await pool.execute('UPDATE messages SET is_read = ? WHERE id = ?', [read ? 1 : 0, id]);
    const [rows] = await pool.execute(
      'SELECT id, name, email, message, is_read, created_at FROM messages WHERE id = ?',
      [id]
    );
    return rows.length ? toApi(rows[0]) : null;
  },

  // Delete one message. Returns true if something was deleted.
  async remove(id) {
    const [result] = await pool.execute('DELETE FROM messages WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  // Used by /api/health to check the database is reachable.
  async ping() {
    await pool.query('SELECT 1');
    return true;
  },
};
