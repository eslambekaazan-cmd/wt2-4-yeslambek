import * as service from '../services/reports.service.js';

export async function byCategory(req, res) {
  const report = await service.findByCategory(req.query);

  res.status(200).json(report);
}