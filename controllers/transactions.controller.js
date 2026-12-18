import * as service from '../services/transactions.service.js';
import { HttpError } from '../lib/http-error.js';
import { TYPES, CATEGORIES } from '../lib/transaction-schema.js';

export function formLocals(item = null) {
  return {
    types: TYPES,
    categories: CATEGORIES,
    item,
    action: item ? `/transactions/${item.id}` : '/transactions',
    isEdit: Boolean(item)
  };
}

export async function list(req, res) {
  const items = await service.findAll(req.query);

  if (req.originalUrl.startsWith('/api/')) {
    return res.json(items);
  }

  res.render('transactions/list', {
    title: 'Transactions',
    items,
    query: {
      q: '',
      type: '',
      sort: 'date',
      order: 'desc',
      ...req.query
    },
    types: TYPES,
    msg: req.query.msg
  });
}

export function show(req, res) {
  if (req.originalUrl.startsWith('/api/')) {
    return res.json(req.item);
  }

  res.render('transactions/show', {
    title: 'Transaction Details',
    item: req.item,
    msg: req.query.msg
  });
}

export function newForm(req, res) {
  res.render('transactions/form', {
    title: 'New Transaction',
    values: {},
    errors: {},
    ...formLocals()
  });
}

export function editForm(req, res) {
  res.render('transactions/form', {
    title: 'Edit Transaction',
    values: req.item,
    errors: {},
    ...formLocals(req.item)
  });
}

export async function create(req, res) {
  try {
    const item = await service.create(req.validated);
    res.redirect(303, `/transactions/${item.id}?msg=created`);
  } catch (err) {
    if (err instanceof service.TransactionError) {
      err.view = 'transactions/form';
      err.values = req.body;
      err.locals = formLocals();
    }
    throw err;
  }
}

export async function update(req, res) {
  try {
    const item = await service.update(req.item.id, req.validated);

    if (!item) {
      throw new HttpError(404, 'Transaction not found');
    }

    res.redirect(303, `/transactions/${item.id}?msg=updated`);
  } catch (err) {
    if (err instanceof service.TransactionError) {
      err.view = 'transactions/form';
      err.values = req.body;
      err.locals = formLocals(req.item);
    }
    throw err;
  }
}

export async function remove(req, res) {
  const removed = await service.remove(req.item.id);

  if (!removed) {
    throw new HttpError(404, 'Transaction not found');
  }

  res.redirect(303, '/transactions?msg=deleted');
}