import pool from '../config/db.js';

const PUBLIC_FIELDS = 'id, username, email, role, created_at';

export async function findByUsername(username) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
  return rows[0];
}

export async function findByUsernameOrEmail(username, email) {
  const [rows] = await pool.execute('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
  return rows[0];
}

// sans le mot de passe
export async function findPublicById(id) {
  const [rows] = await pool.execute(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`, [id]);
  return rows[0];
}

export async function create({ username, email, password }) {
  const [result] = await pool.execute(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, password]);
  return findPublicById(result.insertId);
}

export async function remove(id) {
  await pool.execute('DELETE FROM users WHERE id = ?', [id]);
}
