import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDeposit } from '../lib/calculator.js';

const round2 = (n) => Math.round(n * 100) / 100;

test('monthly capitalization: 1000 + 100/month, 12%, 2 months', () => {
  const r = calculateDeposit({ initialAmount: 1000, monthlyTopUp: 100, annualRate: 12, months: 2, capitalization: 'monthly' });
  assert.equal(round2(r.finalBalance), 1221.1);
  assert.equal(r.totalContributed, 1200);
  assert.equal(round2(r.interestEarned), 21.1);
});

test('no capitalization: 1000 + 100/month, 12%, 2 months', () => {
  const r = calculateDeposit({ initialAmount: 1000, monthlyTopUp: 100, annualRate: 12, months: 2, capitalization: 'none' });
  assert.equal(round2(r.finalBalance), 1221);
  assert.equal(r.totalContributed, 1200);
  assert.equal(round2(r.interestEarned), 21);
});

test('monthly capitalization over a year: 10000 at 12% for 12 months', () => {
  const r = calculateDeposit({ initialAmount: 10000, monthlyTopUp: 0, annualRate: 12, months: 12, capitalization: 'monthly' });
  assert.equal(round2(r.finalBalance), 11268.25);
});

test('boundary: zero rate gives no interest', () => {
  const r = calculateDeposit({ initialAmount: 500, monthlyTopUp: 50, annualRate: 0, months: 3, capitalization: 'monthly' });
  assert.equal(r.finalBalance, 650);
  assert.equal(r.interestEarned, 0);
});

test('boundary: one month only', () => {
  const r = calculateDeposit({ initialAmount: 1000, monthlyTopUp: 0, annualRate: 12, months: 1, capitalization: 'monthly' });
  assert.equal(round2(r.finalBalance), 1010);
  assert.equal(r.schedule.length, 1);
});

test('boundary: zero initial amount, first top-up earns no interest in month 1', () => {
  const r = calculateDeposit({ initialAmount: 0, monthlyTopUp: 100, annualRate: 12, months: 1, capitalization: 'monthly' });
  assert.equal(r.finalBalance, 100);
  assert.equal(r.interestEarned, 0);
});

test('schedule has one row per month and last balance equals final balance', () => {
  const r = calculateDeposit({ initialAmount: 1000, monthlyTopUp: 100, annualRate: 12, months: 12, capitalization: 'monthly' });
  assert.equal(r.schedule.length, 12);
  assert.equal(r.schedule[11].balance, r.finalBalance);
});