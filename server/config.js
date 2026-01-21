const config = {
  paths: {
    splash: process.env.SPLASH_VIDEO_PATH || 'assets/videos/splash.mp4',
    intro: process.env.INTRO_VIDEO_PATH || 'assets/videos/intro.mp4',
    outro: process.env.OUTRO_VIDEO_PATH || 'assets/videos/outro.mp4',
    tempDir: process.env.TEMP_DIR || 'temp',
    outputDir: process.env.OUTPUT_DIR || 'output',
  },

  video: {
    width: parseInt(process.env.VIDEO_WIDTH, 10) || 1080,
    height: parseInt(process.env.VIDEO_HEIGHT, 10) || 1920,
    fps: parseInt(process.env.VIDEO_FPS, 10) || 30,
    videoCodec: process.env.VIDEO_CODEC || 'libx264',
    audioCodec: process.env.AUDIO_CODEC || 'aac',
  },

  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
    timeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 300000,
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  },

  worker: {
    concurrency: parseInt(process.env.WORKER_CONCURRENCY, 10) || 2,
  },

  job: {
    retentionHours: parseInt(process.env.JOB_RETENTION_HOURS, 10) || 24,
    failedRetentionDays: parseInt(process.env.JOB_FAILED_RETENTION_DAYS, 10) || 7,
  },

  mux: {
    tokenId: process.env.MUX_TOKEN_ID || '',
    tokenSecret: process.env.MUX_TOKEN_SECRET || '',
  },

  webhook: {
    url: process.env.WEBHOOK_URL || '',
    secret: process.env.WEBHOOK_SECRET || '',
    timeout: parseInt(process.env.WEBHOOK_TIMEOUT, 10) || 10000,
  },

  lens: {
    apiKey: process.env.LENS_API_KEY,
    serviceUrl: process.env.LENS_SERVICE_URL,
    serviceName: process.env.SERVICE_NAME,
    maxRetries: parseInt(process.env.LENS_MAX_RETRIES, 10) || 3,
    retryBaseDelay: parseInt(process.env.LENS_RETRY_DELAY, 10) || 1000,
    requestTimeout: parseInt(process.env.LENS_REQUEST_TIMEOUT, 10) || 30000,
    processingTimeout: parseInt(process.env.LENS_PROCESSING_TIMEOUT, 10) || 300000,
  },
};

export default config;
