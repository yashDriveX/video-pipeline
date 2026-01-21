import { makeScene2D, Img, Txt, Rect, Layout } from '@motion-canvas/2d';
import { all, createRef, waitFor, chain } from '@motion-canvas/core';
import logoImg from '../assets/logo.png';
import outroBgImg from '../assets/outro-bg.png';
import outroBikeImg from '../assets/outro-bike.png';
import inspectorImg from '../assets/logo-outro.png';
// Outro icons
import icon300 from '../assets/outro/300.png';
import iconExpert from '../assets/outro/expert.png';
import iconDetail from '../assets/outro/detail.png';
import iconTrans from '../assets/outro/trans.png';
import { easeOutBack, easeOutCubic } from './utilities/easing';
import { config } from './config';

/**
 * Outro Scene - Get Vehicle Quality Report
 * 1080x1920 vertical format
 */
export default makeScene2D(function* (view) {
  const { brand } = config;

  // Dark background fallback
  view.fill('#0a0a0a');

  // Background image ref
  const bgImage = createRef<Img>();

  // Background image - full screen
  view.add(
    <Img
      ref={bgImage}
      src={outroBgImg}
      width={1080}
      height={1920}
      opacity={1}
    />
  );

  // Create refs
  const logo = createRef<Img>();
  const headlinePart1 = createRef<Txt>();
  const headlinePart2 = createRef<Txt>();
  const headlinePart3 = createRef<Txt>();
  const headlinePart4 = createRef<Txt>();
  const descriptionText = createRef<Txt>();
  const featureRow = createRef<Layout>();
  const bikeImage = createRef<Img>();
  const inspector = createRef<Img>();
  const ctaButton = createRef<Rect>();
  const bottomText = createRef<Txt>();

  // Logo at top
  view.add(
    <Img
      ref={logo}
      src={logoImg}
      width={220}
      y={-800}
      opacity={0}
    />
  );

  // Headline: "Get Vehicle Quality Report" with "Quality" in orange
  view.add(
    <Layout
      layout
      direction="row"
      alignItems="center"
      justifyContent="center"
      gap={16}
      y={-620}
    >
      <Txt
        ref={headlinePart1}
        text="Get"
        fontSize={52}
        fontWeight={700}
        fill="#FFFFFF"
        opacity={0}
      />
      <Txt
        ref={headlinePart2}
        text="Vehicle"
        fontSize={52}
        fontWeight={700}
        fill="#FFFFFF"
        opacity={0}
      />
      <Txt
        ref={headlinePart3}
        text="Quality"
        fontSize={52}
        fontWeight={700}
        fontStyle="italic"
        fill={brand.primary}
      opacity={0}
    />
      <Txt
        ref={headlinePart4}
        text="Report"
        fontSize={52}
        fontWeight={700}
        fill="#FFFFFF"
        opacity={0}
      />
    </Layout>
  );

  // Description text
  view.add(
    <Txt
      ref={descriptionText}
      text={`Every detail matters when buying a pre-owned vehicle.
Our certified experts conduct a thorough 300+ point inspection,
giving you complete transparency and confidence.
Don't just take our word for it — see the proof.`}
      fontSize={26}
      fontWeight={400}
      fill="#CCCCCC"
      y={-480}
      opacity={0}
      textAlign="center"
      lineHeight={42}
    />
  );

  // Feature icons row - 4 items
  view.add(
    <Layout
      ref={featureRow}
      layout
      direction="row"
      alignItems="start"
      justifyContent="center"
      gap={40}
      y={-260}
      opacity={0}
    >
      {/* 300+ Point Inspection */}
      <Layout layout direction="column" alignItems="center" gap={18}>
        <Rect 
          width={130} 
          height={130} 
          fill="rgba(255,255,255,0.08)" 
          radius={24}
          justifyContent="center" 
          alignItems="center"
        >
          <Img src={icon300} width={75} height={75} />
        </Rect>
        <Layout layout direction="column" alignItems="center" gap={4}>
          <Txt text="300+ Point" fontSize={24} fontWeight={600} fill="#FFFFFF" />
          <Txt text="Inspection" fontSize={24} fontWeight={600} fill="#FFFFFF" />
        </Layout>
      </Layout>

      {/* Inspected by Experts */}
      <Layout layout direction="column" alignItems="center" gap={18}>
        <Rect 
          width={130} 
          height={130} 
          fill="rgba(255,255,255,0.08)" 
          radius={24}
          justifyContent="center" 
          alignItems="center"
        >
          <Img src={iconExpert} width={75} height={75} />
        </Rect>
        <Layout layout direction="column" alignItems="center" gap={4}>
          <Txt text="Inspected by" fontSize={24} fontWeight={600} fill="#FFFFFF" />
          <Txt text="Experts" fontSize={24} fontWeight={600} fill="#FFFFFF" />
        </Layout>
      </Layout>

      {/* Detailed Vehicle Images */}
      <Layout layout direction="column" alignItems="center" gap={18}>
        <Rect 
          width={130} 
          height={130} 
          fill="rgba(255,255,255,0.08)" 
          radius={24}
          justifyContent="center" 
          alignItems="center"
        >
          <Img src={iconDetail} width={75} height={75} />
        </Rect>
        <Layout layout direction="column" alignItems="center" gap={4}>
          <Txt text="Detailed" fontSize={24} fontWeight={600} fill="#FFFFFF" />
          <Txt text="Vehicle Images" fontSize={24} fontWeight={600} fill="#FFFFFF" />
        </Layout>
      </Layout>

      {/* Transparency Guaranteed */}
      <Layout layout direction="column" alignItems="center" gap={18}>
        <Rect 
          width={130} 
          height={130} 
          fill="rgba(255,255,255,0.08)" 
          radius={24}
          justifyContent="center" 
          alignItems="center"
        >
          <Img src={iconTrans} width={75} height={75} />
        </Rect>
        <Layout layout direction="column" alignItems="center" gap={4}>
          <Txt text="Transparency" fontSize={24} fontWeight={600} fill="#FFFFFF" />
          <Txt text="Guaranteed" fontSize={24} fontWeight={600} fill="#FFFFFF" />
        </Layout>
      </Layout>
    </Layout>
  );

  // Bike image at bottom
  view.add(
    <Img
      ref={bikeImage}
      src={outroBikeImg}
      width={900}
      y={500}
      opacity={0}
    />
  );

  // Inspector image
  view.add(
    <Img
      ref={inspector}
      src={inspectorImg}
      width={300}
      x={380}
      y={380}
      opacity={0}
      scale={0.9}
    />
  );

  // CTA Button
  view.add(
    <Rect
      ref={ctaButton}
      width={700}
      height={85}
      fill={brand.primary}
      radius={14}
      y={100}
      opacity={0}
      scale={0.9}
      shadowColor="rgba(255, 87, 51, 0.5)"
      shadowBlur={25}
    >
      <Txt
        text="GET YOUR REPORT"
        fontSize={30}
        fontWeight={700}
        fill="#FFFFFF"
      />
    </Rect>
  );

  // Bottom trust text
  view.add(
    <Txt
      ref={bottomText}
      text="🔒 Trusted by 10,000+ buyers"
      fontSize={22}
      fontWeight={500}
      fill="#AAAAAA"
      y={200}
      opacity={0}
      textAlign="center"
    />
  );

  // ============================================
  // ANIMATION SEQUENCE
  // ============================================

  // Phase 1: Logo slides in
  yield* all(
    logo().opacity(1, 0.5),
    logo().y(-750, 0.5, easeOutCubic),
  );
  yield* waitFor(0.3);

  // Phase 2: Headline appears word by word
  yield* headlinePart1().opacity(1, 0.3);
  yield* headlinePart2().opacity(1, 0.3);
  yield* headlinePart3().opacity(1, 0.3);
  yield* headlinePart4().opacity(1, 0.3);

  yield* waitFor(0.2);

  // Phase 3: Description text
  yield* descriptionText().opacity(1, 0.5);

  yield* waitFor(0.3);

  // Phase 4: Feature icons row
  yield* featureRow().opacity(1, 0.5);

  yield* waitFor(0.3);

  // Phase 5: Bike and inspector images
  yield* all(
    bikeImage().opacity(1, 0.5),
    bikeImage().y(450, 0.5, easeOutCubic),
  );

  yield* all(
    inspector().opacity(1, 0.4),
    inspector().scale(1, 0.4, easeOutBack),
  );

  yield* waitFor(0.3);

  // Phase 6: CTA button
  yield* all(
    ctaButton().opacity(1, 0.4),
    ctaButton().scale(1, 0.4, easeOutBack),
  );

  // Phase 7: Bottom text
  yield* bottomText().opacity(1, 0.3);

  // Hold with CTA pulse animation
  yield* chain(
    ctaButton().scale(1.03, 0.6),
    ctaButton().scale(1, 0.6),
    ctaButton().scale(1.03, 0.6),
    ctaButton().scale(1, 0.6),
    ctaButton().scale(1.03, 0.6),
    ctaButton().scale(1, 0.6),
  );

  // Final hold
  yield* waitFor(0.5);
});
