import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.render('home', { title: 'Personal Finance Tracker' });
});

router.get('/about', (req, res) => {
  res.render('about', { title: 'About' });
});

export default router;