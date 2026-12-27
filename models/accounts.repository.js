import pool from '../db/pool.js';

const SELECT_ACCOUNTS = `
  SELECT
    id,
    name,
    balance::float8 AS balance,
    currency,
    created_at AS "createdAt"
  FROM accounts
`;

export async function findAll() {
  const result = await pool.query(
    SELECT_ACCOUNTS + ' ORDER BY name ASC'
  );

  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    SELECT_ACCOUNTS + ' WHERE id::text = $1',
    [id]
  );

  return result.rows[0] ?? null;
}

export async function create(data) {
  const result = await pool.query(
    `INSERT INTO accounts (name, balance, currency)
     VALUES ($1, $2, $3)
     RETURNING
       id,
       name,
       balance::float8 AS balance,
       currency,
       created_at AS "createdAt"`,
    [
      data.name,
      data.balance ?? 0,
      data.currency ?? 'KZT'
    ]
  );

  return result.rows[0];
}

export async function remove(id) {
  const result = await pool.query(
    'DELETE FROM accounts WHERE id::text = $1',
    [id]
  );

  return result.rowCount > 0;
}