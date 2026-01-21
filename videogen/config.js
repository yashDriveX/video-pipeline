/**
 * Configuration file for intro/outro video generation
 * Customize text, colors, timing, and content here
 * 
 * Requirements: 10.1, 10.2, 10.3, 10.4
 * - Brand colors readable from config
 * - Timing parameters readable from config
 * - Dynamic vehicle information support
 * - Configuration changes reflected in rendered animation
 */

export const config = {
  // Brand colors (Requirements: 10.1, 2.4)
  brand: {
    primary: '#FF5733',      // DriveX orange - used for accents
    secondary: '#FFFFFF',    // White text color
    accent: '#8B5CF6',       // Purple - used for highlights
    background: '#1a1a1a',   // Dark background
    backgroundDark: '#0d0d0d', // Darker background
    backgroundAlt: '#2d2d2d', // Alt dark background
  },

  // Typography
  fonts: {
    bold: '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
    regular: '/System/Library/Fonts/Supplemental/Arial.ttf',
  },

  // Video settings (Requirements: 9.3)
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
    codec: 'libx264',
    pixelFormat: 'yuv420p',
  },

  // Timing configuration (Requirements: 10.2, 8.1, 8.2)
  timing: {
    intro: {
      duration: 6,                    // Total intro duration (Req 8.1)
      logoScaleUp: 0.5,               // Logo scale animation duration (Req 1.1)
      logoFadeIn: 0.3,                // Logo opacity fade duration
      logoGlowDuration: 0.5,          // Logo glow effect duration
      textRevealDuration: 1,          // Headline typewriter duration (Req 2.1)
      dividerExpandDuration: 0.3,     // Divider line expansion duration (Req 2.2)
      subtitleFadeIn: 0.5,            // Subtitle fade in duration (Req 2.3)
      inspectorSlideIn: 0.6,          // Inspector slide up duration (Req 3.1)
      inspectorFadeIn: 0.4,           // Inspector opacity fade duration
      fadeOutDuration: 0.5,           // Final fade out duration (Req 3.3)
      holdBeforeInspector: 0.5,       // Pause before inspector animation
      holdBeforeFadeOut: 1.8,         // Pause before fade out
      waitAfterLogo: 0.3,             // Pause after logo animation
    },
    outro: {
      duration: 7,                    // Total outro duration (Req 8.2)
      warningFadeIn: 0.3,             // Warning icon fade in duration
      wordStaggerDelay: 0.15,         // Delay between headline words (Req 4.3)
      wordAnimationDuration: 0.3,     // Each word animation duration
      bulletStaggerDelay: 0.3,        // Delay between bullet points (Req 5.3)
      bulletAnimationDuration: 0.4,   // Each bullet slide-in duration
      ctaScaleUp: 0.5,                // CTA button scale animation (Req 6.1)
      ctaPulseSpeed: 0.6,             // CTA pulse animation speed (Req 6.2)
      ctaPulseScale: 1.03,            // CTA pulse max scale
      warningPulseSpeed: 0.5,         // Warning icon pulse speed (Req 4.1)
      warningPulseMinScale: 1.0,      // Warning pulse min scale
      warningPulseMaxScale: 1.1,      // Warning pulse max scale
      inspectorFadeIn: 0.5,           // Inspector fade in duration (Req 7.1)
      socialProofFadeIn: 0.4,         // Social proof text fade in (Req 7.2)
      holdDuration: 2.0,              // Final hold duration
      waitAfterHeadline: 0.3,         // Pause after headline
      waitAfterBullets: 0.3,          // Pause after bullets
    },
  },

  // Intro content (Requirements: 10.3)
  content: {
    intro: {
      headline: '360 * INSPECTION VIDEO',
      subtitle: 'Recorded by DriveX-Certified Inspector',
      // Dynamic content (can be overridden per video)
      dynamic: {
        vehicleInfo: null,      // e.g., "2023 Toyota Camry"
        inspectionDate: null,   // e.g., "January 14, 2026"
        inspectorName: null,    // e.g., "John D."
        location: null,         // e.g., "Austin, TX"
      },
    },
    outro: {
      headlineWords: ['What', 'You', 'Just', 'Saw', 'Is', 'Only Visual'],
      bulletPoints: [
        'Engine Health Analysis',
        'Internal Wear Assessment',
        'Hidden Issues Detection',
      ],
      ctaText: 'GET DETAILED REPORT',
      socialProof: 'Trusted by 10,000+ buyers',
      urgency: 'Report available for 30 days',
      website: 'drivex.com/report',
    },
  },

  // Animation parameters
  animation: {
    // Logo animation (Req 1.1, 1.2)
    logo: {
      initialScale: 0,
      finalScale: 1,
      glowBlur: 20,
      width: 300,
      marginTop: 100,
    },
    // Divider animation (Req 2.2)
    divider: {
      targetWidth: 400,
      height: 4,
    },
    // Inspector animation (Req 3.1, 3.2, 7.1)
    inspector: {
      intro: {
        width: 500,
        startY: 1200,
        endY: 800,
        startScale: 0.9,
        endScale: 1,
      },
      outro: {
        width: 400,
        startX: -300,
        startY: 1400,
        endY: 1200,
      },
    },
    // Bullet points (Req 5.1)
    bullets: {
      startX: -100,
      endX: 0,
      dotSize: 12,
    },
    // CTA button (Req 6.1, 6.3)
    cta: {
      width: 600,
      height: 100,
      borderRadius: 50,
      shadowBlur: 20,
      shadowOffsetY: 8,
    },
    // Warning icon (Req 4.1)
    warning: {
      fontSize: 120,
      marginTop: 100,
    },
    // Text styling
    text: {
      headline: {
        fontSize: 64,
        fontWeight: 700,
      },
      subtitle: {
        fontSize: 36,
        fontWeight: 500,
      },
      outroHeadline: {
        fontSize: 56,
        fontWeight: 700,
      },
      bullet: {
        fontSize: 40,
        fontWeight: 600,
      },
      cta: {
        fontSize: 36,
        fontWeight: 700,
      },
      socialProof: {
        fontSize: 28,
        fontWeight: 500,
      },
    },
  },

  // Quality presets
  presets: {
    '4k': { width: 2160, height: 3840 },
    '1080p': { width: 1080, height: 1920 },
    '720p': { width: 720, height: 1280 },
  },
};

export default config;
