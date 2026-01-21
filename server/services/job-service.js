import { Queue } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import { createRedisConnection } from './redis-connection.js';
import config from '../config.js';
import { submitVideoWithRetry } from './lens-client.js';

const QUEUE_NAME = 'video-stitching';

const JOB_STATES = {
  PENDING_LENS: 'pending_lens',
  LENS_PROCESSING: 'lens_processing',
  DOWNLOADING: 'downloading',
  STITCHING: 'stitching',
  UPLOADING: 'uploading',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

let queue = null;

function getQueue() {
  if (!queue) {
    queue = new Queue(QUEUE_NAME, {
      connection: createRedisConnection('queue'),
      defaultJobOptions: {
        removeOnComplete: { age: config.job.retentionHours * 3600 },
        removeOnFail: { age: config.job.failedRetentionDays * 24 * 3600 },
      },
    });
  }
  return queue;
}

async function createJob(videoUrl, webhookUrl) {
  const jobId = uuidv4();
  await getQueue().add('stitch', { videoUrl, webhookUrl }, { jobId });
  return { jobId };
}

async function createLensJob(videoUrl, webhookUrl) {
  const jobId = uuidv4();
  const uniqueId = uuidv4();
  const q = getQueue();
  
  await q.add('lens-stitch', {
    videoUrl,
    webhookUrl,
    uniqueId,
    state: JOB_STATES.PENDING_LENS,
    stateUpdatedAt: new Date().toISOString(),
    lensSubmittedAt: null,
  }, { jobId });
  
  const result = await submitVideoWithRetry({ videoUrl, uniqueId });
  const job = await q.getJob(jobId);
  
  if (result.success) {
    if (job) {
      await job.updateData({
        ...job.data,
        state: JOB_STATES.LENS_PROCESSING,
        stateUpdatedAt: new Date().toISOString(),
        lensSubmittedAt: new Date().toISOString(),
      });
    }
    return { jobId, status: JOB_STATES.LENS_PROCESSING };
  }
  
  if (job) {
    await job.updateData({
      ...job.data,
      state: JOB_STATES.FAILED,
      stateUpdatedAt: new Date().toISOString(),
      error: result.error,
    });
  }
  throw new Error(result.error);
}

async function getJob(jobId) {
  const job = await getQueue().getJob(jobId);
  if (!job) {return null;}
  
  return {
    status: await job.getState(),
    progress: job.progress || 0,
    result: job.returnvalue,
    error: job.failedReason,
  };
}

async function updateJobState(jobId, state) {
  const job = await getQueue().getJob(jobId);
  if (!job) {return false;}
  
  await job.updateData({ ...job.data, state, stateUpdatedAt: new Date().toISOString() });
  return true;
}

async function closeQueue() {
  if (queue) {
    await queue.close();
    queue = null;
  }
}

async function getJobByUniqueId(uniqueId) {
  const jobs = await getQueue().getJobs(['waiting', 'active', 'delayed', 'completed', 'failed']);
  
  for (const job of jobs) {
    if (job.data?.uniqueId === uniqueId) {
      return { jobId: job.id, ...job.data, state: await job.getState() };
    }
  }
  return null;
}

async function checkLensProcessingTimeouts() {
  const now = Date.now();
  const timeout = config.lens.processingTimeout;
  let timedOutCount = 0;
  
  const jobs = await getQueue().getJobs(['waiting', 'active', 'delayed']);
  
  for (const job of jobs) {
    if (job.data?.state === JOB_STATES.LENS_PROCESSING && job.data.lensSubmittedAt) {
      const elapsed = now - new Date(job.data.lensSubmittedAt).getTime();
      
      if (elapsed > timeout) {
        console.log(`Job ${job.id} exceeded Lens processing timeout`);
        await job.updateData({
          ...job.data,
          state: JOB_STATES.FAILED,
          stateUpdatedAt: new Date().toISOString(),
          error: 'Lens processing timeout exceeded',
        });
        timedOutCount++;
      }
    }
  }
  
  return timedOutCount;
}

async function handleLensCallback(uniqueId, webhookData) {
  const jobData = await getJobByUniqueId(uniqueId);
  if (!jobData) {return false;}
  
  const job = await getQueue().getJob(jobData.jobId);
  if (!job) {return false;}
  
  console.log(`Handling Lens callback for job ${jobData.jobId}: status=${webhookData.status}`);
  
  const newState = webhookData.status === 'failed' ? JOB_STATES.FAILED : JOB_STATES.DOWNLOADING;
  const updateData = {
    ...job.data,
    state: newState,
    stateUpdatedAt: new Date().toISOString(),
  };
  
  if (webhookData.status === 'failed') {
    updateData.error = webhookData.error || 'Lens processing failed';
  } else if (webhookData.status === 'completed') {
    updateData.processedVideoUrl = webhookData.fileUrl;
  }
  
  await job.updateData(updateData);
  return true;
}

export {
  getQueue,
  createJob,
  createLensJob,
  getJob,
  closeQueue,
  getJobByUniqueId,
  handleLensCallback,
  updateJobState,
  checkLensProcessingTimeouts,
  JOB_STATES,
  QUEUE_NAME,
};
