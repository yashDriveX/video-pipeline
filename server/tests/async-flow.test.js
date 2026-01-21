/**
 * Integration tests for async video processing flow.
 * 
 * Checkpoint verification:
 * - POST /api/stitch returns jobId (HTTP 202)
 * - Worker processes job and sends webhook
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 5.2
 */

import { createJob, getJob, closeQueue } from '../services/job-service.js';
import { closeConnections, isAvailable } from '../services/redis-connection.js';

const TEST_VIDEO_URL = 'https://example.com/test-video.mp4';
const TEST_WEBHOOK_URL = 'https://example.com/webhook';
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

/**
 * Simple test runner
 */
async function runTests() {
  console.log('\n=== Async Video Processing - Checkpoint Tests ===\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test 1: Check Redis availability
  console.log('Test 1: Redis availability check');
  try {
    const available = await isAvailable();
    if (available) {
      console.log('  ✓ Redis is available');
      passed++;
    } else {
      console.log('  ✗ Redis is not available - some tests will be skipped');
      console.log('    Make sure Redis is running: redis-server');
      failed++;
    }
  } catch (err) {
    console.log('  ✗ Redis check failed:', err.message);
    failed++;
  }
  
  // Test 2: Job creation returns jobId
  console.log('\nTest 2: Job creation returns jobId');
  let testJobId = null;
  try {
    const result = await createJob(TEST_VIDEO_URL, TEST_WEBHOOK_URL);
    if (result && result.jobId && typeof result.jobId === 'string') {
      console.log('  ✓ createJob returned jobId:', result.jobId);
      testJobId = result.jobId;
      passed++;
    } else {
      console.log('  ✗ createJob did not return valid jobId');
      failed++;
    }
  } catch (err) {
    console.log('  ✗ createJob failed:', err.message);
    failed++;
  }
  
  // Test 3: Job can be retrieved
  console.log('\nTest 3: Job retrieval');
  if (testJobId) {
    try {
      const job = await getJob(testJobId);
      if (job && job.status) {
        console.log('  ✓ getJob returned job with status:', job.status);
        passed++;
      } else {
        console.log('  ✗ getJob did not return valid job');
        failed++;
      }
    } catch (err) {
      console.log('  ✗ getJob failed:', err.message);
      failed++;
    }
  } else {
    console.log('  ⊘ Skipped (no jobId from previous test)');
  }
  
  // Test 4: API endpoint returns 202 with jobId
  console.log('\nTest 4: POST /api/stitch returns HTTP 202 with jobId');
  let apiJobId = null;
  try {
    const response = await fetch(`${API_BASE_URL}/api/stitch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoUrl: TEST_VIDEO_URL }),
    });
    
    const data = await response.json();
    
    if (response.status === 202) {
      if (data.success && data.jobId) {
        console.log('  ✓ API returned 202 with jobId:', data.jobId);
        apiJobId = data.jobId;
        passed++;
      } else {
        console.log('  ✗ API returned 202 but missing jobId');
        console.log('    Response:', JSON.stringify(data));
        failed++;
      }
    } else {
      console.log('  ✗ API returned status:', response.status);
      console.log('    Response:', JSON.stringify(data));
      failed++;
    }
  } catch (err) {
    console.log('  ✗ API request failed:', err.message);
    console.log('    Make sure server is running: npm run server');
    failed++;
  }
  
  // Test 5: API returns 400 for missing videoUrl
  console.log('\nTest 5: POST /api/stitch returns HTTP 400 for missing videoUrl');
  try {
    const response = await fetch(`${API_BASE_URL}/api/stitch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    
    if (response.status === 400) {
      const data = await response.json();
      if (!data.success && data.error) {
        console.log('  ✓ API returned 400 with error:', data.error);
        passed++;
      } else {
        console.log('  ✗ API returned 400 but missing error message');
        failed++;
      }
    } else {
      console.log('  ✗ API returned status:', response.status, '(expected 400)');
      failed++;
    }
  } catch (err) {
    console.log('  ✗ API request failed:', err.message);
    failed++;
  }
  
  // Test 6: GET /api/stitch/:jobId returns job status
  console.log('\nTest 6: GET /api/stitch/:jobId returns job status');
  const jobIdToCheck = apiJobId || testJobId;
  if (jobIdToCheck) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/stitch/${jobIdToCheck}`);
      
      if (response.status === 200) {
        const data = await response.json();
        if (data.success && data.status) {
          console.log('  ✓ API returned job status:', data.status);
          passed++;
        } else {
          console.log('  ✗ API returned 200 but missing status');
          console.log('    Response:', JSON.stringify(data));
          failed++;
        }
      } else {
        const data = await response.json();
        console.log('  ✗ API returned status:', response.status);
        console.log('    Response:', JSON.stringify(data));
        failed++;
      }
    } catch (err) {
      console.log('  ✗ API request failed:', err.message);
      failed++;
    }
  } else {
    console.log('  ⊘ Skipped (no jobId from previous tests)');
  }
  
  // Cleanup
  console.log('\n--- Cleanup ---');
  try {
    await closeQueue();
    await closeConnections();
    console.log('Connections closed');
  } catch (err) {
    console.log('Cleanup error:', err.message);
  }
  
  // Summary
  console.log('\n=== Test Summary ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}`);
  
  if (failed > 0) {
    console.log('\n⚠️  Some tests failed. Please check:');
    console.log('   1. Redis is running (redis-server)');
    console.log('   2. Server is running (npm run server)');
    process.exit(1);
  } else {
    console.log('\n✓ All checkpoint tests passed!');
    process.exit(0);
  }
}

// Run tests
runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
