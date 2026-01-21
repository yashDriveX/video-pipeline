# Requirements Document

## Introduction

This document specifies the requirements for converting the synchronous video stitching API to an asynchronous job-based architecture. The system uses Redis as a message broker with BullMQ workers to process video stitching jobs, enabling the API to respond within API Gateway's 29-second timeout while handling long-running video processing in the background.

## Glossary

- **Job_Queue**: A BullMQ queue backed by Redis that holds pending video stitching jobs
- **Worker**: A background process that consumes jobs from the queue and performs video stitching
- **Job_ID**: A unique identifier (UUID) returned to the client for tracking job status
- **Job_Status**: The current state of a job (pending, processing, completed, failed)
- **Redis_Broker**: Redis instance acting as the message broker for job queues
- **Webhook_URL**: Optional client-provided URL for receiving job completion notifications
- **Morgan**: HTTP request logger middleware for Express

## Requirements

### Requirement 1: Async Job Submission

**User Story:** As an API consumer, I want to submit a video stitching request and receive a job ID immediately, so that the API responds within the 29-second timeout.

#### Acceptance Criteria

1. WHEN a valid video URL is submitted to POST /api/stitch, THE API SHALL return a job ID within 5 seconds
2. WHEN a job is created, THE API SHALL return HTTP 202 (Accepted) with the job ID
3. THE API SHALL enqueue the job to the Job_Queue for background processing
4. IF the video URL is missing or invalid, THEN THE API SHALL return HTTP 400 with error message

### Requirement 2: Worker Processing

**User Story:** As a system operator, I want background workers to process video stitching jobs, so that the API remains responsive.

#### Acceptance Criteria

1. THE Worker SHALL consume jobs from the Job_Queue in FIFO order
2. WHEN processing a job, THE Worker SHALL download, validate, re-encode (if needed), and stitch the video
3. WHEN processing completes, THE Worker SHALL update job status to "completed" with output path
4. IF processing fails, THEN THE Worker SHALL update job status to "failed" with error message
5. THE Worker SHALL update job progress during processing stages

### Requirement 3: Redis Connection Management

**User Story:** As a developer, I want robust Redis connection handling, so that the system recovers from connection issues.

#### Acceptance Criteria

1. THE System SHALL connect to Redis using configurable host, port, and password
2. WHEN Redis connection fails, THE System SHALL retry with exponential backoff
3. WHEN Redis is unavailable, THE API SHALL return HTTP 503 (Service Unavailable)
4. THE System SHALL use connection pooling for efficient Redis usage

### Requirement 4: Request Logging

**User Story:** As a developer, I want HTTP request logging, so that I can monitor and debug API usage.

#### Acceptance Criteria

1. THE API SHALL log all HTTP requests using Morgan middleware
2. THE API SHALL log request method, URL, status code, and response time
3. WHEN in production, THE API SHALL use combined log format
4. WHEN in development, THE API SHALL use dev log format

### Requirement 5: Webhook Notifications

**User Story:** As an API consumer, I want to receive a webhook notification when my job completes, so that I don't need to poll.

#### Acceptance Criteria

1. WHEN a webhookUrl is provided in the request, THE System SHALL store it with the job
2. WHEN the job completes or fails, THE Worker SHALL POST the result to the webhook URL
3. IF the webhook delivery fails, THEN THE Worker SHALL retry up to 3 times
4. THE webhook payload SHALL include jobId, status, outputUrl (if completed), and error (if failed)

### Requirement 6: Job Cleanup

**User Story:** As a system operator, I want completed jobs to be cleaned up, so that Redis memory is managed efficiently.

#### Acceptance Criteria

1. THE System SHALL retain completed job data for a configurable duration (default: 24 hours)
2. THE System SHALL retain failed job data for a configurable duration (default: 7 days)
3. WHEN retention period expires, THE System SHALL automatically remove job data from Redis

### Requirement 7: Graceful Shutdown

**User Story:** As a system operator, I want workers to shut down gracefully, so that in-progress jobs are not lost.

#### Acceptance Criteria

1. WHEN a shutdown signal is received, THE Worker SHALL stop accepting new jobs
2. THE Worker SHALL complete any in-progress job before shutting down
3. THE Worker SHALL have a configurable shutdown timeout (default: 30 seconds)
4. IF shutdown timeout is exceeded, THEN THE Worker SHALL force terminate and the job SHALL be retried

### Requirement 8: Configuration

**User Story:** As a developer, I want all settings to be configurable via environment variables, so that I can deploy to different environments.

#### Acceptance Criteria

1. THE System SHALL read Redis connection from REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
2. THE System SHALL read server port from PORT (default: 3000)
3. THE System SHALL read worker concurrency from WORKER_CONCURRENCY (default: 2)
4. THE System SHALL read job retention from JOB_RETENTION_HOURS (default: 24)
5. WHEN environment variables are missing, THE System SHALL use sensible defaults
