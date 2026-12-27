import * as service from '../services/transactions.service.js';
import { HttpError } from '../lib/http-error.js';

export async function list(req, res) {
  const items = await service.findAll({
    ...req.query,
    page: req.query.page ?? '1',
    limit: req.query.limit ?? '10'
  });

  res.status(200).json(items);
}

export async function show(req, res) {
  res.status(200).json(req.item);
}

export async function create(req, res) {
  const item = await service.create(req.validated);

  res
    .location(`/api/transactions/${item.id}`)
    .status(201)
    .json(item);
}

export async function update(req, res) {
  const item = await service.update(
    req.item.id,
    req.validated
  );

  if (!item) {
    throw new HttpError(404, 'Transaction not found');
  }

  res.status(200).json(item);
}

export async function remove(req, res) {
  const removed = await service.remove(req.item.id);

  if (!removed) {
    throw new HttpError(404, 'Transaction not found');
  }

  res.status(204).end();
}