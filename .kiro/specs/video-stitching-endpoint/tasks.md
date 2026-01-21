# Implementation Plan: Video Stitching Endpoint

## Overview

This implementation plan transforms the design into actionable coding tasks. The approach builds incrementally from static asset generation to the full API endpoint, with property-based tests validating correctness at each stage.

## Tasks

- [x] 1. Set up project structure and dependencies
  - [x] 1.1 Create assets/videos directory for static segments
    - Create directory structure for pre-generated videos
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [x] 1.2 Add Express.js and required dependencies
    - Install express, fluent-ffmpeg dependencies
    - Update package.json with new scripts
    - _Requirements: 5.1_
  
  - [x] 1.3 Create stitching configuration file
    - Create src/stitching-config.js with paths, video specs, server settings
    - Define defaults for all configuration values
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 2. Generate static video segments
  - [x] 2.1 Create splash video generation script
    - Create src/generate-splash.js using Motion Canvas or FFmpeg
    - Generate splash.mp4 with branded content and audio
    - Output to assets/videos/splash.mp4
    - _Requirements: 6.1, 6.4, 7.1, 7.2, 7.3, 7.4_
  
  - [x] 2.2 Create intro video generation script
    - Create src/generate-static-intro.js using existing intro scene
    - Generate intro.mp4 with audio from assets/music
    - Output to assets/videos/intro.mp4
    - _Requirements: 6.2, 6.4, 7.1, 7.2, 7.3, 7.4_
  
  - [x] 2.3 Create outro video generation script
    - Create src/generate-static-outro.js using existing outro scene
    - Generate outro.mp4 with audio from assets/music
    - Output to assets/videos/outro.mp4
    - _Requirements: 6.3, 6.4, 7.1, 7.2, 7.3, 7.4_
  
  - [ ]* 2.4 Write property test for video format consistency
    - **Property 4: Video Format Consistency**
    - **Validates: Requirements 6.5, 7.1, 7.2, 7.3, 7.4**

- [ ] 3. Checkpoint - Verify static segments are generated
  - Ensure all tests pass, ask the user if questions arise.
  - Verify splash.mp4, intro.mp4, outro.mp4 exist with correct format

- [x] 4. Implement video download functionality
  - [x] 4.1 Create VideoDownloader module
    - Create src/services/video-downloader.js
    - Implement download() for HTTP/HTTPS URLs
    - Implement copy for local file paths
    - Implement isRemoteUrl() helper
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [ ]* 4.2 Write property test for video download
    - **Property 1: Video Download Correctness**
    - **Validates: Requirements 1.1, 1.2, 1.3**
  
  - [x] 4.3 Implement error handling for download failures
    - Handle invalid URLs, timeouts, network errors
    - Return descriptive error messages
    - _Requirements: 1.4, 1.5, 8.1_

- [x] 5. Implement video validation and re-encoding
  - [x] 5.1 Create VideoValidator module
    - Create src/services/video-validator.js
    - Implement validate() to extract video info using ffprobe
    - Implement needsReencode() to check format compatibility
    - _Requirements: 7.5_
  
  - [x] 5.2 Create VideoStitcher module with re-encoding
    - Create src/services/video-stitcher.js
    - Implement reencode() to normalize video format
    - Use H.264, AAC, 1080x1920, 30fps as target
    - _Requirements: 7.5_
  
  - [ ]* 5.3 Write property test for re-encoding normalization
    - **Property 5: Re-encoding Normalization**
    - **Validates: Requirements 7.5**

- [-] 6. Implement video stitching with audio preservation
  - [x] 6.1 Implement concatenate() in VideoStitcher
    - Use FFmpeg concat demuxer for seamless joining
    - Preserve audio tracks from all segments
    - Ensure correct segment order: splash → intro → user → outro
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ]* 6.2 Write property test for segment ordering
    - **Property 2: Segment Ordering and Completeness**
    - **Validates: Requirements 3.1, 3.2, 3.3**
  
  - [ ]* 6.3 Write property test for audio preservation
    - **Property 3: Audio Preservation**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

- [ ] 7. Checkpoint - Verify stitching works correctly
  - Ensure all tests pass, ask the user if questions arise.
  - Test stitching with sample video manually

- [x] 8. Implement VideoStitchingService
  - [x] 8.1 Create VideoStitchingService
    - Create src/services/video-stitching-service.js
    - Orchestrate download → validate → reencode → stitch flow
    - Handle all error scenarios
    - _Requirements: 2.4, 2.5, 8.2, 8.3, 8.4_
  
  - [x] 8.2 Implement temporary file cleanup
    - Clean up temp files in finally block
    - Handle cleanup on success and failure
    - _Requirements: 8.5_
  
  - [ ]* 8.3 Write property test for cleanup
    - **Property 6: Temporary File Cleanup**
    - **Validates: Requirements 8.5**

- [x] 9. Implement API endpoint
  - [x] 9.1 Create Express server with stitch endpoint
    - Create src/server.js with Express app
    - Implement POST /api/stitch endpoint
    - Parse request body for videoUrl
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 9.2 Implement synchronous response handling
    - Return stitched video path on success
    - Return appropriate HTTP status codes
    - Handle request timeout configuration
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ]* 9.3 Write property test for configuration defaults
    - **Property 7: Configuration Defaults**
    - **Validates: Requirements 9.5**

- [x] 10. Final checkpoint - End-to-end verification
  - Ensure all tests pass, ask the user if questions arise.
  - Test complete flow with real video URL
  - Verify final output video quality and audio

## Notes

- Tasks marked with `*` are optional property-based tests that can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation of the implementation
- Property tests validate universal correctness properties using fast-check
- Unit tests validate specific examples and edge cases
- The implementation uses JavaScript/Node.js to match the existing codebase
a,