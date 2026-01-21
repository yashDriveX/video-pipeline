/**
 * Vite configuration for rendering intro scene
 * 
 * Requirements: 9.4
 * - Configure output format compatible with FFmpeg concatenation
 */
import { defineConfig } from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg';

// Handle CommonJS default exports
const plugin = (motionCanvas as any).default ?? motionCanvas;
const ffmpegPlugin = (ffmpeg as any).default ?? ffmpeg;

export default defineConfig({
  plugins: [
    ...plugin({
      project: ['./videogen/render-intro.ts'],
      output: './output/intro',
    }),
    ffmpegPlugin(),
  ],
  publicDir: 'public',
  assetsInclude: ['**/*.mp3', '**/*.wav', '**/*.ogg'],
  build: {
    outDir: './output/intro',
  },
});
