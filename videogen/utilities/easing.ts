import { TimingFunction } from '@motion-canvas/core';

/**
 * Custom easing curves for Motion Canvas animations.
 * These functions are compatible with Motion Canvas's animation system.
 * 
 * Requirements: 1.1, 3.1, 6.1
 */

/**
 * easeOutBack - Overshoots slightly before settling at the final value.
 * Creates a bouncy, energetic feel perfect for logo entrances and CTA buttons.
 * 
 * Used for: Logo scale animation (Req 1.1), CTA button animation (Req 6.1)
 * 
 * @param value - Progress value from 0 to 1
 * @param overshoot - Amount of overshoot (default: 1.70158)
 * @returns Eased value
 */
export const easeOutBack: TimingFunction = (value: number, overshoot: number = 1.70158): number => {
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(value - 1, 3) + c1 * Math.pow(value - 1, 2);
};

/**
 * easeOutCubic - Smooth deceleration curve.
 * Creates a natural, smooth ending to animations.
 * 
 * Used for: Inspector image slide-in animation (Req 3.1)
 * 
 * @param value - Progress value from 0 to 1
 * @returns Eased value
 */
export const easeOutCubic: TimingFunction = (value: number): number => {
  return 1 - Math.pow(1 - value, 3);
};

/**
 * easeInOutExpo - Exponential acceleration and deceleration.
 * Creates dramatic, attention-grabbing motion with slow start and end.
 * 
 * @param value - Progress value from 0 to 1
 * @returns Eased value
 */
export const easeInOutExpo: TimingFunction = (value: number): number => {
  if (value === 0) return 0;
  if (value === 1) return 1;
  if (value < 0.5) {
    return Math.pow(2, 20 * value - 10) / 2;
  }
  return (2 - Math.pow(2, -20 * value + 10)) / 2;
};
