# Design Document: Async Video Processing

## Overview

This design converts the synchronous video stitching API to an async job-based architecture using Redis and BullMQ. The API responds immediately with a job ID while workers process videos in the background, solving the API Gateway 29-second timeout issue.

The architecture follows SOLID principles with clean separation between API, queue, and worker layers.

## Architecture

```mermaid
graph TB
    subgraph "API Layer"
        A[Express + Morgan] --> B[POST /api/stitch]
        B --> C[JobService]
    end
    
    subgraph "Queue Layer"
        C --> D[BullMQ Queue]
        D --> E[Redis Broker]
    end
    
    subgraph "Worker Layer"
        F[Worker Process] --> D
        F --> G[VideoStitchingService]
        G --> H[FFmpeg Processing]
    end
    
    subgraph "Notifications"
        F --> I[Webhook Sender]
        I --> J[Client Webhook]
    end
```

## Components and Interfaces

### API Server (server/index.js)

```javascript
// POST /api/stitch - Async job submission
// Request: { videoUrl: string, webhookUrl?: string }
// Response: { success: true, jobId: string } (HTTP 202)
```

### JobService (server/services/job-service.js)

```javascript
// Single responsibility: Job queue operations
const jobService = {
  async createJob(videoUrl, webhookUrl) → { jobId },
  async getJob(jobId) → { status, result, error }
}
```

### Worker (server/worker.js)

```javascript
// Consumes jobs from queue, processes videos
// Updates job status and sends webhooks
```

### WebhookService (server/services/webhook-service.js)

```javascript
// Single responsibility: Webhook delivery with retries
const webhookService = {
  async send(url, payload, retries = 3) → boolean
}
```

### RedisConnection (server/services/redis-connection.js)

```javascript
// Single responsibility: Redis connection management
// Handles connection pooling and reconnection
```

## Data Models

### Job Data (stored in Redis via BullMQ)

```javascript
{
  id: string,           // UUID
  data: {
    videoUrl: string,
    webhookUrl?: string
  },
  status: 'waiting' | 'active' | 'completed' | 'failed',
  progress: number,     // 0-100
  result?: {
    outputPath: string,
    duration: number
  },
  error?: string
}
```

### Webhook Payload

```javascript
{
  jobId: string,
  status: 'completed' | 'failed',
  outputUrl?: string,   // On success
  error?: string        // On failure
}
```

## Configuration (server/config.js)

```javascript
{
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined
  },
  server: {
    port: process.env.PORT || 3000
  },
  worker: {
    concurrency: process.env.WORKER_CONCURRENCY || 2
  },
  job: {
    retentionHours: process.env.JOB_RETENTION_HOURS || 24,
    failedRetentionDays: 7
  }
}
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do.*

### Property 1: Job Creation Round-Trip

*For any* valid video URL submitted to POST /api/stitch, the API SHALL return HTTP 202 with a job ID, AND that job SHALL exist in the queue with the correct video URL.

**Validates: Requirements 1.2, 1.3**

### Property 2: Invalid Input Rejection

*For any* request with missing or invalid video URL, the API SHALL return HTTP 400 with an error message, AND no job SHALL be created in the queue.

**Validates: Requirements 1.4**

### Property 3: Job Status Consistency

*For any* job that completes processing, the job status SHALL be "completed" with a valid output path. *For any* job that fails processing, the job status SHALL be "failed" with an error message.

**Validates: Requirements 2.3, 2.4**

### Property 4: Webhook Payload Completeness

*For any* job with a webhookUrl that completes or fails, the webhook payload SHALL include jobId, status, and either outputUrl (if completed) or error (if failed).

**Validates: Requirements 5.1, 5.2, 5.4**

### Property 5: Configuration Defaults

*For any* missing environment variable, the system SHALL use the defined default value (REDIS_HOST=localhost, PORT=3000, WORKER_CONCURRENCY=2, JOB_RETENTION_HOURS=24).

**Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5**

## Error Handling

### API Errors
- Missing videoUrl → HTTP 400: `{ success: false, error: "Video URL is required" }`
- Invalid videoUrl → HTTP 400: `{ success: false, error: "Invalid video URL" }`
- Redis unavailable → HTTP 503: `{ success: false, error: "Service temporarily unavailable" }`

### Worker Errors
- Download failure → Job status: failed, error: "Failed to download video: {reason}"
- Stitching failure → Job status: failed, error: "Failed to stitch video: {reason}"
- All errors trigger webhook notification if webhookUrl provided

### Webhook Errors
- Delivery failure → Retry up to 3 times with exponential backoff
- All retries failed → Log error, job status unchanged

## Testing Strategy

### Unit Tests
- JobService: createJob, getJob
- WebhookService: send with success/failure
- Config: environment variable loading

### Property-Based Tests
Using fast-check for JavaScript property testing:

1. **Job Creation Property Test**
   - Generate random valid URLs
   - Verify 202 response and job in queue

2. **Invalid Input Property Test**
   - Generate invalid/empty URLs
   - Verify 400 response and no job created

3. **Configuration Defaults Property Test**
   - Test with missing env vars
   - Verify defaults applied

### Integration Tests
- Full flow: submit job → worker processes → webhook received
- Redis connection failure handling
- Graceful shutdown behavior
