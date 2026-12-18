export const TYPES = ['income', 'expense'];

export const INCOME_CATEGORIES = ['salary', 'freelance', 'gift'];

export const EXPENSE_CATEGORIES = ['food', 'transport', 'rent', 'health', 'entertainment'];

export const CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const transactionSchema = {
  amount: { type: 'number', label: 'Amount', required: true, min: 0.01, max: 1_000_000_000, decimals: 2 },
  type: { type: 'enum', label: 'Type', required: true, values: TYPES },
  category: { type: 'enum', label: 'Category', required: true, values: CATEGORIES },
  date: { type: 'date', label: 'Date', required: true, notFuture: true },
  currency: { type: 'string', label: 'Currency', required: true, pattern: /^[A-Za-z]{3}$/, patternMessage: 'must be 3 letters (ISO 4217, e.g. KZT)', uppercase: true },
  note: { type: 'string', label: 'Note', max: 200 },
};