import pool from '../db/pool.js';
import { HttpError } from '../lib/http-error.js';
import {
  convertToAccountCurrency
} from '../services/exchange-rate.service.js';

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

export async function findAll(query = {}, withMeta = false) {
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

  const where = conditions.length > 0
    ? ` WHERE ${conditions.join(' AND ')}`
    : '';

  let total = 0;

  if (withMeta) {
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM transactions t
       JOIN accounts a ON a.id = t.account_id
       JOIN categories c ON c.id = t.category_id
       ${where}`,
      values
    );

    total = countResult.rows[0].total;
  }

  let sql = SELECT_TRANSACTIONS + where;

  sql += ` ORDER BY ${sort} ${order}, t.id ASC`;

  const page = Number(query.page || 1);
  const limit = Number(query.limit ?? 10);

  if (query.limit !== undefined || withMeta) {
    const offset = (page - 1) * limit;

    values.push(limit);
    sql += ` LIMIT $${values.length}`;

    values.push(offset);
    sql += ` OFFSET $${values.length}`;
  }

  const result = await pool.query(sql, values);

  if (!withMeta) {
    return result.rows;
  }

  return {
    data: result.rows,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findById(id, client = pool) {
  const result = await client.query(
    SELECT_TRANSACTIONS + ' WHERE t.id::text = $1',
    [id]
  );

  return result.rows[0] ?? null;
}


// Execute an atomic database operation
async function withTransaction(operation) {
  const client = await pool.connect();
  let releaseError;

  try {
    await client.query('BEGIN');

    const result = await operation(client);

    await client.query('COMMIT');

    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      releaseError = rollbackError;
      console.error('Rollback failed:', rollbackError);
    }

    throw error;
  } finally {
    client.release(releaseError);
  }
}


// Calculate amount in the account's currency
async function getAccountAmount(data, accountCurrency) {
  if (accountCurrency === data.currency) {
    return data.amount;
  }

  if (accountCurrency === 'KZT') {
    return data.amountKzt ?? data.amount;
  }

  return convertToAccountCurrency(
    data.amount,
    data.currency,
    accountCurrency
  );
}


// Create transaction and update account balance
export async function create(data) {
  return withTransaction(async (client) => {
    const accountResult = await client.query(
      `SELECT id, currency
       FROM accounts
       WHERE id = COALESCE(
         $1::uuid,
         (SELECT id FROM accounts WHERE name = 'Cash')
       )
       FOR UPDATE`,
      [data.accountId ?? null]
    );

    const account = accountResult.rows[0];

    if (!account) {
      throw new HttpError(400, 'Account does not exist');
    }

    const amountAccount = await getAccountAmount(
      data,
      account.currency
    );

    const result = await client.query(
      `INSERT INTO transactions (
        account_id,
        category_id,
        amount,
        amount_kzt,
        amount_account,
        type,
        date,
        currency,
        note
      )
      VALUES (
        $1,
        (SELECT id FROM categories
         WHERE name = $2 AND type = $3),
        $4, $5, $6, $3, $7, $8, $9
      )
      RETURNING id`,
      [
        account.id,
        data.category,
        data.type,
        data.amount,
        data.amountKzt ?? data.amount,
        amountAccount,
        data.date,
        data.currency,
        data.note ?? ''
      ]
    );

    await client.query(
      `UPDATE accounts
       SET balance = balance +
         CASE WHEN $1 = 'income'
           THEN $2::numeric
           ELSE -$2::numeric
         END
       WHERE id = $3`,
      [data.type, amountAccount, account.id]
    );

    return findById(result.rows[0].id, client);
  });
}


// Update transaction and adjust account balance
export async function update(id, data) {
  return withTransaction(async (client) => {
    const oldResult = await client.query(
      `SELECT
         t.account_id,
         t.amount_account,
         t.type,
         a.currency AS account_currency
       FROM transactions t
       JOIN accounts a ON a.id = t.account_id
       WHERE t.id::text = $1
       FOR UPDATE OF t, a`,
      [id]
    );

    const old = oldResult.rows[0];

    if (!old) {
      return null;
    }

    const amountAccount = await getAccountAmount(
      data,
      old.account_currency
    );

    await client.query(
      `UPDATE transactions
       SET
         category_id = (
           SELECT id FROM categories
           WHERE name = $1 AND type = $2
         ),
         type = $2,
         amount = $3,
         amount_kzt = $4,
         amount_account = $5,
         date = $6,
         currency = $7,
         note = $8,
         updated_at = NOW()
       WHERE id::text = $9`,
      [
        data.category,
        data.type,
        data.amount,
        data.amountKzt ?? data.amount,
        amountAccount,
        data.date,
        data.currency,
        data.note ?? '',
        id
      ]
    );

    await client.query(
      `UPDATE accounts
       SET balance = balance
         - CASE WHEN $1 = 'income'
             THEN $2::numeric
             ELSE -$2::numeric
           END
         + CASE WHEN $3 = 'income'
             THEN $4::numeric
             ELSE -$4::numeric
           END
       WHERE id = $5`,
      [
        old.type,
        old.amount_account,
        data.type,
        amountAccount,
        old.account_id
      ]
    );

    return findById(id, client);
  });
}


// Delete transaction and restore account balance
export async function remove(id) {
  return withTransaction(async (client) => {
    const result = await client.query(
      `DELETE FROM transactions
       WHERE id::text = $1
       RETURNING account_id, amount_account, type`,
      [id]
    );

    const old = result.rows[0];

    if (!old) {
      return false;
    }

    await client.query(
      `UPDATE accounts
       SET balance = balance -
         CASE WHEN $1 = 'income'
           THEN $2::numeric
           ELSE -$2::numeric
         END
       WHERE id = $3`,
      [
        old.type,
        old.amount_account,
        old.account_id
      ]
    );

    return true;
  });
}