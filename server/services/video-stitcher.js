import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import config from '../config.js';

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function cleanupFile(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}


// Cache the detected encoder to avoid repeated checks
let cachedGpuEncoder = undefined;

/**
 * Auto-detects GPU encoder - no config needed, just uses GPU if available
 */
function detectGpuEncoder() {
  if (cachedGpuEncoder !== undefined) return cachedGpuEncoder;

  try {
    const encoders = execSync('ffmpeg -encoders 2>/dev/null', { encoding: 'utf8' });
    
    // Priority: NVIDIA > AMD > macOS VideoToolbox
    if (encoders.includes('h264_nvenc')) {
      cachedGpuEncoder = 'h264_nvenc';
    } else if (encoders.includes('h264_amf')) {
      cachedGpuEncoder = 'h264_amf';
    } else if (encoders.includes('h264_videotoolbox')) {
      cachedGpuEncoder = 'h264_videotoolbox';
    } else {
      cachedGpuEncoder = null;
    }
  } catch {
    cachedGpuEncoder = null;
  }
  
  return cachedGpuEncoder;
}


function getEncodingOptions() {
  const gpuEncoder = detectGpuEncoder();
  
  if (gpuEncoder) {
    console.log(`Using GPU encoder: ${gpuEncoder}`);
    
    const baseOptions = [
      '-c:a', config.video.audioCodec,
      '-ar', '44100',
      '-ac', '2',
      '-pix_fmt', 'yuv420p',
    ];

    if (gpuEncoder === 'h264_nvenc') {
      return {
        videoCodec: 'h264_nvenc',
        outputOptions: [
          ...baseOptions,
          '-preset', 'p4', // NVENC preset (p1-p7, p4 is balanced)
          '-rc', 'vbr',
          '-cq', '23',
          '-b:v', '0',
        ],
      };
    }
    
    if (gpuEncoder === 'h264_amf') {
      return {
        videoCodec: 'h264_amf',
        outputOptions: [
          ...baseOptions,
          '-quality', 'balanced',
          '-rc', 'vbr_peak',
          '-qp_i', '23',
          '-qp_p', '23',
        ],
      };
    }

    if (gpuEncoder === 'h264_videotoolbox') {
      return {
        videoCodec: 'h264_videotoolbox',
        outputOptions: [
          ...baseOptions,
          '-q:v', '65', // Quality scale for videotoolbox
        ],
      };
    }
  }

  // CPU fallback
  console.log('Using CPU encoder: libx264');
  return {
    videoCodec: config.video.videoCodec,
    outputOptions: [
      '-c:a', config.video.audioCodec,
      '-ar', '44100',
      '-ac', '2',
      '-preset', 'medium',
      '-crf', '23',
      '-pix_fmt', 'yuv420p',
    ],
  };
}

/**
 * Concatenates multiple video files into a single output video.
 * @param {string[]} videos - Array of video file paths
 * @param {string} outputPath - Path for the output video
 * @returns {Promise<string>} The output path on success
 */
export async function concatenate(videos, outputPath) {
  return new Promise((resolve, reject) => {
    if (!videos?.length) {
      return reject(new Error('Failed to stitch video: videos array is required'));
    }

    if (!outputPath) {
      return reject(new Error('Failed to stitch video: output path is required'));
    }

    for (const videoPath of videos) {
      if (!videoPath || !fs.existsSync(videoPath)) {
        const segmentName = path.basename(videoPath || '', path.extname(videoPath || ''));
        return reject(new Error(`Missing required segment: ${segmentName}`));
      }
    }

    ensureDir(path.dirname(outputPath));
    ensureDir(config.paths.tempDir);

    const { videoCodec, outputOptions } = getEncodingOptions();

    const command = ffmpeg();
    videos.forEach((v) => command.input(v));

    const videoFilters = videos.map((_, i) => `[${i}:v]`).join('');
    const audioFilters = videos.map((_, i) => `[${i}:a]`).join('');
    const filterComplex = `${videoFilters}concat=n=${videos.length}:v=1:a=0[outv];${audioFilters}concat=n=${videos.length}:v=0:a=1[outa]`;

    command
      .complexFilter(filterComplex)
      .outputOptions([
        '-map', '[outv]',
        '-map', '[outa]',
        '-c:v', videoCodec,
        ...outputOptions,
      ])
      .on('start', (cmd) => console.log('FFmpeg concatenation started:', cmd))
      .on('error', (err) => {
        cleanupFile(outputPath);
        reject(new Error(`Failed to stitch video: ${err.message}`));
      })
      .on('end', () => {
        console.log('FFmpeg concatenation completed');
        resolve(outputPath);
      })
      .save(outputPath);
  });
}

/**
 * Re-encodes a video to match the standard format.
 * @param {string} inputPath - Path to the input video file
 * @param {string} outputPath - Path for the re-encoded output video
 * @returns {Promise<string>} The output path on success
 */
export async function reencode(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    if (!inputPath) {
      return reject(new Error('Failed to re-encode video: input path is required'));
    }

    if (!outputPath) {
      return reject(new Error('Failed to re-encode video: output path is required'));
    }

    if (!fs.existsSync(inputPath)) {
      return reject(new Error('Failed to re-encode video: input file not found'));
    }

    ensureDir(path.dirname(outputPath));

    const { width, height, fps } = config.video;
    const { videoCodec, outputOptions } = getEncodingOptions();

    ffmpeg(inputPath)
      .videoCodec(videoCodec)
      .size(`${width}x${height}`)
      .fps(fps)
      .outputOptions(outputOptions)
      .on('start', (cmd) => console.log('FFmpeg re-encode started:', cmd))
      .on('error', (err) => {
        cleanupFile(outputPath);
        reject(new Error(`Failed to re-encode video: ${err.message}`));
      })
      .on('end', () => {
        console.log('FFmpeg re-encode completed');
        resolve(outputPath);
      })
      .save(outputPath);
  });
}

export default { concatenate, reencode };
