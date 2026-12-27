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

export async function findAll(query = {}) {
  const conditions = [];
  const values = [];

  if (query.accountId) {
    values.push(query.accountId);
    conditions.push(`t.account_id::text = $${values.length}`);
  }

  if (query.q) {
    values.push(`%${query.q}%`);

    conditions.push(`(
      t.note ILIKE $${values.length}
      OR c.name ILIKE $${values.length}
      OR t.currency ILIKE $${values.length}
      OR t.type ILIKE $${values.length}
    )`);
  }

  if (query.type) {
    values.push(query.type);
    conditions.push(`t.type = $${values.length}`);
  }

  if (query.category) {
    values.push(query.category);
    conditions.push(`c.name = $${values.length}`);
  }

  const sortFields = {
    date: 't.date',
    amount: 't.amount',
    createdAt: 't.created_at'
  };

  const sort = Object.hasOwn(sortFields, query.sort)
    ? sortFields[query.sort]
    : 't.date';

  const order = query.order === 'asc' ? 'ASC' : 'DESC';

  let sql = SELECT_TRANSACTIONS;

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }

  sql += ` ORDER BY ${sort} ${order}, t.id ASC`;

  if (query.limit !== undefined) {
    const limit = Number(query.limit);
    const page = Number(query.page || 1);
    const offset = (page - 1) * limit;

    values.push(limit);
    sql += ` LIMIT $${values.length}`;

    values.push(offset);
    sql += ` OFFSET $${values.length}`;
  }

  const result = await pool.query(sql, values);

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
      COALESCE(
        $8::uuid,
        (SELECT id FROM accounts WHERE name = 'Cash')
      ),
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
      data.note ?? '',
      data.accountId ?? null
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