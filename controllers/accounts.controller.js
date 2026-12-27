import * as service from '../services/accounts.service.js';
import * as transactionsService from '../services/transactions.service.js';

export async function list(req, res) {
  const accounts = await service.findAll();

  res.status(200).json(accounts);
}

export async function show(req, res) {
  const account = await service.findById(req.params.id);

  res.status(200).json(account);
}

export async function create(req, res) {
  const account = await service.create(req.body);

  res
    .location(`/api/accounts/${account.id}`)
    .status(201)
    .json(account);
}

export async function remove(req, res) {
  await service.remove(req.params.id);

  res.status(204).end();
}

export async function listTransactions(req, res) {
  const account = await service.findById(req.params.id);

  const items = await transactionsService.findAll({
    ...req.query,
    accountId: account.id,
    page: req.query.page ?? '1',
    limit: req.query.limit ?? '10'
  });

  res.status(200).json(items);
}

export async function createTransaction(req, res) {
  const account = await service.findById(req.params.id);

  const item = await transactionsService.create({
    ...req.validated,
    accountId: account.id
  });

  res
    .location(`/api/transactions/${item.id}`)
    .status(201)
    .json(item);
}