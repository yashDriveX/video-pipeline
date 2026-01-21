/**
 * Quick script to generate a stitched video using test.mp4
 */
import videoStitchingService from './server/services/video-stitching-service.js';

async function main() {
  console.log('🎬 Starting video generation with test.mp4...\n');
  
  const result = await videoStitchingService.stitch('./test.mp4', {
    outputFilename: 'final-output.mp4',
    cleanupTemp: true,
  });
  
  if (result.success) {
    console.log('\n✅ Video generated successfully!');
    console.log(`📁 Output: ${result.outputPath}`);
    console.log(`⏱️  Processing time: ${(result.processingTime / 1000).toFixed(2)}s`);
  } else {
    console.error('\n❌ Video generation failed:', result.error);
    process.exit(1);
  }
}

main();
