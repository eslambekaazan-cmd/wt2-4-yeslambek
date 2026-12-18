import * as service from '../services/calculator.service.js';
import { HttpError } from '../lib/http-error.js';

export function page(req, res) {
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', {
      title: 'Deposit Calculator',
      values: { capitalization: 'monthly' },
      errors: {},
      result: null
    });
  }

  const check = service.calculate(req.query);

  if (!check.ok) {
    const err = new HttpError(400, 'Please fix the errors below', check.errors);

    err.view = 'calculator';
    err.values = req.query;
    err.locals = { result: null };

    throw err;
  }

  res.render('calculator', {
    title: 'Deposit Calculator',
    values: check.values,
    errors: {},
    result: check.result
  });
}

export function apiCalculate(req, res) {
  const check = service.calculate(req.query);

  if (!check.ok) {
    throw new HttpError(400, 'Invalid calculator input', check.errors);
  }

  res.json({
    input: check.values,
    result: check.result,
    calculatedAt: new Date().toISOString()
  });
}