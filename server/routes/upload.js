import { Router } from 'express';
import muxService from '../services/mux-service.js';
import * as webhookService from '../services/webhook-service.js';
import { requireFilePath } from '../middleware/validators.js';
import { asyncHandler, successResponse, errorResponse } from '../middleware/error-handler.js';

const router = Router();

router.post('/api/upload/mux', requireFilePath, asyncHandler(async (req, res) => {
  const { filePath, webhookUrl } = req.body;
  const result = await muxService.upload(filePath);

  if (!result.success) {
    return errorResponse(res, result.error);
  }

  if (webhookUrl) {
    webhookService.send(webhookUrl, { event: 'video_uploaded', platform: 'mux', ...result, filePath }).catch(() => {});
  }

  return successResponse(res, result);
}));

export default router;
