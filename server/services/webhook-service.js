import config from '../config.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getBackoffDelay = (attempt, baseDelay = 1000) => baseDelay * Math.pow(2, attempt);

/**
 * Sends webhook notification with retry logic.
 * @param {string} url - Webhook URL
 * @param {Object} payload - Payload to send
 * @param {number} maxRetries - Max retry attempts (default: 3)
 * @returns {Promise<boolean>} True if delivery succeeded
 */
async function send(url, payload, maxRetries = 3) {
  const timeout = config.webhook?.timeout || 10000;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {return true;}
      
      console.warn(`Webhook delivery failed (attempt ${attempt + 1}/${maxRetries}): HTTP ${response.status}`);
    } catch (error) {
      const errorMessage = error.name === 'AbortError' ? 'Request timeout' : error.message;
      console.warn(`Webhook delivery error (attempt ${attempt + 1}/${maxRetries}): ${errorMessage}`);
    }
    
    if (attempt < maxRetries - 1) {
      await delay(getBackoffDelay(attempt));
    }
  }
  
  console.error(`Webhook delivery failed after ${maxRetries} attempts: ${url}`);
  return false;
}

export { send, delay, getBackoffDelay };
