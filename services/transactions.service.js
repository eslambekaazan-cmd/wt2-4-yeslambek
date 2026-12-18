import * as repository from '../models/transactions.repository.js';
import {
  TYPES,
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES
} from '../lib/transaction-schema.js';

export class TransactionError extends Error {
  constructor(message, details = null) {
    super(message);
    this.details = details;
  }
}

function checkCategory(data) {
  const allowed = data.type === 'income'
    ? INCOME_CATEGORIES
    : EXPENSE_CATEGORIES;

  if (!allowed.includes(data.category)) {
    throw new TransactionError(
      'Category does not match transaction type',
      { category: 'Choose a category that matches the transaction type' }
    );
  }
}

export async function findAll(query = {}) {
  const {
    q = '',
    type = '',
    sort = 'date',
    order = 'desc'
  } = query;

  if (!['date', 'amount'].includes(sort)) {
    throw new TransactionError('Invalid sort field');
  }

  if (!['asc', 'desc'].includes(order)) {
    throw new TransactionError('Invalid sort order');
  }

  if (type && !TYPES.includes(type)) {
    throw new TransactionError('Invalid transaction type');
  }

  let items = await repository.findAll();

  if (q) {
    const text = String(q).toLowerCase().trim();

    items = items.filter((item) =>
      [item.note, item.category, item.currency, item.type]
        .some((value) => String(value ?? '').toLowerCase().includes(text))
    );
  }

  if (type) {
    items = items.filter((item) => item.type === type);
  }

  items.sort((a, b) => {
    const result = sort === 'amount'
      ? a.amount - b.amount
      : a.date.localeCompare(b.date);

    return order === 'asc' ? result : -result;
  });

  return items;
}

export async function findById(id) {
  return repository.findById(id);
}

export async function create(data) {
  checkCategory(data);
  return repository.create({ ...data, note: data.note ?? '' });
}

export async function update(id, data) {
  checkCategory(data);
  return repository.update(id, { ...data, note: data.note ?? '' });
}

export async function remove(id) {
  return repository.remove(id);
}