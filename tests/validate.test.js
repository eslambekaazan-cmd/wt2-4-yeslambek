import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../middlewares/validate.js';
import { transactionSchema } from '../lib/transaction-schema.js';

const good = { amount: '1500.50', type: 'expense', category: 'food', date: '2026-12-01', currency: 'kzt', note: 'Lunch' };

function run(body) {
  const req = { body };
  let received = 'not called';
  validate(transactionSchema)(req, {}, (arg) => { received = arg; });
  return { req, received };
}

test('valid body passes, converts types and uppercases currency', () => {
  const { req, received } = run(good);
  assert.equal(received, undefined);
  assert.equal(req.validated.amount, 1500.5);
  assert.equal(req.validated.currency, 'KZT');
});

test('missing required fields are all reported at once', () => {
  const { received } = run({});
  assert.equal(received.status, 400);
  assert.deepEqual(Object.keys(received.details).sort(), ['amount', 'category', 'currency', 'date', 'type']);
});

test('amount with 3 decimals, zero or text is rejected', () => {
  assert.ok(run({ ...good, amount: '10.123' }).received.details.amount);
  assert.ok(run({ ...good, amount: '0' }).received.details.amount);
  assert.ok(run({ ...good, amount: 'abc' }).received.details.amount);
});

test('future date is rejected', () => {
  assert.ok(run({ ...good, date: '2999-01-01' }).received.details.date);
});

test('unknown enum value and bad currency are rejected', () => {
  const { received } = run({ ...good, type: 'loan', currency: 'KZ1' });
  assert.ok(received.details.type);
  assert.ok(received.details.currency);
});

test('note longer than 200 characters is rejected', () => {
  assert.ok(run({ ...good, note: 'x'.repeat(201) }).received.details.note);
});