import * as repository from '../models/reports.repository.js';
import { HttpError } from '../lib/http-error.js';

function isValidDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith('0000-')
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export async function findByCategory(query = {}) {
  const { from, to } = query;

  if (from !== undefined && !isValidDate(from)) {
    throw new HttpError(
      400,
      'Invalid from date. Use YYYY-MM-DD'
    );
  }

  if (to !== undefined && !isValidDate(to)) {
    throw new HttpError(
      400,
      'Invalid to date. Use YYYY-MM-DD'
    );
  }

  if (from && to && from > to) {
    throw new HttpError(
      400,
      'From date must not be later than to date'
    );
  }

  return repository.findByCategory({ from, to });
}