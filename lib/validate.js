export function validateInput(raw) {
  const errors = {};
  const values = {};

  function readNumber(field, label, min, max, integer = false) {
    const text = String(raw[field] ?? '').trim();

    if (text === '') {
      errors[field] = `${label} is required`;
      return;
    }

    const num = Number(text);

    if (!Number.isFinite(num)) {
      errors[field] = `${label} must be a number`;
      return;
    }

    if (integer && !Number.isInteger(num)) {
      errors[field] = `${label} must be a whole number`;
      return;
    }

    if (num < min || num > max) {
      errors[field] = `${label} must be between ${min} and ${max}`;
      return;
    }

    values[field] = num;
  }

  readNumber('initialAmount', 'Initial amount', 0, 1_000_000_000);
  readNumber('monthlyTopUp', 'Monthly top-up', 0, 1_000_000_000);
  readNumber('annualRate', 'Annual rate', 0, 100);
  readNumber('months', 'Months', 1, 600, true);

  const cap = String(raw.capitalization ?? '').trim();

  if (!['monthly', 'none'].includes(cap)) {
    errors.capitalization = 'Capitalization must be monthly or none';
  } else {
    values.capitalization = cap;
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}