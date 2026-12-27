import * as service from '../services/categories.service.js';

export async function list(req, res) {
  const categories = await service.findAll();

  res.status(200).json(categories);
}

export async function show(req, res) {
  const category = await service.findById(req.params.id);

  res.status(200).json(category);
}