import { Router } from 'express';
import { createJob, getJob } from '../services/job-service.js';
import { requireVideoUrl } from '../middleware/validators.js';
import { asyncHandler, successResponse, errorResponse } from '../middleware/error-handler.js';

const router = Router();

router.post('/api/stitch', requireVideoUrl, asyncHandler(async (req, res) => {
  const { videoUrl, webhookUrl } = req.body;
  const { jobId } = await createJob(videoUrl, webhookUrl);
  return successResponse(res, { jobId }, 202);
}));

router.get('/api/stitch/:jobId', asyncHandler(async (req, res) => {
  const job = await getJob(req.params.jobId);
  if (!job) {
    return errorResponse(res, 'Job not found', 404);
  }
  return successResponse(res, job);
}));

export default router;
