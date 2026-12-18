import { Router } from 'express';
import { page } from '../controllers/calculator.controller.js';

const router = Router();

router.get('/', page);

export default router;