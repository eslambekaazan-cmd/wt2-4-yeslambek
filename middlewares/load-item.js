import { findById } from '../services/transactions.service.js';
import { HttpError } from '../lib/http-error.js';

export async function loadItem(req, res, next) {
  const item = await findById(req.params.id);

  if (!item) {
    return next(new HttpError(404, 'Transaction not found'));
  }

  req.item = item;
  next();
}