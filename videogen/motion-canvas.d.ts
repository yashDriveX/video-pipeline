/**
 * Type declarations for Motion Canvas scene imports.
 * 
 * Motion Canvas uses a custom Vite plugin that transforms scene files
 * when imported with the `?scene` query parameter. The plugin adds
 * additional properties to create a FullSceneDescription.
 */

declare module '*?scene' {
  import { FullSceneDescription } from '@motion-canvas/core';
  const scene: FullSceneDescription;
  export default scene;
}

/**
 * Type declarations for image imports.
 * Allows importing PNG/JPG files as strings (URLs).
 */
declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.mp3' {
  const src: string;
  export default src;
}

declare module '*.wav' {
  const src: string;
  export default src;
}
