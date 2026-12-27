import { HttpError } from '../lib/http-error.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateUuid(req, res, next, id) {
  if (!UUID_PATTERN.test(id)) {
    return next(
      new HttpError(400, 'Invalid UUID format', {
        id: 'ID must be a valid UUID'
      })
    );
  }

  next();
}