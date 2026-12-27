
import { HttpError } from '../lib/http-error.js';
import { fetchRates } from './exchange-rate.client.js';

function normalizeCurrency(value) {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Currency is required');
  }

  const currency = value.trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new HttpError(
      400,
      'Currency must be a three-letter code'
    );
  }

  return currency;
}

export async function convertToKzt(amount, currency) {
  const sourceCurrency = normalizeCurrency(currency);

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 1000000000
  ) {
    throw new HttpError(400, 'Invalid amount');
  }

  if (sourceCurrency === 'KZT') {
    return {
      amount,
      currency: 'KZT',
      targetCurrency: 'KZT',
      rate: 1,
      amountKzt: Number(amount.toFixed(2)),
      updatedAt: null,
      cached: false
    };
  }

  const { data, cached } = await fetchRates(
    sourceCurrency
  );

  const rate = data.rates.KZT;

  if (
    typeof rate !== 'number' ||
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    throw new HttpError(
      502,
      'KZT exchange rate is unavailable'
    );
  }

  const converted = amount * rate;

  if (
    !Number.isFinite(converted) ||
    converted >= 1e16
  ) {
    throw new HttpError(
      400,
      'Converted amount is too large'
    );
  }

  return {
    amount,
    currency: sourceCurrency,
    targetCurrency: 'KZT',
    rate,
    amountKzt: Number(converted.toFixed(2)),
    updatedAt: data.time_last_update_utc ?? null,
    cached
  };
}

// Convert transaction amount to the account's currency
export async function convertToAccountCurrency(
  amount,
  currency,
  accountCurrency
) {
  const source = normalizeCurrency(currency);
  const target = normalizeCurrency(accountCurrency);

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 1000000000
  ) {
    throw new HttpError(400, 'Invalid amount');
  }

  if (source === target) {
    return Number(amount.toFixed(2));
  }

  const { data } = await fetchRates(source);

  const rate = data.rates[target];

  if (
    typeof rate !== 'number' ||
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    throw new HttpError(
      502,
      'Account currency exchange rate is unavailable'
    );
  }

  const converted = amount * rate;

  if (
    !Number.isFinite(converted) ||
    converted >= 1e16
  ) {
    throw new HttpError(
      400,
      'Converted account amount is too large'
    );
  }

  return Number(converted.toFixed(2));
}
