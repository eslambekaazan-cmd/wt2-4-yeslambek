import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'history.json');

let queue = Promise.resolve();

async function readAll() {
  try {
    const text = await fs.readFile(FILE, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeAll(items) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(items, null, 2));
}

function enqueue(job) {
  const task = queue.then(job);
  queue = task.catch(() => {});
  return task;
}

export function addEntry(input, result) {
  return enqueue(async () => {
    const items = await readAll();
    const entry = { id: randomUUID(), input, result, createdAt: new Date().toISOString() };
    items.push(entry);
    await writeAll(items);
    return entry;
  });
}

export function getHistory(limit = 20) {
  return enqueue(async () => {
    const items = await readAll();
    return items.slice(-limit).reverse();
  });
}

export function clearHistory() {
  return enqueue(async () => {
    await writeAll([]);
  });
}