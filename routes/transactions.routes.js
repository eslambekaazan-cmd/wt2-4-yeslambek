import { Router } from 'express';
import * as controller from '../controllers/transactions.controller.js';
import { validate } from '../middlewares/validate.js';
import { loadItem } from '../middlewares/load-item.js';
import { transactionSchema } from '../lib/transaction-schema.js';

const router = Router();

router.get('/', controller.list);

router.get('/new', controller.newForm);

router.post('/', validate(transactionSchema, {
  view: 'transactions/form',
  locals: () => controller.formLocals()
}), controller.create);

router.get('/:id', loadItem, controller.show);

router.get('/:id/edit', loadItem, controller.editForm);

router.post('/:id', loadItem, validate(transactionSchema, {
  view: 'transactions/form',
  locals: (req) => controller.formLocals(req.item)
}), controller.update);

router.post('/:id/delete', loadItem, controller.remove);

export default router;