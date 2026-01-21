import { Router } from 'express';
import { createLensJob } from '../services/job-service.js';
import { requireVideoUrl } from '../middleware/validators.js';
import { asyncHandler, successResponse } from '../middleware/error-handler.js';

const router = Router();

router.post('/api/process', requireVideoUrl, asyncHandler(async (req, res) => {
  const { videoUrl, webhookUrl } = req.body;
  const { jobId, status } = await createLensJob(videoUrl, webhookUrl);
  return successResponse(res, { jobId, status });
}));

export default router;
