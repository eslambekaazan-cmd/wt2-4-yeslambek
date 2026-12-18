import { HttpError } from '../lib/http-error.js';
export function notFound(req, res, next) {
  next(new HttpError(404, 'Page not found'));
}