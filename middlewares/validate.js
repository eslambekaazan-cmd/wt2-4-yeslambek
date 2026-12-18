import { HttpError } from '../lib/http-error.js';

function checkValue(rule, label, text) {
  switch (rule.type) {
    case 'string': {
      if (rule.min !== undefined && text.length < rule.min) return { error: `${label} must have at least ${rule.min} characters` };
      if (rule.max !== undefined && text.length > rule.max) return { error: `${label} must have at most ${rule.max} characters` };
      if (rule.pattern && !rule.pattern.test(text)) return { error: `${label} ${rule.patternMessage || 'has an invalid format'}` };
      return { value: rule.uppercase ? text.toUpperCase() : text };
    }

    case 'number':
    case 'integer': {
      const num = Number(text);
      if (!Number.isFinite(num)) return { error: `${label} must be a number` };
      if (rule.type === 'integer' && !Number.isInteger(num)) return { error: `${label} must be a whole number` };
      if (rule.decimals !== undefined && (text.split('.')[1] || '').length > rule.decimals) {
        return { error: `${label} must have at most ${rule.decimals} decimal places` };
      }
      if (rule.min !== undefined && num < rule.min) return { error: `${label} must be at least ${rule.min}` };
      if (rule.max !== undefined && num > rule.max) return { error: `${label} must be at most ${rule.max}` };
      return { value: num };
    }

    case 'date': {
      const parsed = new Date(`${text}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
        return { error: `${label} must be a valid date (YYYY-MM-DD)` };
      }
      if (rule.notFuture && text > new Date().toISOString().slice(0, 10)) {
        return { error: `${label} must not be in the future` };
      }
      return { value: text };
    }

    case 'enum': {
      if (!rule.values.includes(text)) {
        return { error: `${label} must be one of: ${rule.values.join(', ')}` };
      }
      return { value: text };
    }

    default:
      throw new Error(`Unknown rule type: ${rule.type}`);
  }
}

export function validate(schema, options = {}) {
  return (req, res, next) => {
    const errors = {};
    const values = {};

    for (const [field, rule] of Object.entries(schema)) {
      const raw = req.body?.[field];
      const text = raw === undefined || raw === null ? '' : String(raw).trim();
      const label = rule.label || field;

      if (text === '') {
        if (rule.required) errors[field] = `${label} is required`;
        continue;
      }

      const result = checkValue(rule, label, text);
      if (result.error) errors[field] = result.error;
      else values[field] = result.value;
    }

    if (Object.keys(errors).length > 0) {
      const err = new HttpError(400, 'Please fix the errors below', errors);
      err.view = options.view;
      err.values = req.body;
      err.locals = options.locals ? options.locals(req) : {};
      return next(err);
    }

    req.validated = values;
    next();
  };
}