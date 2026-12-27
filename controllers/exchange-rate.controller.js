import { convertToKzt } from '../services/exchange-rate.service.js';
import { HttpError } from '../lib/http-error.js';

export async function convert(req, res) {
  const { amount, currency } = req.query;

  if (
    typeof amount !== 'string' ||
    !/^\d+(\.\d{1,2})?$/.test(amount)
  ) {
    throw new HttpError(
      400,
      'Amount must be a positive number with up to two decimal places'
    );
  }

  const result = await convertToKzt(
    Number(amount),
    currency
  );

  res.status(200).json(result);
}