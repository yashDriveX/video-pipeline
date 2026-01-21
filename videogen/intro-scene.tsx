import { makeScene2D, Img, Txt, Rect, Layout, Circle } from '@motion-canvas/2d';
import { all, createRef, waitFor } from '@motion-canvas/core';
import logoImg from '../assets/logo.png';
import inspectorImg from '../assets/image.png';
import introBgImg from '../assets/intro-bg.png';
import bikeImg from '../assets/intro-bike.png';
// Intro icons
import engineIcon from '../assets/intro/engine.png';
import electricalIcon from '../assets/intro/electrical.png';
import tyresIcon from '../assets/intro/tyres.png';
import brakesIcon from '../assets/intro/brakes.png';
import paintIcon from '../assets/intro/paint.png';
import { easeOutBack, easeOutCubic } from './utilities/easing';
import { config } from './config';

/**
 * Intro Scene - Professional Dark Theme
 * 1080x1920 vertical format
 */
export default makeScene2D(function* (view) {
  // Dark background base
  view.fill('#0a0a0a');

  // Background image ref
  const bgImage = createRef<Img>();

  // Background image - positioned at bottom, covering ~60% of screen
  view.add(
    <Img
      ref={bgImage}
      src={introBgImg}
      width={1080}
      height={1300}
      y={310}
      opacity={1}
    />
  );

  // Natural gradient overlay - many thin layers for smooth river-like blend
  view.add(<Rect width={1080} height={80} y={250} fill="rgba(10,10,10,0.05)" />);
  view.add(<Rect width={1080} height={80} y={210} fill="rgba(10,10,10,0.1)" />);
  view.add(<Rect width={1080} height={80} y={170} fill="rgba(10,10,10,0.15)" />);
  view.add(<Rect width={1080} height={80} y={130} fill="rgba(10,10,10,0.2)" />);
  view.add(<Rect width={1080} height={80} y={90} fill="rgba(10,10,10,0.28)" />);
  view.add(<Rect width={1080} height={80} y={50} fill="rgba(10,10,10,0.36)" />);
  view.add(<Rect width={1080} height={80} y={10} fill="rgba(10,10,10,0.44)" />);
  view.add(<Rect width={1080} height={80} y={-30} fill="rgba(10,10,10,0.52)" />);
  view.add(<Rect width={1080} height={80} y={-70} fill="rgba(10,10,10,0.6)" />);
  view.add(<Rect width={1080} height={80} y={-110} fill="rgba(10,10,10,0.68)" />);
  view.add(<Rect width={1080} height={80} y={-150} fill="rgba(10,10,10,0.76)" />);
  view.add(<Rect width={1080} height={80} y={-190} fill="rgba(10,10,10,0.84)" />);
  view.add(<Rect width={1080} height={80} y={-230} fill="rgba(10,10,10,0.92)" />);
  view.add(<Rect width={1080} height={80} y={-270} fill="rgba(10,10,10,0.96)" />);

  // Top solid black section for text area
  view.add(
    <Rect
      width={1080}
      height={700}
      y={-660}
      fill="#0a0a0a"
    />
  );

  // Create refs
  const logo = createRef<Img>();
  const headline = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const taglineText = createRef<Txt>();
  const iconRow = createRef<Layout>();
  const inspector = createRef<Img>();
  const bike = createRef<Img>();

  // Logo at top
  view.add(
    <Img
      ref={logo}
      src={logoImg}
      width={200}
      y={-880}
      opacity={0}
      scale={0.9}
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
      y={-720}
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
      y={-650}
      opacity={0}
      textAlign="center"
    />
  );

  // Tagline text - "Not just checked, but thoroughly inspected"
  view.add(
    <Txt
      ref={taglineText}
      text="Not just checked, but thoroughly inspected"
      fontSize={32}
      fontWeight={600}
      fill="#FFFFFF"
      y={-560}
      opacity={0}
      textAlign="center"
    />
  );

  // Horizontal icon row with labels - matching the reference image
  view.add(
    <Layout
      ref={iconRow}
      layout
      direction="row"
      alignItems="center"
      justifyContent="center"
      gap={50}
      y={-480}
      opacity={0}
    >
      <Layout layout direction="row" alignItems="center" gap={10}>
        <Img src={engineIcon} width={36} height={36} />
        <Txt text="Engine" fontSize={22} fontWeight={500} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={10}>
        <Img src={electricalIcon} width={36} height={36} />
        <Txt text="Electricals" fontSize={22} fontWeight={500} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={10}>
        <Img src={tyresIcon} width={36} height={36} />
        <Txt text="Tyres" fontSize={22} fontWeight={500} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={10}>
        <Img src={brakesIcon} width={36} height={36} />
        <Txt text="Brakes" fontSize={22} fontWeight={500} fill="#FFFFFF" />
      </Layout>
      <Layout layout direction="row" alignItems="center" gap={10}>
        <Img src={paintIcon} width={36} height={36} />
        <Txt text="Body and Paint" fontSize={22} fontWeight={500} fill="#FFFFFF" />
      </Layout>
    </Layout>
  );

  // Bike image - positioned behind inspector
  view.add(
    <Img
      ref={bike}
      src={bikeImg}
      width={650}
      x={-50}
      y={450}
      opacity={0}
      scale={0.95}
    />
  );

  // Inspector image at bottom (on top of bike)
  view.add(
    <Img
      ref={inspector}
      src={inspectorImg}
      width={450}
      y={580}
      opacity={0}
      scale={0.95}
    />
  );

  // ============================================
  // ANIMATION SEQUENCE
  // ============================================

  // Phase 1: Logo
  yield* all(
    logo().opacity(1, 0.4),
    logo().scale(1, 0.4, easeOutBack),
  );

  yield* waitFor(0.2);

  // Phase 2: Headline and subtitle
  yield* headline().opacity(1, 0.4);
  yield* subtitle().opacity(1, 0.3);

  yield* waitFor(0.2);

  // Phase 3: Tagline text
  yield* taglineText().opacity(1, 0.3);

  // Phase 4: Icon row
  yield* iconRow().opacity(1, 0.4);

  yield* waitFor(0.2);

  // Phase 5: Inspector image and bike together
  yield* all(
    inspector().opacity(1, 0.5),
    inspector().scale(1, 0.5, easeOutCubic),
    bike().opacity(1, 0.5),
    bike().scale(1, 0.5, easeOutCubic),
  );

  // Hold
  yield* waitFor(1.5);

  // Phase 6: Fade out
  yield* all(
    logo().opacity(0, 0.4),
    headline().opacity(0, 0.4),
    subtitle().opacity(0, 0.4),
    taglineText().opacity(0, 0.4),
    iconRow().opacity(0, 0.4),
    inspector().opacity(0, 0.4),
    bike().opacity(0, 0.4),
  );
});
