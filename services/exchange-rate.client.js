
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

export async function fetchRates(currency) {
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
