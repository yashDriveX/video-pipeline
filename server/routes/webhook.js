import { Router } from 'express';
import * as webhookService from '../services/webhook-service.js';
import { asyncHandler, successResponse, errorResponse } from '../middleware/error-handler.js';

const router = Router();

router.post('/api/webhook/test', asyncHandler(async (req, res) => {
  const { webhookUrl, payload } = req.body;
  
  if (!webhookUrl) {
    return errorResponse(res, 'webhookUrl is required', 400);
  }
  
  const success = await webhookService.send(webhookUrl, payload || { event: 'test', message: 'OK' });
  return success ? successResponse(res, { message: 'Webhook sent' }) : errorResponse(res, 'Webhook delivery failed');
}));

export default router;
