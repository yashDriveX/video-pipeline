import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

const DEFAULT_TIMEOUT = 30000;

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function isRemoteUrl(url) {
  if (!url) {return false;}
  const lower = url.trim().toLowerCase();
  return lower.startsWith('http://') || lower.startsWith('https://');
}

async function downloadRemote(url, destPath, timeout = DEFAULT_TIMEOUT) {
  return new Promise((resolve, reject) => {
    const protocol = url.toLowerCase().startsWith('https://') ? https : http;
    ensureDir(path.dirname(destPath));
    
    const file = fs.createWriteStream(destPath);
    
    const request = protocol.get(url, { timeout }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        fs.unlinkSync(destPath);
        return downloadRemote(response.headers.location, destPath, timeout).then(resolve).catch(reject);
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        return reject(new Error(`Failed to download video: HTTP ${response.statusCode}`));
      }
      
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(destPath); });
      file.on('error', (err) => {
        file.close();
        fs.unlink(destPath, () => {});
        reject(new Error(`Failed to download video: ${err.message}`));
      });
    });
    
    request.on('timeout', () => {
      request.destroy();
      file.close();
      fs.unlink(destPath, () => {});
      reject(new Error('Failed to download video: timeout'));
    });
    
    request.on('error', (err) => {
      file.close();
      fs.unlink(destPath, () => {});
      reject(new Error(`Failed to download video: ${err.message}`));
    });
  });
}

async function copyLocal(sourcePath, destPath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(sourcePath)) {
      return reject(new Error('Failed to download video: source file not found'));
    }
    
    ensureDir(path.dirname(destPath));
    
    const readStream = fs.createReadStream(sourcePath);
    const writeStream = fs.createWriteStream(destPath);
    
    readStream.on('error', (err) => {
      writeStream.close();
      fs.unlink(destPath, () => {});
      reject(new Error(`Failed to download video: ${err.message}`));
    });
    
    writeStream.on('error', (err) => {
      readStream.close();
      fs.unlink(destPath, () => {});
      reject(new Error(`Failed to download video: ${err.message}`));
    });
    
    writeStream.on('finish', () => resolve(destPath));
    readStream.pipe(writeStream);
  });
}

/**
 * Downloads a video from URL or copies from local path.
 * @param {string} url - Video URL or local file path
 * @param {string} destPath - Destination file path
 * @param {Object} options - Optional config
 * @returns {Promise<string>} Destination path on success
 */
export async function download(url, destPath, options = {}) {
  if (!url?.trim()) {
    throw new Error('Video URL is required');
  }
  
  if (!destPath?.trim()) {
    throw new Error('Destination path is required');
  }
  
  const trimmedUrl = url.trim();
  return isRemoteUrl(trimmedUrl) 
    ? downloadRemote(trimmedUrl, destPath, options.timeout) 
    : copyLocal(trimmedUrl, destPath);
}

export default { download, isRemoteUrl };
