import * as repository from '../models/transactions.repository.js';
import { convertToKzt } from './exchange-rate.service.js';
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

export async function findAll(query = {}, withMeta = false) {
  const {
    q = '',
    type = '',
    category = '',
    sort = 'date',
    order = 'desc',
    page = '1',
    limit,
    accountId
  } = query;

  if (!['date', 'amount', 'createdAt'].includes(sort)) {
    throw new TransactionError('Invalid sort field');
  }

  if (!['asc', 'desc'].includes(order)) {
    throw new TransactionError('Invalid sort order');
  }

  if (type && !TYPES.includes(type)) {
    throw new TransactionError('Invalid transaction type');
  }

  const categories = [
    ...INCOME_CATEGORIES,
    ...EXPENSE_CATEGORIES
  ];

  if (category && !categories.includes(category)) {
    throw new TransactionError('Invalid category');
  }

  const pageNumber = Number(page);

  if (!Number.isSafeInteger(pageNumber) || pageNumber < 1) {
    throw new TransactionError('Page must be a positive integer');
  }

  let limitNumber;

  if (limit !== undefined || withMeta) {
    limitNumber = Number(limit ?? 10);

    if (
      !Number.isSafeInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      throw new TransactionError(
        'Limit must be an integer between 1 and 50'
      );
    }

    if (!Number.isSafeInteger((pageNumber - 1) * limitNumber)) {
      throw new TransactionError('Page is too large');
    }
  }

  return repository.findAll({
    q: String(q).trim(),
    type,
    category,
    sort,
    order,
    page: pageNumber,
    limit: limitNumber,
    accountId
  }, withMeta);
}

export async function findPaginated(query = {}) {
  return findAll({
    ...query,
    page: query.page ?? '1',
    limit: query.limit ?? '10'
  }, true);
}

export async function findById(id) {
  return repository.findById(id);
}

export async function create(data) {
  checkCategory(data);

  const conversion = await convertToKzt(
    data.amount,
    data.currency
  );

  return repository.create({
    ...data,
    currency: conversion.currency,
    amountKzt: conversion.amountKzt,
    note: data.note ?? ''
  });
}

export async function update(id, data) {
  checkCategory(data);

  const conversion = await convertToKzt(
    data.amount,
    data.currency
  );

  return repository.update(id, {
    ...data,
    currency: conversion.currency,
    amountKzt: conversion.amountKzt,
    note: data.note ?? ''
  });
}

export async function remove(id) {
  return repository.remove(id);
}