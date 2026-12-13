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

const OWNER = 'Ayazhan Yeslambek';
const STUDENT_ID = '253610';

const money = (n) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function layout(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main>${body}</main>
  <footer>${OWNER} · Student ID: ${STUDENT_ID}</footer>
</body>
</html>`;
}

export function renderResult(input, result, history) {
  const rows = result.schedule
    .map((r) => `<tr><td>${r.month}</td><td>${money(r.interest)}</td><td>${money(r.balance)}</td></tr>`)
    .join('');

  const recent = history
    .map((h) => `<li>${escapeHtml(h.createdAt)}: ${money(h.result.finalBalance)} KZT after ${escapeHtml(h.input.months)} months</li>`)
    .join('');

  return layout('Result', `
    <h1>Result</h1>
    <div class="card">
      <p><b>Final balance:</b> ${money(result.finalBalance)} KZT</p>
      <p><b>Total contributed:</b> ${money(result.totalContributed)} KZT</p>
      <p><b>Interest earned:</b> ${money(result.interestEarned)} KZT</p>
      <p><b>Capitalization:</b> ${escapeHtml(input.capitalization)}</p>
    </div>
    <h2>Month by month</h2>
    <table>
      <thead><tr><th>Month</th><th>Interest</th><th>Balance</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p><a href="/">Calculate again</a></p>
    <h2>Last 10 calculations</h2>
    <ul>${recent}</ul>
  `);
}

export function renderAbout() {
  return layout('About', `
    <h1>About</h1>
    <p>Name: ${OWNER}</p>
    <p>Student ID: ${STUDENT_ID}</p>
    <p>Variant: 4</p>
    <p>Domain: Personal Finance Tracker</p>
    <p><a href="/">Back to the form</a></p>
  `);
}