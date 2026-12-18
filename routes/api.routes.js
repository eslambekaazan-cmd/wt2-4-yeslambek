import { Router } from 'express';
import * as controller from '../controllers/transactions.controller.js';
import { loadItem } from '../middlewares/load-item.js';

const router = Router();

router.get('/transactions', controller.list);

router.get('/transactions/:id', loadItem, controller.show);

export default router;