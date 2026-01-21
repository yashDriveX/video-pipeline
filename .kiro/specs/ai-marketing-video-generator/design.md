# Design Document: AI Marketing Video Generator - Intro/Outro Animations

## Overview

This design document details the technical architecture and implementation approach for creating professional intro and outro animations using Motion Canvas. The system will replace the current FFmpeg-based static overlays with dynamic, programmatic animations that leverage Motion Canvas's generator-based animation model, signals for reactive updates, and advanced easing curves for polished motion.

The implementation draws inspiration from Motion Canvas examples, incorporating techniques such as:
- Layout-based component arrangement with flexbox
- Signal-based reactive animations
- Spline paths for smooth movement
- Staggered sequence animations
- Loop-based continuous effects

## Architecture

```mermaid
graph TB
    subgraph "Motion Canvas Project"
        A[project.ts] --> B[intro-scene.ts]
        A --> C[outro-scene.ts]
        B --> D[Components]
        C --> D
        D --> E[LogoAnimation]
        D --> F[TextReveal]
        D --> G[InspectorImage]
        D --> H[CTAButton]
        D --> I[BulletPoints]
    end
    
    subgraph "Configuration"
        J[config.js] --> B
        J --> C
    end
    
    subgraph "Assets"
        K[logo.png] --> B
        K --> C
        L[image.png] --> B
        L --> C
    end
    
    subgraph "Output"
        B --> M[intro.mp4]
        C --> N[outro.mp4]
        M --> O[FFmpeg Concat]
        N --> O
        P[inspection-video.mp4] --> O
        O --> Q[final-video.mp4]
    end
```

## Components and Interfaces

### Scene Structure

Each scene follows the Motion Canvas pattern of generator functions that yield animation instructions:

```typescript
// Scene signature
export default makeScene2D(function* (view) {
  // 1. Create refs for all animated elements
  const logo = createRef<Img>();
  const headline = createRef<Txt>();
  
  // 2. Add elements to view with initial state
  view.add(
    <Layout layout direction="column" alignItems="center">
      <Img ref={logo} src={logoImg} opacity={0} scale={0} />
      <Txt ref={headline} text="" fill="white" />
    </Layout>
  );
  
  // 3. Yield animation sequences
  yield* logo().scale(1, 0.5, easeOutBack);
  yield* headline().text("HEADLINE", 1);
});
```

### Intro Scene Components

#### 1. Logo Animation Component
```typescript
interface LogoAnimationProps {
  logoRef: Reference<Img>;
  duration: number;
  glowColor: string;
}

// Animation sequence
yield* all(
  logo().scale(1, 0.5, easeOutBack),
  logo().opacity(1, 0.3),
  logo().shadowColor(glowColor, 0.5),
  logo().shadowBlur(20, 0.5)
);
```

#### 2. Text Reveal Component
```typescript
interface TextRevealProps {
  textRef: Reference<Txt>;
  content: string;
  typingDuration: number;
}

// Typewriter effect using text() signal
yield* headline().text(content, typingDuration);
```

#### 3. Divider Animation
```typescript
interface DividerProps {
  dividerRef: Reference<Rect>;
  targetWidth: number;
  duration: number;
}

// Center-outward expansion
yield* divider().width(targetWidth, duration, easeOutCubic);
```

#### 4. Inspector Image Animation
```typescript
interface InspectorAnimationProps {
  inspectorRef: Reference<Img>;
  startY: number;
  endY: number;
  duration: number;
}

// Slide up with scale
yield* all(
  inspector().y(endY, duration, easeOutCubic),
  inspector().scale(1, duration),
  inspector().opacity(1, duration * 0.5)
);
```

### Outro Scene Components

#### 1. Warning Icon Pulse
```typescript
// Continuous pulse using loop()
yield loop(() => 
  warningIcon().scale(1.1, 0.5).to(1.0, 0.5)
);
```

#### 2. Staggered Word Reveal
```typescript
interface WordRevealProps {
  words: string[];
  wordRefs: Reference<Txt>[];
  staggerDelay: number;
}

// Staggered appearance
yield* sequence(
  staggerDelay,
  ...wordRefs.map(ref => appear(ref()))
);
```

#### 3. Bullet Points Animation
```typescript
interface BulletPointsProps {
  bullets: string[];
  bulletRefs: Reference<Layout>[];
  slideDistance: number;
  staggerDelay: number;
}

// Sequential slide-in from left
yield* sequence(
  staggerDelay,
  ...bulletRefs.map(ref => all(
    ref().x(0, 0.4, easeOutCubic),
    ref().opacity(1, 0.3)
  ))
);
```

#### 4. CTA Button Animation
```typescript
interface CTAButtonProps {
  buttonRef: Reference<Rect>;
  textRef: Reference<Txt>;
  backgroundColor: string;
}

// Scale up with easeOutBack
yield* button().scale(1, 0.5, easeOutBack);

// Start continuous pulse (non-blocking)
yield loop(() =>
  button().scale(1.02, 0.8).to(1.0, 0.8)
);
```

## Data Models

### Configuration Interface
```typescript
interface AnimationConfig {
  brand: {
    primary: string;      // #FF5733
    secondary: string;    // #2d2d2d
    accent: string;       // #8B5CF6
    background: string;   // #1a1a1a
  };
  timing: {
    intro: {
      duration: number;           // 6
      logoFadeIn: number;         // 0.5
      textRevealDuration: number; // 1
      inspectorSlideIn: number;   // 0.6
    };
    outro: {
      duration: number;           // 7
      wordStaggerDelay: number;   // 0.15
      bulletStaggerDelay: number; // 0.3
      ctaPulseSpeed: number;      // 0.8
    };
  };
  content: {
    intro: {
      headline: string[];
      subtitle: string;
      certifiedBy: string;
    };
    outro: {
      headline: string[];
      bulletPoints: string[];
      ctaText: string;
      socialProof: string;
    };
  };
  video: {
    width: number;   // 1080
    height: number;  // 1920
    fps: number;     // 30
  };
}
```

### Vehicle Information Interface
```typescript
interface VehicleInfo {
  make: string;
  model: string;
  year: number;
  mileage: number;
  inspectionDate?: string;
  inspectorName?: string;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Animation Interpolation Correctness

*For any* animated property (scale, opacity, position, etc.) with a specified easing function and duration, the value at any time t ∈ [0, duration] SHALL equal the easing function applied to t/duration, interpolated between the start and end values.

**Validates: Requirements 1.1, 2.3, 3.1, 3.2, 6.1, 7.1**

### Property 2: Loop Animation Continuity

*For any* looping animation with specified min and max values, the animated property SHALL continuously oscillate between min and max values without interruption for the duration of the scene.

**Validates: Requirements 4.1, 6.2**

### Property 3: Sequential Animation Ordering

*For any* sequence of staggered animations with delay d, the n-th element SHALL begin animating at time (n-1) * d after the sequence starts, and no element SHALL begin before its predecessor.

**Validates: Requirements 2.1, 4.2, 5.1**

### Property 4: Configuration Binding Consistency

*For any* configuration value (color, timing, text content), the rendered animation SHALL reflect that exact value, and changing the configuration SHALL produce a corresponding change in the output.

**Validates: Requirements 9.2, 9.3, 10.3, 10.4**

## Error Handling

### Asset Loading Errors
- IF an image asset fails to load, THEN the scene SHALL display a placeholder rectangle with the brand background color
- IF a font fails to load, THEN the scene SHALL fall back to system sans-serif font

### Configuration Errors
- IF a required configuration value is missing, THEN the system SHALL use default values from the config template
- IF a color value is invalid, THEN the system SHALL fall back to white (#FFFFFF)

### Animation Timing Errors
- IF animation duration exceeds scene duration, THEN the animation SHALL be truncated to fit
- IF negative duration is specified, THEN the system SHALL use absolute value

### Export Errors
- IF video export fails, THEN the system SHALL retry up to 3 times with exponential backoff
- IF export still fails, THEN the system SHALL output image sequence as fallback

## Testing Strategy

### Unit Tests
Unit tests verify specific examples and edge cases:

1. **Configuration Loading Tests**
   - Verify config.js values are correctly parsed
   - Test default value fallbacks
   - Test invalid value handling

2. **Component Rendering Tests**
   - Verify each component renders without errors
   - Test component positioning calculations
   - Test text content rendering

3. **Asset Loading Tests**
   - Verify PNG images load correctly
   - Test missing asset fallback behavior

### Property-Based Tests

Property-based testing validates universal properties across many generated inputs. Each property test runs minimum 100 iterations.

**Testing Framework**: fast-check (TypeScript property-based testing library)

1. **Animation Interpolation Property Test**
   - **Feature: ai-marketing-video-generator, Property 1: Animation Interpolation Correctness**
   - Generate random start/end values, durations, and time points
   - Verify interpolated value matches easing function output

2. **Loop Animation Property Test**
   - **Feature: ai-marketing-video-generator, Property 2: Loop Animation Continuity**
   - Generate random min/max values and sample times
   - Verify value always within [min, max] range

3. **Sequential Animation Property Test**
   - **Feature: ai-marketing-video-generator, Property 3: Sequential Animation Ordering**
   - Generate random number of elements and delay values
   - Verify start times follow expected pattern

4. **Configuration Binding Property Test**
   - **Feature: ai-marketing-video-generator, Property 4: Configuration Binding Consistency**
   - Generate random configuration values
   - Verify rendered output matches configuration

### Integration Tests
- Test full intro scene renders to completion
- Test full outro scene renders to completion
- Test FFmpeg concatenation produces valid output
- Test end-to-end pipeline with sample video
