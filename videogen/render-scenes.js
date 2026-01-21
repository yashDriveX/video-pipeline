/**
 * Render scenes to video using FFmpeg
 * 
 * This script converts Motion Canvas image sequence output to MP4 videos
 * compatible with FFmpeg concatenation.
 * 
 * Requirements: 9.4
 * - Export animations as video files compatible with FFmpeg concatenation
 * 
 * Usage:
 *   node src/render-scenes.js intro    - Render intro scene
 *   node src/render-scenes.js outro    - Render outro scene
 *   node src/render-scenes.js all      - Render both scenes
 */
import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';
import { config } from './config.js';

/**
 * Convert image sequence to MP4 video
 * @param {string} inputPattern - Glob pattern for input images (e.g., 'output/intro/%06d.png')
 * @param {string} outputPath - Output video file path
 * @param {number} fps - Frames per second
 * @param {number} duration - Expected duration in seconds (for validation)
 */
async function renderImageSequenceToVideo(inputPattern, outputPath, fps = 30, duration = null) {
  return new Promise((resolve, reject) => {
    const command = ffmpeg()
      .input(inputPattern)
      .inputOptions([
        `-framerate ${fps}`,
        '-start_number 0',
      ])
      .outputOptions([
        '-c:v libx264',
        '-pix_fmt yuv420p',
        '-preset medium',
        '-crf 18', // High quality
      ]);

    if (duration) {
      command.outputOptions([`-t ${duration}`]);
    }

    command
      .output(outputPath)
      .on('start', (cmd) => {
        console.log(`🎬 Starting render: ${cmd}`);
      })
      .on('progress', (progress) => {
        if (progress.percent) {
          process.stdout.write(`\r📊 Progress: ${Math.round(progress.percent)}%`);
        }
      })
      .on('end', () => {
        console.log(`\n✅ Rendered: ${outputPath}`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error(`\n❌ Error rendering ${outputPath}:`, err.message);
        reject(err);
      })
      .run();
  });
}

/**
 * Check if image sequence exists
 * @param {string} directory - Directory containing image sequence
 */
async function checkImageSequence(directory) {
  try {
    const files = await fs.readdir(directory);
    const pngFiles = files.filter((f) => f.endsWith('.png'));
    return pngFiles.length > 0;
  } catch {
    return false;
  }
}

/**
 * Render intro scene
 */
async function renderIntro() {
  console.log('🎨 Rendering intro scene...');
  
  const inputDir = 'output/intro';
  const outputPath = 'output/intro.mp4';
  const fps = config.video.fps;
  const duration = config.timing.intro.duration;

  // Check if image sequence exists
  const hasSequence = await checkImageSequence(inputDir);
  
  if (hasSequence) {
    // Render from image sequence
    const inputPattern = path.join(inputDir, '%06d.png');
    await renderImageSequenceToVideo(inputPattern, outputPath, fps, duration);
  } else {
    console.log('⚠️  No image sequence found in', inputDir);
    console.log('   Please render the intro scene in Motion Canvas first:');
    console.log('   1. Run: npm run motion');
    console.log('   2. Open the editor and click RENDER');
    console.log('   3. Or use the existing FFmpeg-based intro');
    
    // Fall back to checking if output already exists
    try {
      await fs.access(outputPath);
      console.log('✅ Using existing intro video:', outputPath);
    } catch {
      throw new Error('No intro video available. Please render in Motion Canvas first.');
    }
  }
  
  return outputPath;
}

/**
 * Render outro scene
 */
async function renderOutro() {
  console.log('🎨 Rendering outro scene...');
  
  const inputDir = 'output/outro';
  const outputPath = 'output/outro.mp4';
  const fps = config.video.fps;
  const duration = config.timing.outro.duration;

  // Check if image sequence exists
  const hasSequence = await checkImageSequence(inputDir);
  
  if (hasSequence) {
    // Render from image sequence
    const inputPattern = path.join(inputDir, '%06d.png');
    await renderImageSequenceToVideo(inputPattern, outputPath, fps, duration);
  } else {
    console.log('⚠️  No image sequence found in', inputDir);
    console.log('   Please render the outro scene in Motion Canvas first:');
    console.log('   1. Run: npm run motion');
    console.log('   2. Open the editor and click RENDER');
    console.log('   3. Or use the existing FFmpeg-based outro');
    
    // Fall back to checking if output already exists
    try {
      await fs.access(outputPath);
      console.log('✅ Using existing outro video:', outputPath);
    } catch {
      throw new Error('No outro video available. Please render in Motion Canvas first.');
    }
  }
  
  return outputPath;
}

/**
 * Main entry point
 */
async function main() {
  const args = process.argv.slice(2);
  const scene = args[0] || 'all';

  // Ensure output directory exists
  await fs.mkdir('output', { recursive: true });

  try {
    switch (scene) {
      case 'intro':
        await renderIntro();
        break;
      case 'outro':
        await renderOutro();
        break;
      case 'all':
        await renderIntro();
        await renderOutro();
        break;
      default:
        console.error('Unknown scene:', scene);
        console.log('Usage: node src/render-scenes.js [intro|outro|all]');
        process.exit(1);
    }
    
    console.log('🎉 Rendering complete!');
  } catch (error) {
    console.error('❌ Rendering failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { renderIntro, renderOutro, renderImageSequenceToVideo };
