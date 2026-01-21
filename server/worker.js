import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Worker } from 'bullmq';

import { createRedisConnection } from './services/redis-connection.js';
import videoStitchingService from './services/video-stitching-service.js';
import videoDownloader from './services/video-downloader.js';
import * as webhookService from './services/webhook-service.js';
import muxService from './services/mux-service.js';
import config from './config.js';
import { QUEUE_NAME, JOB_STATES } from './services/job-service.js';

const SHUTDOWN_TIMEOUT = Number(process.env.SHUTDOWN_TIMEOUT) || 30_000;
const PROGRESS = { STARTED: 5, DOWNLOADING: 20, COMPLETED: 100 };

let worker;
let shuttingDown = false;

async function notifyWebhook({ webhookUrl, jobId, status, outputUrl, muxPlaybackUrl, error }) {
  if (!webhookUrl) {return;}

  const payload = { jobId, status };
  if (outputUrl) {payload.outputUrl = outputUrl;}
  if (muxPlaybackUrl) {payload.muxPlaybackUrl = muxPlaybackUrl;}
  if (error) {
    payload.error = error;
    payload.failedAt = new Date().toISOString();
  }

  try {
    const ok = await webhookService.send(webhookUrl, payload);
    if (!ok) {console.error(`[Worker] Webhook failed for job ${jobId}`);}
  } catch (err) {
    console.error(`[Worker] Webhook error for job ${jobId}:`, err.message);
  }
}

function cleanupTempFiles(filePaths) {
  for (const filePath of filePaths) {
    try {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`[Worker] Cleaned up: ${filePath}`);
      }
    } catch (err) {
      console.warn(`[Worker] Cleanup failed ${filePath}: ${err.message}`);
    }
  }
}

async function updateJobData(job, state, additionalData = {}) {
  await job.updateData({
    ...job.data,
    state,
    stateUpdatedAt: new Date().toISOString(),
    ...additionalData,
  });
}

async function processJob(job) {
  const { videoUrl, webhookUrl, uploadToMux } = job.data;

  console.log(`[Worker] Processing job ${job.id}`);
  await job.updateProgress(PROGRESS.STARTED);
  await job.updateProgress(PROGRESS.DOWNLOADING);

  const result = await videoStitchingService.stitch(videoUrl);

  if (!result.success) {
    await notifyWebhook({ webhookUrl, jobId: job.id, status: 'failed', error: result.error });
    throw new Error(result.error);
  }

  const jobResult = { outputPath: result.outputPath, duration: result.processingTime };
  let muxPlaybackUrl = null;

  if (uploadToMux) {
    console.log(`[Worker] Uploading to Mux for job ${job.id}`);
    try {
      const muxResult = await muxService.upload(result.outputPath);
      jobResult.mux = muxResult.success ? muxResult : { success: false, error: muxResult.error };
      if (muxResult.success) {muxPlaybackUrl = muxResult.url;}
    } catch (err) {
      jobResult.mux = { success: false, error: err.message };
    }
  }

  await job.updateProgress(PROGRESS.COMPLETED);
  await notifyWebhook({ webhookUrl, jobId: job.id, status: 'completed', outputUrl: result.outputPath, muxPlaybackUrl });
  console.log(`[Worker] Job ${job.id} finished in ${result.processingTime}ms`);

  return jobResult;
}

async function processLensCallback(job, presignedUrl) {
  const { webhookUrl } = job.data;
  const requestId = uuidv4();
  const tempFiles = [];

  console.log(`[Worker] Processing Lens callback for job ${job.id}`);
  await updateJobData(job, JOB_STATES.DOWNLOADING);

  const downloadedVideoPath = path.join(config.paths.tempDir, `lens-processed-${requestId}.mp4`);
  tempFiles.push(downloadedVideoPath);

  try {
    await videoDownloader.download(presignedUrl, downloadedVideoPath);
  } catch (err) {
    const errorMessage = `Failed to download processed video: ${err.message}`;
    cleanupTempFiles(tempFiles);
    await updateJobData(job, JOB_STATES.FAILED, { error: errorMessage });
    await notifyWebhook({ webhookUrl, jobId: job.id, status: 'failed', error: errorMessage });
    throw new Error(errorMessage);
  }

  console.log(`[Worker] Stitching video for job ${job.id}`);
  await updateJobData(job, JOB_STATES.STITCHING);

  const stitchResult = await videoStitchingService.stitch(downloadedVideoPath);

  if (!stitchResult.success) {
    const errorMessage = `Video stitching failed: ${stitchResult.error}`;
    cleanupTempFiles(tempFiles);
    await updateJobData(job, JOB_STATES.FAILED, { error: errorMessage });
    await notifyWebhook({ webhookUrl, jobId: job.id, status: 'failed', error: errorMessage });
    throw new Error(errorMessage);
  }

  console.log(`[Worker] Uploading to Mux for job ${job.id}`);
  await updateJobData(job, JOB_STATES.UPLOADING);

  const muxResult = await muxService.upload(stitchResult.outputPath);

  if (!muxResult.success) {
    const errorMessage = `Mux upload failed: ${muxResult.error}`;
    cleanupTempFiles(tempFiles);
    await updateJobData(job, JOB_STATES.FAILED, { error: errorMessage });
    await notifyWebhook({ webhookUrl, jobId: job.id, status: 'failed', error: errorMessage });
    throw new Error(errorMessage);
  }

  await updateJobData(job, JOB_STATES.COMPLETED, {
    muxPlaybackUrl: muxResult.url,
    muxAssetId: muxResult.assetId,
    muxPlaybackId: muxResult.playbackId,
    outputPath: stitchResult.outputPath,
  });

  cleanupTempFiles(tempFiles);
  await notifyWebhook({ webhookUrl, jobId: job.id, status: 'completed', outputUrl: stitchResult.outputPath, muxPlaybackUrl: muxResult.url });
  console.log(`[Worker] Lens processing completed for job ${job.id}`);

  return { outputPath: stitchResult.outputPath, duration: stitchResult.processingTime, mux: muxResult };
}

async function processLensJob(job) {
  const { processedVideoUrl, state } = job.data;

  console.log(`[Worker] Processing lens-stitch job ${job.id}, state: ${state}`);

  if (processedVideoUrl && (state === JOB_STATES.DOWNLOADING || state === JOB_STATES.LENS_PROCESSING)) {
    return await processLensCallback(job, processedVideoUrl);
  }

  console.log(`[Worker] Job ${job.id} waiting for Lens webhook (state: ${state})`);
  return { status: 'waiting_for_lens', state };
}

async function processJobRouter(job) {
  return job.name === 'lens-stitch' ? processLensJob(job) : processJob(job);
}

function startWorker() {
  console.log(`[Worker] Starting with concurrency ${config.worker.concurrency}`);

  worker = new Worker(QUEUE_NAME, processJobRouter, {
    connection: createRedisConnection('worker'),
    concurrency: config.worker.concurrency,
  });

  worker.on('active', (job) => console.log(`[Worker] Job ${job.id} (${job.name}) started`));
  worker.on('progress', (job, progress) => console.log(`[Worker] Job ${job.id}: ${progress}%`));
  worker.on('completed', (job) => console.log(`[Worker] Job ${job.id} (${job.name}) completed`));
  worker.on('failed', (job, err) => console.error(`[Worker] Job ${job?.id} (${job?.name}) failed:`, err.message));
  worker.on('error', (err) => console.error('[Worker] Error:', err.message));
}

async function shutdown(signal) {
  if (shuttingDown) {return;}
  shuttingDown = true;
  console.log(`[Worker] Shutting down (${signal})`);

  if (!worker) {process.exit(0);}

  const timeout = setTimeout(() => {
    console.error('[Worker] Forced shutdown');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  try {
    await worker.close();
    clearTimeout(timeout);
    process.exit(0);
  } catch (err) {
    clearTimeout(timeout);
    console.error('[Worker] Shutdown error:', err.message);
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => { console.error('[Worker] Uncaught:', err); shutdown('uncaughtException'); });
process.on('unhandledRejection', (reason) => console.error('[Worker] Unhandled rejection:', reason));

startWorker();
console.log('[Worker] Started');
