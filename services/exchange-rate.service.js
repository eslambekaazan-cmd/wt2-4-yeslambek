import 'dotenv/config';
import { HttpError } from '../lib/http-error.js';

const BASE_URL = (
  process.env.EXCHANGE_API_BASE_URL ||
  'https://open.er-api.com/v6/latest'
).replace(/\/+$/, '');

const TIMEOUT_MS = Number(
  process.env.EXCHANGE_API_TIMEOUT_MS || 5000
);

const CACHE_TTL_MS = Math.max(
  600000,
  Number(process.env.EXCHANGE_API_CACHE_TTL_MS || 600000)
);

const cache = new Map();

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

async function fetchRates(currency) {
  const cached = cache.get(currency);

  if (cached && cached.expiresAt > Date.now()) {
    return {
      data: cached.data,
      cached: true
    };
  }

  const signal = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const response = await fetch(
      `${BASE_URL}/${currency}`,
      { signal }
    );

    if (response.status === 404) {
      throw new HttpError(404, 'Currency not found');
    }

    if (!response.ok) {
      throw new HttpError(
        502,
        'Exchange rate provider returned an error'
      );
    }

    const data = await response.json();

    if (
      data.result === 'error' &&
      data['error-type'] === 'unsupported-code'
    ) {
      throw new HttpError(404, 'Currency not found');
    }

    if (
      data.result !== 'success' ||
      data.base_code !== currency ||
      !data.rates
    ) {
      throw new HttpError(
        502,
        'Invalid exchange rate provider response'
      );
    }

    cache.set(currency, {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS
    });

    return {
      data,
      cached: false
    };
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    if (
      signal.aborted ||
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
    ) {
      throw new HttpError(
        504,
        'Exchange rate provider timed out'
      );
    }

    throw new HttpError(
      502,
      'Exchange rate provider is unavailable'
    );
  }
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