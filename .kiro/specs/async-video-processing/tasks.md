# Implementation Plan: Async Video Processing

## Overview

Convert synchronous video stitching API to async job-based architecture using Redis/BullMQ. Minimal changes, reusing existing video processing logic.

## Tasks

- [x] 1. Add dependencies and update configuration
  - [x] 1.1 Install BullMQ, ioredis, morgan packages
    - Add bullmq, ioredis, morgan to package.json
    - _Requirements: 1.3, 3.1, 4.1_
  
  - [x] 1.2 Update server/config.js with Redis and worker settings
    - Add redis config (host, port, password from env)
    - Add worker config (concurrency from env)
    - Add job retention config
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 2. Create Redis connection module
  - [x] 2.1 Create server/services/redis-connection.js
    - Export shared Redis connection for BullMQ
    - Handle connection errors gracefully
    - _Requirements: 3.1, 3.2, 3.4_

- [x] 3. Create job service
  - [x] 3.1 Create server/services/job-service.js
    - Create BullMQ queue instance
    - Implement createJob(videoUrl, webhookUrl) → jobId
    - Configure job retention settings
    - _Requirements: 1.2, 1.3, 6.1, 6.2_
  
  - [ ]* 3.2 Write property test for job creation
    - **Property 1: Job Creation Round-Trip**
    - **Validates: Requirements 1.2, 1.3**

- [x] 4. Create webhook service
  - [x] 4.1 Create server/services/webhook-service.js
    - Implement send(url, payload) with retry logic
    - Use fetch with 3 retries and exponential backoff
    - _Requirements: 5.2, 5.3, 5.4_

- [x] 5. Create worker process
  - [x] 5.1 Create server/worker.js
    - Create BullMQ worker consuming from queue
    - Call existing videoStitchingService.stitch()
    - Update job progress during processing
    - Send webhook on completion/failure
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.2_
  
  - [x] 5.2 Implement graceful shutdown
    - Handle SIGTERM/SIGINT signals
    - Complete in-progress jobs before exit
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [-] 6. Update API endpoint
  - [x] 6.1 Update server/index.js for async flow
    - Add Morgan middleware for logging
    - Modify POST /api/stitch to return jobId (HTTP 202)
    - Accept optional webhookUrl in request body
    - Handle Redis unavailable (HTTP 503)
    - _Requirements: 1.1, 1.2, 1.4, 3.3, 4.1, 4.2, 4.3, 4.4_
  
  - [ ]* 6.2 Write property test for invalid input rejection
    - **Property 2: Invalid Input Rejection**
    - **Validates: Requirements 1.4**

- [x] 7. Add npm scripts
  - [x] 7.1 Update package.json with worker script
    - Add "worker" script to start worker process
    - Add "start:all" to run server and worker
    - _Requirements: 2.1_

- [x] 8. Checkpoint - Verify async flow works
  - Test: POST /api/stitch returns jobId
  - Test: Worker processes job and sends webhook
  - Ensure all tests pass

## Notes

- Tasks marked with `*` are optional property-based tests
- Reuses existing videoStitchingService for actual video processing
- BullMQ handles job retries, retention, and FIFO ordering automatically
- Worker runs as separate process for scalability
