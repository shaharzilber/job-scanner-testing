import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import { apiClient } from './helpers/api-client.js';
import { getJobFromTracking } from './helpers/file-helpers.js';
import { testJobs, applicationDetails } from './helpers/test-data.js';

describe('Status Transitions Integration Tests', () => {
  before(async () => {
    await apiClient.login(
      process.env.TEST_USERNAME || 'admin',
      process.env.TEST_PASSWORD || 'Admin@123456'
    );
  });

  it('should transition: all → favorite → applied', async () => {
    const { jobKey } = testJobs.google;

    // 1. Mark as favorite
    await apiClient.updateJobStatus(jobKey, 'favorite');
    await new Promise(resolve => setTimeout(resolve, 500));

    let tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.status, 'favorite');

    // 2. Mark as applied (transition from favorite)
    await apiClient.updateJobStatus(jobKey, 'applied', applicationDetails);
    await new Promise(resolve => setTimeout(resolve, 500));

    tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.status, 'applied');
  });

  it('should transition: favorite → archive → all', async () => {
    const { jobKey } = testJobs.amazon;

    // 1. Mark as favorite
    await apiClient.updateJobStatus(jobKey, 'favorite');
    await new Promise(resolve => setTimeout(resolve, 500));

    // 2. Archive it
    await apiClient.updateJobStatus(jobKey, 'archive', {
      archiveReason: 'Not Relevant',
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    let tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.status, 'archive');

    // 3. Return to opportunities
    await apiClient.updateJobStatus(jobKey, 'all');
    await new Promise(resolve => setTimeout(resolve, 500));

    tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.status, 'all');
  });

  it('should update details for same status', async () => {
    const { jobKey } = testJobs.microsoft;

    // 1. Mark as favorite with notes
    await apiClient.updateJobStatus(jobKey, 'favorite', {
      notes: 'Initial notes',
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    let tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.details.notes, 'Initial notes');

    // 2. Update favorite notes
    await apiClient.updateJobStatus(jobKey, 'favorite', {
      notes: 'Updated notes',
    });
    await new Promise(resolve => setTimeout(resolve, 500));

    tracking = getJobFromTracking(jobKey);
    assert.strictEqual(tracking.details.notes, 'Updated notes');
  });
});
