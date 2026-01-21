import Mux from '@mux/mux-node';
import fs from 'fs';
import config from '../config.js';

if (!config.mux.tokenId || !config.mux.tokenSecret) {
  throw new Error('Mux credentials not configured');
}

const muxClient = new Mux({
  tokenId: config.mux.tokenId,
  tokenSecret: config.mux.tokenSecret,
});

export function getPlaybackUrl(playbackId) {
  return `https://stream.mux.com/${playbackId}.m3u8`;
}

/**
 * Uploads a video file to Mux.
 * @param {string} filePath - Path to the video file
 * @returns {Promise<Object>} Result with success, assetId, playbackId, url, error
 */
export async function upload(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return { success: false, error: `File not found: ${filePath}` };
    }

    const uploadObj = await muxClient.video.uploads.create({
      new_asset_settings: { playback_policy: ['public'], encoding_tier: 'baseline' },
      cors_origin: '*',
    });

    const fileStream = fs.createReadStream(filePath);
    const fileStats = fs.statSync(filePath);

    await fetch(uploadObj.url, {
      method: 'PUT',
      headers: { 'Content-Type': 'video/mp4', 'Content-Length': fileStats.size.toString() },
      body: fileStream,
      duplex: 'half',
    });

    let asset = null;
    const maxAttempts = 60;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const uploadStatus = await muxClient.video.uploads.retrieve(uploadObj.id);
      
      if (uploadStatus.asset_id) {
        asset = await muxClient.video.assets.retrieve(uploadStatus.asset_id);
        if (asset.playback_ids?.length) {break;}
      }
      
      if (uploadStatus.status === 'errored') {
        return { success: false, error: `Mux upload failed: ${uploadStatus.error?.message || 'Unknown error'}` };
      }
      
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (!asset?.playback_ids?.length) {
      return { success: false, error: 'Mux upload failed: Timeout waiting for asset' };
    }

    const playbackId = asset.playback_ids[0].id;
    return { success: true, assetId: asset.id, playbackId, url: getPlaybackUrl(playbackId) };
  } catch (err) {
    console.error('Mux upload error:', err);
    return { success: false, error: `Mux upload failed: ${err.message}` };
  }
}

export default { upload, getPlaybackUrl };
