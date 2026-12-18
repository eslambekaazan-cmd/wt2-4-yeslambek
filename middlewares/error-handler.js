import { TransactionError } from '../services/transactions.service.js';

const JSON_NAMES = { 400: 'ValidationError', 404: 'NotFound', 409: 'Conflict' };

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err instanceof TransactionError ? 400 : err.status || 500;
  if (status === 500) console.error(err.stack);

  const message = status === 500 ? 'Something went wrong on the server' : err.message;
  const details = err.details ?? null;

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ error: JSON_NAMES[status] || 'InternalServerError', message, details });
  }

  if (err.view) {
    return res.status(status).render(err.view, {
      title: 'Please fix the errors',
      errors: details || {},
      values: err.values || {},
      ...err.locals
    });
  }

  return res.status(status).render('error', { status, message, details });
}