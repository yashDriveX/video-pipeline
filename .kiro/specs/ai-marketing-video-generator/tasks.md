# Implementation Plan: AI Marketing Video Generator - Intro/Outro Animations

## Overview

This implementation plan transforms the design into actionable coding tasks. The approach is incremental, building from core utilities to complete scenes, with property-based tests validating correctness at each stage.

## Tasks

- [x] 1. Fix TypeScript/JSX configuration for Motion Canvas
  - Update tsconfig.json to support JSX with Motion Canvas
  - Ensure vite.config.ts is properly configured
  - Verify Motion Canvas dependencies are installed
  - _Requirements: 9.1, 9.4_

- [x] 2. Create animation utility functions
  - [x] 2.1 Create utilities/appear.ts with fade-in helper
    - Implement `appear(node)` function that animates opacity from 0 to 1
    - Support configurable duration parameter
    - _Requirements: 3.3, 7.1_
  
  - [x] 2.2 Create utilities/easing.ts with custom easing curves
    - Export easeOutBack, easeOutCubic, easeInOutExpo curves
    - Ensure compatibility with Motion Canvas animation system
    - _Requirements: 1.1, 3.1, 6.1_
  
  - [ ]* 2.3 Write property test for animation interpolation
    - **Property 1: Animation Interpolation Correctness**
    - **Validates: Requirements 1.1, 2.3, 3.1, 3.2, 6.1, 7.1**

- [x] 3. Implement intro scene components
  - [x] 3.1 Create intro-scene.ts with scene structure
    - Set up makeScene2D with 1080x1920 viewport
    - Create refs for logo, headline, subtitle, divider, inspector
    - Add Layout container with proper positioning
    - _Requirements: 1.3, 2.4, 8.1_
  
  - [x] 3.2 Implement logo animation sequence
    - Animate logo scale from 0 to 1 with easeOutBack over 0.5s
    - Add orange glow effect using shadowColor and shadowBlur
    - Position logo at top-center of frame
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [x] 3.3 Implement text reveal animation
    - Create typewriter effect for headline using text() signal
    - Animate divider line expanding from center
    - Fade in subtitle text after divider completes
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [x] 3.4 Implement inspector image animation
    - Slide inspector image up from below frame
    - Apply simultaneous scale animation from 0.9 to 1.0
    - Use easeOutCubic for smooth deceleration
    - _Requirements: 3.1, 3.2_
  
  - [x] 3.5 Implement intro fade-out sequence
    - Fade out all elements simultaneously over 0.5s
    - Ensure total scene duration is 6 seconds
    - _Requirements: 3.3, 8.1_

- [ ] 4. Checkpoint - Verify intro scene renders correctly
  - Ensure all tests pass, ask the user if questions arise.
  - Run Motion Canvas preview to verify animations
  - Export intro scene to verify video output

- [x] 5. Implement outro scene components
  - [x] 5.1 Create outro-scene.ts with scene structure
    - Set up makeScene2D with 1080x1920 viewport
    - Create refs for warning icon, headline words, bullets, CTA, inspector
    - Add Layout containers for content organization
    - _Requirements: 8.2_
  
  - [x] 5.2 Implement warning icon pulse animation
    - Create pulsing scale animation between 1.0 and 1.1
    - Use loop() for continuous animation
    - Position warning icon at top of content area
    - _Requirements: 4.1_
  
  - [ ]* 5.3 Write property test for loop animation
    - **Property 2: Loop Animation Continuity**
    - **Validates: Requirements 4.1, 6.2**
  
  - [x] 5.4 Implement staggered headline reveal
    - Split headline into individual word components
    - Use sequence() with 0.15s delays between words
    - Apply fade-in and slight y-offset animation per word
    - _Requirements: 4.2, 4.3_
  
  - [ ]* 5.5 Write property test for sequential animation
    - **Property 3: Sequential Animation Ordering**
    - **Validates: Requirements 2.1, 4.2, 5.1**
  
  - [x] 5.6 Implement bullet points animation
    - Create three bullet point Layout components
    - Animate slide-in from left with sequence() and 0.3s delays
    - Apply purple highlight effect on appearance
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [x] 5.7 Implement CTA button animation
    - Scale button from 0 to 1 with easeOutBack
    - Start continuous pulse loop after initial animation
    - Display "GET DETAILED REPORT" with orange background
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [x] 5.8 Implement inspector and social proof
    - Fade in inspector image from bottom
    - Position on left side of frame
    - Add social proof text with fade-in after CTA
    - _Requirements: 7.1, 7.2, 7.3_

- [ ] 6. Checkpoint - Verify outro scene renders correctly
  - Ensure all tests pass, ask the user if questions arise.
  - Run Motion Canvas preview to verify animations
  - Export outro scene to verify video output

- [x] 7. Integrate configuration system
  - [x] 7.1 Update config.js with animation parameters
    - Add timing configuration for all animation durations
    - Add content configuration for text strings
    - Ensure brand colors are properly exported
    - _Requirements: 10.1, 10.2_
  
  - [x] 7.2 Connect scenes to configuration
    - Import config values into intro-scene.ts
    - Import config values into outro-scene.ts
    - Replace hardcoded values with config references
    - _Requirements: 10.3, 10.4_
  
  - [ ]* 7.3 Write property test for configuration binding
    - **Property 4: Configuration Binding Consistency**
    - **Validates: Requirements 9.2, 9.3, 10.3, 10.4**

- [x] 8. Update video generation pipeline
  - [x] 8.1 Create Motion Canvas render script
    - Add npm script to render intro scene to video
    - Add npm script to render outro scene to video
    - Configure output format compatible with FFmpeg
    - _Requirements: 9.4_
  
  - [x] 8.2 Update generate.js to use Motion Canvas output
    - Modify createIntro() to use rendered intro video
    - Modify createOutro() to use rendered outro video
    - Ensure FFmpeg concatenation works with new videos
    - _Requirements: 9.4_

- [x] 9. Final checkpoint - End-to-end verification
  - Ensure all tests pass, ask the user if questions arise.
  - Run complete video generation pipeline
  - Verify final output video quality and timing

## Notes

- Tasks marked with `*` are optional property-based tests that can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation of the implementation
- Property tests validate universal correctness properties using fast-check
- Unit tests validate specific examples and edge cases
- The implementation uses TypeScript throughout for type safety
