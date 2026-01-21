import { Router } from 'express';
import { asyncHandler, successResponse, errorResponse } from '../middleware/error-handler.js';
import { getJobByUniqueId, handleLensCallback } from '../services/job-service.js';

const router = Router();

router.post('/api/lens/webhook', asyncHandler(async (req, res) => {
  const { unique_id, status, file_url, error } = req.body;

  if (!unique_id) { return errorResponse(res, 'Missing unique_id', 400); }
  if (!status || !['completed', 'failed'].includes(status)) { return errorResponse(res, 'Invalid status', 400); }
  if (status === 'completed' && !file_url) { return errorResponse(res, 'Missing file_url', 400); }

  const job = await getJobByUniqueId(unique_id);
  if (!job) { return errorResponse(res, 'Job not found', 404); }

  await handleLensCallback(unique_id, { status, fileUrl: file_url, error });
  return successResponse(res, { uniqueId: unique_id, status });
}));

export default router;
