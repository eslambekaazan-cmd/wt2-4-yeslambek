import pool from '../db/pool.js';

export async function findByCategory(query = {}) {
  const conditions = [];
  const values = [];

  if (query.from) {
    values.push(query.from);
    conditions.push(`t.date >= $${values.length}::date`);
  }

  if (query.to) {
    values.push(query.to);
    conditions.push(`t.date <= $${values.length}::date`);
  }

  let sql = `
    SELECT
      c.id AS "categoryId",
      c.name AS category,
      c.type,
      COUNT(t.id)::int AS "transactionCount",
      SUM(t.amount_kzt)::float8 AS "totalKzt",
      ROUND(AVG(t.amount_kzt), 2)::float8 AS "averageKzt"
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
  `;

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }

  sql += `
    GROUP BY c.id, c.name, c.type
    ORDER BY c.type ASC, SUM(t.amount_kzt) DESC, c.name ASC
  `;

  const result = await pool.query(sql, values);

  return result.rows;
}