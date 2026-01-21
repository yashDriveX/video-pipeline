import { defineConfig } from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg';

// The Motion Canvas vite plugin exports as CommonJS, so we need to handle the default export
const plugin = (motionCanvas as any).default ?? motionCanvas;
const ffmpegPlugin = (ffmpeg as any).default ?? ffmpeg;

export default defineConfig({
  plugins: [
    ...plugin({
      project: ['./videogen/project.ts'],
    }),
    ffmpegPlugin(),
  ],
  publicDir: 'public',
  assetsInclude: ['**/*.mp3', '**/*.wav', '**/*.ogg'],
});
