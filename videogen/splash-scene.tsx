import { makeScene2D, Img, Txt, Rect, Layout } from '@motion-canvas/2d';
import { all, createRef, waitFor, easeInOutCubic } from '@motion-canvas/core';
import splashImg from '../assets/splash.png';
// Intro icons
import engineIcon from '../assets/intro/engine.png';
import electricalIcon from '../assets/intro/electrical.png';
import tyresIcon from '../assets/intro/tyres.png';
import brakesIcon from '../assets/intro/brakes.png';
import paintIcon from '../assets/intro/paint.png';
import { easeOutCubic } from './utilities/easing';
import { config } from './config';

/**
 * Splash Scene - DriveX Loading & Intro Combined
 * 1080x1920 vertical format
 */
export default makeScene2D(function* (view) {
  const { brand } = config;

  // Pure black background
  view.fill('#000000');

  // Create refs
  const splashImage = createRef<Img>();
  const progressTrack = createRef<Rect>();
  const progressFill = createRef<Rect>();
  const headline = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const taglineText = createRef<Txt>();
  const iconRow = createRef<Layout>();

  // Splash image - full screen background
  view.add(
    <Img
      ref={splashImage}
      src={splashImg}
      width={1080}
      height={1920}
      opacity={0}
    />
  );

  // Progress track (subtle background)
  view.add(
    <Rect
      ref={progressTrack}
      width={1080}
      height={4}
      fill="rgba(255, 255, 255, 0.15)"
      y={920}
      opacity={0}
    />
  );

  // Progress fill bar
  view.add(
    <Rect
      ref={progressFill}
      width={0}
      height={4}
      fill={brand.primary}
      y={920}
      opacity={0}
      shadowColor={brand.primary}
      shadowBlur={12}
    />
  );

  // Main headline
  view.add(
    <Txt
      ref={headline}
      text="360° INSPECTION VIDEO"
      fontSize={56}
      fontWeight={700}
      fill="#FFFFFF"
      y={-580}
      opacity={0}
      textAlign="center"
    />
  );

  // Subtitle
  view.add(
    <Txt
      ref={subtitle}
      text="Check Walk-around Video"
      fontSize={28}
      fontWeight={400}
      fill="#CCCCCC"
      y={-510}
      opacity={0}
      textAlign="center"
    />
  );

  // Tagline text
  view.add(
    <Txt
      ref={taglineText}
      text="Not just checked, but thoroughly inspected"
      fontSize={32}
      fontWeight={600}
      fill="#FFFFFF"
      y={-420}
      opacity={0}
      textAlign="center"
    />
  );

  // Horizontal icon row with labels
  view.add(
    <Layout
      ref={iconRow}
      layout
      direction="row"
      alignItems="center"
      justifyContent="center"
      gap={60}
      y={-320}
      opacity={0}
    >
      <Layout layout direction="row" alignItems="center" gap={12}>
        <Img src={engineIcon} width={44} height={44} />
        <Txt text="Engine" fontSize={26} fontWeight={600} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={12}>
        <Img src={electricalIcon} width={44} height={44} />
        <Txt text="Electricals" fontSize={26} fontWeight={600} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={12}>
        <Img src={tyresIcon} width={44} height={44} />
        <Txt text="Tyres" fontSize={26} fontWeight={600} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={12}>
        <Img src={brakesIcon} width={44} height={44} />
        <Txt text="Brakes" fontSize={26} fontWeight={600} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={12}>
        <Img src={paintIcon} width={44} height={44} />
        <Txt text="Body and Paint" fontSize={26} fontWeight={600} fill="#FFFFFF" />
      </Layout>
    </Layout>
  );

  // ============================================
  // ANIMATION SEQUENCE
  // ============================================

  // Phase 1: Splash image fades in
  yield* splashImage().opacity(1, 0.5, easeOutCubic);

  // Phase 2: Progress bar appears and fills
  yield* all(
    progressTrack().opacity(1, 0.2),
    progressFill().opacity(1, 0.2),
  );

  // Progress fill
  yield* progressFill().width(1080, 2.0, easeInOutCubic);

  // Phase 3: Progress bar fades, text content appears
  yield* all(
    progressTrack().opacity(0, 0.3),
    progressFill().opacity(0, 0.3),
  );

  // Phase 4: Headline and subtitle
  yield* headline().opacity(1, 0.4);
  yield* subtitle().opacity(1, 0.3);

  // Phase 6: Tagline
  yield* taglineText().opacity(1, 0.3);

  // Phase 7: Icon row
  yield* iconRow().opacity(1, 0.4);

  // Hold
  yield* waitFor(2.0);

  // Phase 8: Fade out everything
  yield* all(
    splashImage().opacity(0, 0.5),
    headline().opacity(0, 0.4),
    subtitle().opacity(0, 0.4),
    taglineText().opacity(0, 0.4),
    iconRow().opacity(0, 0.4),
  );
});
