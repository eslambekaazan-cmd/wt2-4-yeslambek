import * as repository from '../models/categories.repository.js';
import { HttpError } from '../lib/http-error.js';

export async function findAll() {
  return repository.findAll();
}

export async function findById(id) {
  const category = await repository.findById(id);

  if (!category) {
    throw new HttpError(404, 'Category not found');
  }

  return category;
}