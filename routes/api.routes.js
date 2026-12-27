
import { Router } from 'express';
import { validateUuid } from '../middlewares/validate-uuid.js';
import * as controller from '../controllers/api-transactions.controller.js';
import * as accountsController from '../controllers/accounts.controller.js';
import * as categoriesController from '../controllers/categories.controller.js';
import * as reportsController from '../controllers/reports.controller.js';
import * as exchangeRateController from '../controllers/exchange-rate.controller.js';
import { apiCalculate } from '../controllers/calculator.controller.js';
import { loadItem } from '../middlewares/load-item.js';
import { validate } from '../middlewares/validate.js';
import { transactionSchema } from '../lib/transaction-schema.js';

const router = Router();


router.param('id', validateUuid);

router.get('/transactions', controller.list);
router.get('/transactions/:id', loadItem, controller.show);

router.post(
  '/transactions',
  validate(transactionSchema),
  controller.create
);

router.put(
  '/transactions/:id',
  loadItem,
  validate(transactionSchema),
  controller.update
);

router.delete(
  '/transactions/:id',
  loadItem,
  controller.remove
);

// Accounts
router.get('/accounts', accountsController.list);
router.get('/accounts/:id', accountsController.show);
router.post('/accounts', accountsController.create);
router.delete('/accounts/:id', accountsController.remove);


router.get(
  '/accounts/:id/transactions',
  accountsController.listTransactions
);

router.post(
  '/accounts/:id/transactions',
  validate(transactionSchema),
  accountsController.createTransaction
);

router.get('/categories', categoriesController.list);
router.get('/categories/:id', categoriesController.show);


router.get('/reports/by-category', reportsController.byCategory);


router.get('/external/exchange-rate', exchangeRateController.convert);


router.get('/exchange-rate', exchangeRateController.convert);


router.get('/calculate', apiCalculate);

export default router;
