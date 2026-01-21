import config from '../config.js';

function buildPayload(videoUrl, uniqueId, angle) {
  return {
    file_urls: [{ angle, url: videoUrl }],
    unique_id: uniqueId,
    service_name: config.lens.serviceName,
  };
}

function buildHeaders() {
  return {
    'X-API-Key': config.lens.apiKey,
    'Content-Type': 'application/json',
  };
}

function buildEndpoint() {
  const baseUrl = config.lens.serviceUrl;
  return baseUrl.endsWith('/') ? `${baseUrl}blur` : `${baseUrl}/blur`;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function submitVideo({ videoUrl, uniqueId, angle = 'front_view' }) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.lens.requestTimeout);

    const response = await fetch(buildEndpoint(), {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(buildPayload(videoUrl, uniqueId, angle)),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {return { success: true };}

    let errorMessage;
    try {
      const errorBody = await response.json();
      errorMessage = errorBody.message || errorBody.error || response.statusText;
    } catch {
      errorMessage = response.statusText;
    }

    return { success: false, error: `Lens API error: ${response.status} ${errorMessage}`, statusCode: response.status };
  } catch (error) {
    if (error.name === 'AbortError') {
      return { success: false, error: 'Lens API request timeout' };
    }
    return { success: false, error: `Lens API request failed: ${error.message}` };
  }
}

async function submitVideoWithRetry(options) {
  const { maxRetries, retryBaseDelay } = config.lens;
  let lastResult;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    lastResult = await submitVideo(options);
    if (lastResult.success) {return lastResult;}

    console.warn(`[LensClient] Retry ${attempt + 1}/${maxRetries} failed: ${lastResult.error}`);

    if (attempt < maxRetries - 1) {
      await delay(retryBaseDelay * Math.pow(2, attempt));
    }
  }

  return {
    success: false,
    error: `Lens API failed after ${maxRetries} attempts: ${lastResult.error}`,
    statusCode: lastResult.statusCode,
  };
}

export { submitVideo, submitVideoWithRetry, buildPayload, buildHeaders, buildEndpoint };
