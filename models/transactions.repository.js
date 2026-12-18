import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'transactions.json');

let queue = Promise.resolve();

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeAll(items) {
  await fs.writeFile(FILE, JSON.stringify(items, null, 2));
}

function enqueue(job) {
  const task = queue.then(job);
  queue = task.catch(() => {});
  return task;
}

export async function findAll() {
  return readAll();
}

export async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) ?? null;
}

export function create(data) {
  return enqueue(async () => {
    const items = await readAll();
    const now = new Date().toISOString();
    const item = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
    items.push(item);
    await writeAll(items);
    return item;
  });
}

export function update(id, data) {
  return enqueue(async () => {
    const items = await readAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    items[index] = { ...items[index], ...data, id, updatedAt: new Date().toISOString() };
    await writeAll(items);
    return items[index];
  });
}

export function remove(id) {
  return enqueue(async () => {
    const items = await readAll();
    const filtered = items.filter((item) => item.id !== id);
    await writeAll(filtered);
    return filtered.length < items.length;
  });
}