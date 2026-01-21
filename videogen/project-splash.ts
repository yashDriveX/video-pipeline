import { makeProject } from '@motion-canvas/core';
import splash from './splash-scene.tsx?scene';
import revSound from '../public/motorcycle-rev.mp3';

/**
 * Splash video project - 1080x1920 vertical format at 30fps
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */
export default makeProject({
  scenes: [splash],
  audio: revSound,
  settings: {
    size: { x: 1080, y: 1920 },
    fps: 30,
    audioOffset: 0,
  },
});
