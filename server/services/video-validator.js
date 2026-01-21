import ffmpeg from 'fluent-ffmpeg';
import config from '../config.js';

/**
 * Extracts video information using ffprobe.
 * @param {string} videoPath - Path to the video file
 * @returns {Promise<Object>} Video info (width, height, fps, codec, audioCodec, duration)
 */
export async function validate(videoPath) {
  return new Promise((resolve, reject) => {
    if (!videoPath) {
      return reject(new Error('Invalid video file'));
    }

    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        return reject(new Error(`Invalid video file: ${err.message}`));
      }

      if (!metadata?.streams?.length) {
        return reject(new Error('Invalid video file: no streams found'));
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      if (!videoStream) {
        return reject(new Error('Invalid video file: no video stream found'));
      }

      const audioStream = metadata.streams.find((s) => s.codec_type === 'audio');

      let fps = 30;
      const frameRate = videoStream.r_frame_rate || videoStream.avg_frame_rate;
      if (frameRate) {
        const [num, den] = frameRate.split('/').map(Number);
        fps = den ? Math.round(num / den) : num;
      }

      resolve({
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        fps,
        codec: videoStream.codec_name || 'unknown',
        audioCodec: audioStream?.codec_name || 'none',
        duration: parseFloat(metadata.format.duration) || 0,
      });
    });
  });
}

/**
 * Checks if video needs re-encoding to match standard format.
 * @param {Object} videoInfo - Video info from validate()
 * @returns {boolean} True if re-encoding needed
 */
export function needsReencode(videoInfo) {
  if (!videoInfo) {return true;}

  const { width, height, fps } = config.video;

  if (videoInfo.width !== width || videoInfo.height !== height) {return true;}
  if (Math.abs(videoInfo.fps - fps) > 1) {return true;}
  if (videoInfo.codec !== 'h264') {return true;}
  if (videoInfo.audioCodec !== 'aac' && videoInfo.audioCodec !== 'none') {return true;}

  return false;
}

export default { validate, needsReencode };
