import { Router } from 'express';
import * as ecosystem from '../controllers/ecosystemController.js';

const router = Router();

router.post('/webhook/:provider', (req, res, next) => {
  if (!Buffer.isBuffer(req.body)) {
    req.body = Buffer.from(typeof req.body === 'string' ? req.body : '');
  }
  return ecosystem.paymentWebhook(req, res, next);
});

export default router;
