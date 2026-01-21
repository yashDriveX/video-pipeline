# Design Document: Video Stitching Endpoint

## Overview

This design document details the technical architecture for a synchronous video stitching API endpoint. The system downloads a user-provided video and concatenates it with pre-generated static splash, intro, and outro segments using FFmpeg. Each segment retains its original audio track, and the final video follows the order: splash → intro → user video → outro.

The implementation leverages the existing Motion Canvas infrastructure for generating static segments and FFmpeg for video concatenation with audio preservation.

## Architecture

```mermaid
graph TB
    subgraph "API Layer"
        A[Express Server] --> B[POST /api/stitch]
        B --> C[VideoStitchingService]
    end
    
    subgraph "Video Processing"
        C --> D[VideoDownloader]
        C --> E[VideoValidator]
        C --> F[VideoStitcher]
        D --> G[Temp Storage]
        F --> H[FFmpeg Concat]
    end
    
    subgraph "Static Assets"
        I[splash.mp4] --> F
        J[intro.mp4] --> F
        K[outro.mp4] --> F
    end
    
    subgraph "Generation Scripts"
        L[generate-splash.js] --> I
        M[generate-intro.js] --> J
        N[generate-outro.js] --> K
    end
    
    subgraph "Output"
        H --> O[stitched-video.mp4]
        O --> P[API Response]
    end
```

## Components and Interfaces

### API Endpoint

```typescript
// POST /api/stitch
interface StitchRequest {
  videoUrl: string;           // URL or local path to user video
  outputFilename?: string;    // Optional custom output filename
}

interface StitchResponse {
  success: boolean;
  outputPath?: string;        // Path to stitched video on success
  error?: string;             // Error message on failure
  duration?: number;          // Processing time in milliseconds
}
```

### VideoStitchingService

```typescript
interface VideoStitchingService {
  stitch(videoUrl: string, options?: StitchOptions): Promise<StitchResult>;
}

interface StitchOptions {
  outputFilename?: string;
  outputDir?: string;
  cleanupTemp?: boolean;
}

interface StitchResult {
  success: boolean;
  outputPath?: string;
  error?: string;
  processingTime: number;
}
```

### VideoDownloader

```typescript
interface VideoDownloader {
  download(url: string, destPath: string): Promise<string>;
  isRemoteUrl(url: string): boolean;
}
```

### VideoValidator

```typescript
interface VideoValidator {
  validate(videoPath: string): Promise<VideoInfo>;
  needsReencode(videoInfo: VideoInfo): boolean;
}

interface VideoInfo {
  width: number;
  height: number;
  fps: number;
  codec: string;
  audioCodec: string;
  duration: number;
}
```

### VideoStitcher

```typescript
interface VideoStitcher {
  concatenate(videos: string[], outputPath: string): Promise<string>;
  reencode(inputPath: string, outputPath: string): Promise<string>;
}
```

### Configuration

```typescript
interface StitchingConfig {
  paths: {
    splash: string;           // Default: 'assets/videos/splash.mp4'
    intro: string;            // Default: 'assets/videos/intro.mp4'
    outro: string;            // Default: 'assets/videos/outro.mp4'
    tempDir: string;          // Default: 'temp'
    outputDir: string;        // Default: 'output'
  };
  video: {
    width: number;            // Default: 1080
    height: number;           // Default: 1920
    fps: number;              // Default: 30
    videoCodec: string;       // Default: 'libx264'
    audioCodec: string;       // Default: 'aac'
  };
  server: {
    port: number;             // Default: 3000
    timeout: number;          // Default: 300000 (5 minutes)
  };
}
```

## Data Models

### Video Segment Model

```typescript
interface VideoSegment {
  name: 'splash' | 'intro' | 'user' | 'outro';
  path: string;
  hasAudio: boolean;
  duration?: number;
}
```

### Processing State

```typescript
interface ProcessingState {
  requestId: string;
  status: 'downloading' | 'validating' | 'reencoding' | 'stitching' | 'complete' | 'error';
  startTime: number;
  segments: VideoSegment[];
  error?: string;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Video Download Correctness

*For any* valid video source (HTTP URL, HTTPS URL, or local file path), the VideoDownloader SHALL successfully retrieve the video and store it at the specified temporary location, and the downloaded file SHALL be identical to the source.

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Segment Ordering and Completeness

*For any* stitching operation with four video segments (splash, intro, user, outro), the output video SHALL contain all four segments in exactly the order: splash → intro → user → outro, and the total duration SHALL equal the sum of individual segment durations.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 3: Audio Preservation

*For any* video segment with an audio track, the stitched output SHALL preserve that audio track, and the total audio duration SHALL equal the total video duration with no gaps or overlaps between segments.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

### Property 4: Video Format Consistency

*For any* pre-generated video (splash, intro, outro), it SHALL conform to the standard format: H.264 video codec, AAC audio codec, 1080x1920 resolution, and 30 fps frame rate.

**Validates: Requirements 6.5, 7.1, 7.2, 7.3, 7.4**

### Property 5: Re-encoding Normalization

*For any* user video with non-standard specifications (different resolution, codec, or frame rate), the VideoStitcher SHALL re-encode it to match the standard format before concatenation, and the re-encoded video SHALL be playable and have the correct specifications.

**Validates: Requirements 7.5**

### Property 6: Temporary File Cleanup

*For any* processing operation (successful or failed), all temporary files created during processing SHALL be removed after the operation completes.

**Validates: Requirements 8.5**

### Property 7: Configuration Defaults

*For any* missing configuration value, the system SHALL use the defined default value, and the system SHALL function correctly with all defaults.

**Validates: Requirements 9.5**

## Error Handling

### Download Errors
- IF the video URL is invalid or unreachable, THEN return HTTP 400 with message "Failed to download video: {reason}"
- IF the URL is empty or missing, THEN return HTTP 400 with message "Video URL is required"
- IF the download times out, THEN return HTTP 400 with message "Failed to download video: timeout"

### Validation Errors
- IF the downloaded file is not a valid video, THEN return HTTP 400 with message "Unsupported video format: {format}"
- IF the video file is corrupted, THEN return HTTP 400 with message "Invalid video file"

### Segment Errors
- IF splash.mp4 is missing, THEN return HTTP 500 with message "Missing required segment: splash"
- IF intro.mp4 is missing, THEN return HTTP 500 with message "Missing required segment: intro"
- IF outro.mp4 is missing, THEN return HTTP 500 with message "Missing required segment: outro"

### Stitching Errors
- IF FFmpeg concatenation fails, THEN return HTTP 500 with message "Failed to stitch video: {reason}"
- IF re-encoding fails, THEN return HTTP 500 with message "Failed to re-encode video: {reason}"
- IF disk space is insufficient, THEN return HTTP 500 with message "Insufficient disk space"

### Cleanup
- All temporary files SHALL be cleaned up in a finally block
- Cleanup failures SHALL be logged but not returned to the client

## Testing Strategy

### Unit Tests

Unit tests verify specific examples and edge cases:

1. **VideoDownloader Tests**
   - Test HTTP URL download
   - Test HTTPS URL download
   - Test local file copy
   - Test invalid URL handling
   - Test timeout handling

2. **VideoValidator Tests**
   - Test valid video detection
   - Test invalid file handling
   - Test format detection (H.264, AAC, etc.)
   - Test resolution detection

3. **VideoStitcher Tests**
   - Test concatenation with matching formats
   - Test re-encoding trigger conditions
   - Test FFmpeg command generation

4. **API Endpoint Tests**
   - Test successful stitch request
   - Test missing URL error
   - Test missing segment error
   - Test response format

### Property-Based Tests

Property-based testing validates universal properties across many generated inputs. Each property test runs minimum 100 iterations.

**Testing Framework**: fast-check (JavaScript/TypeScript property-based testing library)

1. **Video Download Property Test**
   - **Feature: video-stitching-endpoint, Property 1: Video Download Correctness**
   - Generate random valid URLs and local paths
   - Verify downloaded file matches source

2. **Segment Ordering Property Test**
   - **Feature: video-stitching-endpoint, Property 2: Segment Ordering and Completeness**
   - Generate random video durations
   - Verify output duration equals sum of inputs
   - Verify segment order is preserved

3. **Audio Preservation Property Test**
   - **Feature: video-stitching-endpoint, Property 3: Audio Preservation**
   - Generate videos with various audio configurations
   - Verify audio tracks are preserved in output

4. **Video Format Property Test**
   - **Feature: video-stitching-endpoint, Property 4: Video Format Consistency**
   - Verify all pre-generated videos match standard format

5. **Re-encoding Property Test**
   - **Feature: video-stitching-endpoint, Property 5: Re-encoding Normalization**
   - Generate videos with non-standard specs
   - Verify re-encoded output matches standard format

6. **Cleanup Property Test**
   - **Feature: video-stitching-endpoint, Property 6: Temporary File Cleanup**
   - Run operations and verify temp directory is clean after

7. **Configuration Defaults Property Test**
   - **Feature: video-stitching-endpoint, Property 7: Configuration Defaults**
   - Test with missing config values
   - Verify defaults are applied correctly

### Integration Tests

- Test full endpoint flow with real video files
- Test error scenarios end-to-end
- Test concurrent requests
- Test large video handling

