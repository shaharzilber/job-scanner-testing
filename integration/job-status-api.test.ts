import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import { apiClient } from './helpers/api-client.js';
import { testJobs, applicationDetails, archiveDetails } from './helpers/test-data.js';

describe('Job Status API Integration Tests', () => {
  before(async () => {
    // Login before tests
    await apiClient.login(
      process.env.TEST_USERNAME || 'admin',
      process.env.TEST_PASSWORD || 'Admin@123456'
    );
  });

  describe('Update Status to Favorite', () => {
    it('should mark job as favorite', async () => {
      const { jobKey } = testJobs.google;

      const response = await apiClient.updateJobStatus(jobKey, 'favorite');

      assert.strictEqual(response.success, true);
      assert.strictEqual(response.data.status, 'favorite');
      assert.strictEqual(response.data.job_key, jobKey);
    });

    it('should update favorite with notes', async () => {
      const { jobKey } = testJobs.google;

      const response = await apiClient.updateJobStatus(jobKey, 'favorite', {
        notes: 'Very interesting role',
      });

      assert.strictEqual(response.success, true);
      assert.strictEqual(response.data.status, 'favorite');
    });
  });

  describe('Update Status to Applied', () => {
    it('should mark job as applied with details', async () => {
      const { jobKey } = testJobs.amazon;

      const response = await apiClient.updateJobStatus(
        jobKey,
        'applied',
        applicationDetails
      );

      assert.strictEqual(response.success, true);
      assert.strictEqual(response.data.status, 'applied');
    });
  });

  describe('Update Status to Archive', () => {
    it('should archive job with reason', async () => {
      const { jobKey } = testJobs.microsoft;

      const response = await apiClient.updateJobStatus(
        jobKey,
        'archive',
        archiveDetails
      );

      assert.strictEqual(response.success, true);
      assert.strictEqual(response.data.status, 'archive');
    });
  });

  describe('Remove Status (Return to Opportunities)', () => {
    it('should remove tracking status', async () => {
      const { jobKey } = testJobs.google;

      // First favorite it
      await apiClient.updateJobStatus(jobKey, 'favorite');

      // Then remove status
      const response = await apiClient.updateJobStatus(jobKey, 'all');

      assert.strictEqual(response.success, true);
      assert.strictEqual(response.data.status, 'all');
    });
  });

  describe('Status Counts', () => {
    it('should return correct status counts after updates', async () => {
      // Mark google as favorite
      await apiClient.updateJobStatus(testJobs.google.jobKey, 'favorite');

      // Mark amazon as applied
      await apiClient.updateJobStatus(testJobs.amazon.jobKey, 'applied', applicationDetails);

      // Mark microsoft as archive
      await apiClient.updateJobStatus(testJobs.microsoft.jobKey, 'archive', archiveDetails);

      const response = await apiClient.getStatusCounts();

      assert.ok(response.data.favorite >= 1);
      assert.ok(response.data.applied >= 1);
      assert.ok(response.data.archive >= 1);
    });
  });
});
