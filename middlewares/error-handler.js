import { TransactionError } from '../services/transactions.service.js';

const JSON_NAMES = {
  400: 'ValidationError',
  404: 'NotFound',
  409: 'Conflict',
  500: 'InternalServerError',
  502: 'BadGateway',
  504: 'GatewayTimeout'
};

const PG_ERRORS = {
  '23505': {
    status: 409,
    message: 'A record with this value already exists'
  },
  '23502': {
    status: 400,
    message: 'A required field is missing'
  },
  '23514': {
    status: 400,
    message: 'Database check constraint violation'
  },
  '22P02': {
    status: 400,
    message: 'Invalid input format'
  },
  '22003': {
    status: 400,
    message: 'Numeric value is out of range'
  },
  '22001': {
    status: 400,
    message: 'Text value is too long'
  }
};

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const pgError = err.code === '23503'
    ? {
        status: req.method === 'DELETE' ? 409 : 400,
        message: req.method === 'DELETE'
          ? 'Cannot delete a referenced record'
          : 'Referenced record does not exist'
      }
    : PG_ERRORS[err.code];

  if (pgError) {
    console.error('PostgreSQL error:', err.code, err.message);
  }

  const status = err instanceof TransactionError
    ? 400
    : err.status || pgError?.status || 500;

  if (status === 500) {
    console.error(err.stack);
  }

  const message = status === 500
    ? 'Something went wrong on the server'
    : pgError?.message || err.message;

  const details = err.details ?? null;

  if (
    req.originalUrl === '/api' ||
    req.originalUrl.startsWith('/api/')
  ) {
    return res.status(status).json({
      error: JSON_NAMES[status] || 'RequestError',
      message,
      details
    });
  }

  if (err.view) {
    return res.status(status).render(err.view, {
      title: 'Please fix the errors',
      errors: details || {},
      values: err.values || {},
      ...err.locals
    });
  }

  return res.status(status).render('error', {
    status,
    message,
    details
  });
}