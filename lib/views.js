import fs from 'node:fs/promises';

const FIELDS = ['initialAmount', 'monthlyTopUp', 'annualRate', 'months', 'capitalization'];

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export async function renderForm({ values = {}, errors = {} } = {}) {
  let html = await fs.readFile(new URL('../public/index.html', import.meta.url), 'utf8');

  for (const field of FIELDS) {
    html = html.replaceAll(`{{${field}}}`, escapeHtml(values[field] ?? ''));
    html = html.replaceAll(`{{err_${field}}}`, escapeHtml(errors[field] ?? ''));
  }

  html = html.replaceAll('{{sel_monthly}}', values.capitalization === 'none' ? '' : 'selected');
  html = html.replaceAll('{{sel_none}}', values.capitalization === 'none' ? 'selected' : '');

  return html;
}