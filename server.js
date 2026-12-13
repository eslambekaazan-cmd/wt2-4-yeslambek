import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { calculateDeposit } from './lib/calculator.js';
import { validateInput } from './lib/validate.js';
import { addEntry, getHistory, clearHistory } from './lib/storage.js';
import { sendHtml, sendJson, parseQuery, readBody } from './lib/http-utils.js';
import { renderForm, renderResult, renderAbout } from './lib/views.js';

const PORT = process.env.PORT || 3000;

async function apiCalculate(req, res, url) {
  const check = validateInput(parseQuery(url));

  if (!check.ok) {
    return sendJson(res, 400, { error: 'ValidationError', details: check.errors });
  }

  const result = calculateDeposit(check.values);
  await addEntry(check.values, result);

  sendJson(res, 200, { input: check.values, result, calculatedAt: new Date().toISOString() });
}

async function apiHistory(req, res, url) {
  const { limit: rawLimit } = parseQuery(url);
  let limit = 20;

  if (rawLimit !== undefined) {
    limit = Number(rawLimit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return sendJson(res, 400, {
        error: 'ValidationError',
        details: { limit: 'Limit must be a whole number between 1 and 100' },
      });
    }
  }

  sendJson(res, 200, await getHistory(limit));
}

async function apiClearHistory(req, res) {
  await clearHistory();
  res.writeHead(204);
  res.end();
}

async function pageHome(req, res) {
  sendHtml(res, 200, await renderForm());
}

async function pageStyle(req, res) {
  const css = await readFile(new URL('./public/style.css', import.meta.url));
  res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
  res.end(css);
}

async function pageCalculate(req, res) {
  const body = await readBody(req);
  const raw = Object.fromEntries(new URLSearchParams(body));
  const check = validateInput(raw);

  if (!check.ok) {
    return sendHtml(res, 400, await renderForm({ values: raw, errors: check.errors }));
  }

  const result = calculateDeposit(check.values);
  await addEntry(check.values, result);
  const history = await getHistory(10);

  sendHtml(res, 200, renderResult(check.values, result, history));
}

async function pageAbout(req, res) {
  sendHtml(res, 200, renderAbout());
}

const routes = new Map([
  ['GET /', pageHome],
  ['GET /style.css', pageStyle],
  ['POST /calculate', pageCalculate],
  ['GET /about', pageAbout],
  ['GET /api/calculate', apiCalculate],
  ['GET /api/history', apiHistory],
  ['DELETE /api/history', apiClearHistory],
]);

function allowedMethods(pathname) {
  return [...routes.keys()]
    .filter((key) => key.split(' ')[1] === pathname)
    .map((key) => key.split(' ')[0]);
}

function sendError(res, pathname, status, message, headers = {}) {
  if (pathname.startsWith('/api/')) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
    return res.end(JSON.stringify({ error: message }));
  }

  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(`<h1>${status} ${message}</h1><p><a href="/">Back to the form</a></p>`);
}

const server = http.createServer(async (req, res) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });

  const url = new URL(req.url, 'http://localhost');
  const handler = routes.get(`${req.method} ${url.pathname}`);

  try {
    if (handler) {
      return await handler(req, res, url);
    }

    const allowed = allowedMethods(url.pathname);

    if (allowed.length > 0) {
      return sendError(res, url.pathname, 405, 'Method Not Allowed', { Allow: allowed.join(', ') });
    }

    return sendError(res, url.pathname, 404, 'Not Found');

  } catch (err) {
    console.error(err);

    if (res.headersSent) return res.end();
    if (err.status === 413) return sendError(res, url.pathname, 413, 'Payload Too Large');

    sendError(res, url.pathname, 500, 'Internal Server Error');
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});