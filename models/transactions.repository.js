import pool from '../db/pool.js';

const SELECT_TRANSACTIONS = `
  SELECT
    t.id,
    t.account_id AS "accountId",
    t.category_id AS "categoryId",
    a.name AS account,
    c.name AS category,
    t.amount::float8 AS amount,
    t.amount_kzt::float8 AS "amountKzt",
    t.type,
    t.date::text AS date,
    t.currency,
    t.note,
    t.created_at AS "createdAt",
    t.updated_at AS "updatedAt"
  FROM transactions t
  JOIN accounts a ON a.id = t.account_id
  JOIN categories c ON c.id = t.category_id
`;

export async function findAll() {
  const result = await pool.query(
    SELECT_TRANSACTIONS + ' ORDER BY t.date DESC'
  );

  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    SELECT_TRANSACTIONS + ' WHERE t.id::text = $1',
    [id]
  );

  return result.rows[0] ?? null;
}

export async function create(data) {
  const result = await pool.query(
    `INSERT INTO transactions (
      account_id,
      category_id,
      amount,
      amount_kzt,
      type,
      date,
      currency,
      note
    )
    VALUES (
      (SELECT id FROM accounts WHERE name = 'Cash'),
      (SELECT id FROM categories
       WHERE name = $1 AND type = $2),
      $3, $4, $2, $5, $6, $7
    )
    RETURNING id`,
    [
      data.category,
      data.type,
      data.amount,
      data.amountKzt ?? data.amount,
      data.date,
      data.currency,
      data.note ?? ''
    ]
  );

  return findById(result.rows[0].id);
}

export async function update(id, data) {
  const result = await pool.query(
    `UPDATE transactions
     SET
       category_id = (
         SELECT id FROM categories
         WHERE name = $1 AND type = $2
       ),
       type = $2,
       amount = $3,
       amount_kzt = $4,
       date = $5,
       currency = $6,
       note = $7,
       updated_at = NOW()
     WHERE id::text = $8
     RETURNING id`,
    [
      data.category,
      data.type,
      data.amount,
      data.amountKzt ?? data.amount,
      data.date,
      data.currency,
      data.note ?? '',
      id
    ]
  );

  if (result.rowCount === 0) {
    return null;
  }

  return findById(result.rows[0].id);
}

export async function remove(id) {
  const result = await pool.query(
    'DELETE FROM transactions WHERE id::text = $1',
    [id]
  );

  return result.rowCount > 0;
}