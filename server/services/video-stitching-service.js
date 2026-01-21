import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import config from '../config.js';
import videoDownloader from './video-downloader.js';
import videoValidator from './video-validator.js';
import videoStitcher from './video-stitcher.js';

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function validateSegments() {
  const segments = [
    { name: 'splash', path: config.paths.splash },
    { name: 'outro', path: config.paths.outro },
  ];

  const missing = segments.filter((s) => !fs.existsSync(s.path)).map((s) => s.name);
  return { valid: missing.length === 0, missing };
}

function cleanupTempFiles(tempFiles) {
  for (const filePath of tempFiles) {
    try {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error(`Warning: Failed to cleanup temp file ${filePath}: ${err.message}`);
    }
  }
}

/**
 * Orchestrates video stitching: download → validate → re-encode → stitch.
 * @param {string} videoUrl - URL or local path to user video
 * @param {Object} options - Optional config (outputFilename, outputDir, cleanupTemp)
 * @returns {Promise<Object>} Result with success, outputPath, error, processingTime
 */
export async function stitch(videoUrl, options = {}) {
  const startTime = Date.now();
  const tempFiles = [];
  const cleanupTemp = options.cleanupTemp !== false;

  try {
    if (!videoUrl?.trim()) {
      return { success: false, error: 'Video URL is required', processingTime: Date.now() - startTime };
    }

    const segmentValidation = validateSegments();
    if (!segmentValidation.valid) {
      return {
        success: false,
        error: `Missing required segment: ${segmentValidation.missing[0]}`,
        processingTime: Date.now() - startTime,
      };
    }

    ensureDir(config.paths.tempDir);
    const outputDir = options.outputDir || config.paths.outputDir;
    ensureDir(outputDir);

    const requestId = uuidv4();
    const downloadedVideoPath = path.join(config.paths.tempDir, `user-video-${requestId}.mp4`);
    tempFiles.push(downloadedVideoPath);
    
    try {
      await videoDownloader.download(videoUrl, downloadedVideoPath);
    } catch (err) {
      return { success: false, error: err.message, processingTime: Date.now() - startTime };
    }

    let videoInfo;
    try {
      videoInfo = await videoValidator.validate(downloadedVideoPath);
    } catch (err) {
      return { success: false, error: `Unsupported video format: ${err.message}`, processingTime: Date.now() - startTime };
    }

    let userVideoPath = downloadedVideoPath;
    if (videoValidator.needsReencode(videoInfo)) {
      const reencodedPath = path.join(config.paths.tempDir, `user-video-reencoded-${requestId}.mp4`);
      tempFiles.push(reencodedPath);
      
      try {
        await videoStitcher.reencode(downloadedVideoPath, reencodedPath);
        userVideoPath = reencodedPath;
      } catch (err) {
        return { success: false, error: err.message, processingTime: Date.now() - startTime };
      }
    }

    const outputFilename = options.outputFilename || `stitched-${requestId}.mp4`;
    const outputPath = path.join(outputDir, outputFilename);
    const segments = [config.paths.splash, userVideoPath, config.paths.outro];

    try {
      await videoStitcher.concatenate(segments, outputPath);
    } catch (err) {
      return { success: false, error: err.message, processingTime: Date.now() - startTime };
    }

    return { success: true, outputPath, processingTime: Date.now() - startTime };
  } finally {
    if (cleanupTemp) {cleanupTempFiles(tempFiles);}
  }
}

export default { stitch };
