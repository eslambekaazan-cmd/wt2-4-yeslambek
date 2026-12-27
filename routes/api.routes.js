import { Router } from 'express';
import * as controller from '../controllers/api-transactions.controller.js';
import { apiCalculate } from '../controllers/calculator.controller.js';
import { loadItem } from '../middlewares/load-item.js';
import { validate } from '../middlewares/validate.js';
import { transactionSchema } from '../lib/transaction-schema.js';

const router = Router();

router.get('/transactions', controller.list);

router.get('/transactions/:id',
  loadItem,
  controller.show
);

router.post('/transactions',
  validate(transactionSchema),
  controller.create
);

router.put('/transactions/:id',
  loadItem,
  validate(transactionSchema),
  controller.update
);

router.delete('/transactions/:id',
  loadItem,
  controller.remove
);

router.get('/calculate', apiCalculate);

export default router;