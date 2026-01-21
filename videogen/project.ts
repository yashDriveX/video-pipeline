import { makeProject } from '@motion-canvas/core';
import splash from './splash-scene.tsx?scene';
import outro from './outro-scene.tsx?scene';
import audio from '../assets/music/corporate.mp3';

/**
 * Combined project with all scenes - 1080x1920 vertical format at 30fps
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */
export default makeProject({
  scenes: [splash, outro],
  audio: audio,
  settings: {
    size: { x: 1080, y: 1920 },
    fps: 30,
    audioOffset: 0,
  },
});
