import { defineConfig } from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg';

const plugin = (motionCanvas as any).default ?? motionCanvas;
const ffmpegPlugin = (ffmpeg as any).default ?? ffmpeg;

export default defineConfig({
  plugins: [
    ...plugin({
      project: ['./videogen/project-splash.ts'],
      output: './output/splash',
    }),
    ffmpegPlugin(),
  ],
  publicDir: 'public',
  assetsInclude: ['**/*.mp3', '**/*.wav', '**/*.ogg'],
});
