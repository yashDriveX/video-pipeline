const CLIENT_ERRORS = [
  'Video URL is required',
  'File path is required',
  'File not found',
  'Failed to download video',
  'Unsupported video format',
  'Invalid video file',
];

const isClientError = (message) => CLIENT_ERRORS.some((err) => message?.startsWith(err));

export function errorResponse(res, message, statusCode = 500) {
  const code = statusCode || (isClientError(message) ? 400 : 500);
  return res.status(code).json({ success: false, error: message });
}

export function successResponse(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, ...data });
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Global error handler middleware - add to app after routes
export function globalErrorHandler(err, req, res, _next) {
  console.error(`[Error] ${req.method} ${req.path}:`, err.message);
  
  // Service unavailable (Redis, external services, etc.)
  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.name === 'MaxRetriesPerRequestError') {
    return res.status(503).json({ success: false, error: 'Service temporarily unavailable' });
  }
  
  // Client errors
  if (isClientError(err.message)) {
    return res.status(400).json({ success: false, error: err.message });
  }
  
  // Default server error
  return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
}

export default { errorResponse, successResponse, asyncHandler, globalErrorHandler };
