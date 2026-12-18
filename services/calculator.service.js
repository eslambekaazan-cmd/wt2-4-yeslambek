import { calculateDeposit } from '../lib/calculator.js';
import { validateInput } from '../lib/validate.js';

export function calculate(raw) {
  const check = validateInput(raw);

  if (!check.ok) {
    return check;
  }

  return {
    ...check,
    result: calculateDeposit(check.values)
  };
}