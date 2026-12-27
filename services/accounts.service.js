import * as repository from '../models/accounts.repository.js';
import { HttpError } from '../lib/http-error.js';

export async function findAll() {
  return repository.findAll();
}

export async function findById(id) {
  const account = await repository.findById(id);

  if (!account) {
    throw new HttpError(404, 'Account not found');
  }

  return account;
}

export async function create(data = {}) {
  const name = typeof data.name === 'string'
    ? data.name.trim()
    : '';

  const balance = Number(data.balance ?? 0);

  const currency = typeof (data.currency ?? 'KZT') === 'string'
    ? (data.currency ?? 'KZT').trim().toUpperCase()
    : '';

  if (!name || name.length > 100) {
    throw new HttpError(
      400,
      'Account name must contain 1 to 100 characters'
    );
  }

  if (
    !['number', 'string'].includes(typeof (data.balance ?? 0)) ||
    String(data.balance ?? 0).trim() === '' ||
    !Number.isFinite(balance) ||
    Math.abs(balance) > 1000000000000 ||
    !/^-?\d+(\.\d{1,2})?$/.test(String(data.balance ?? 0).trim())
  ) {
    throw new HttpError(400, 'Invalid account balance');
  }

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new HttpError(
      400,
      'Currency must contain 3 letters'
    );
  }

  try {
    return await repository.create({
      name,
      balance,
      currency
    });
  } catch (error) {
    if (error.code === '23505') {
      throw new HttpError(
        409,
        'Account with this name already exists'
      );
    }

    throw error;
  }
}

export async function remove(id) {
  try {
    const removed = await repository.remove(id);

    if (!removed) {
      throw new HttpError(404, 'Account not found');
    }

    return true;
  } catch (error) {
    if (error.code === '23503') {
      throw new HttpError(
        409,
        'Cannot delete an account with existing transactions'
      );
    }

    throw error;
  }
}