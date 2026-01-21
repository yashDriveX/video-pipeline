import fs from 'fs';
import { errorResponse } from './error-handler.js';

export function requireVideoUrl(req, res, next) {
  const { videoUrl } = req.body;
  if (!videoUrl?.trim()) {
    return errorResponse(res, 'Video URL is required', 400);
  }
  req.body.videoUrl = videoUrl.trim();
  next();
}

export function requireFilePath(req, res, next) {
  const { filePath } = req.body;
  if (!filePath) {
    return errorResponse(res, 'File path is required', 400);
  }
  if (!fs.existsSync(filePath)) {
    return errorResponse(res, 'File not found', 400);
  }
  next();
}

export function requireAuthCode(req, res, next) {
  if (!req.query.code) {
    return errorResponse(res, 'Authorization code is required', 400);
  }
  next();
}

export default { requireVideoUrl, requireFilePath, requireAuthCode };
