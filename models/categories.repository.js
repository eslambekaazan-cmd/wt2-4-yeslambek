import pool from '../db/pool.js';

const SELECT_CATEGORIES = `
  SELECT
    id,
    name,
    type,
    created_at AS "createdAt"
  FROM categories
`;

export async function findAll() {
  const result = await pool.query(
    SELECT_CATEGORIES + ' ORDER BY type, name'
  );

  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    SELECT_CATEGORIES + ' WHERE id::text = $1',
    [id]
  );

  return result.rows[0] ?? null;
}