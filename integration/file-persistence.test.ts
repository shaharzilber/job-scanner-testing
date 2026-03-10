import { describe, it, before, beforeEach } from 'node:test';
import assert from 'node:assert';
import { apiClient } from './helpers/api-client.js';
import { readJobTracking, readJobApplicationsCSV, getJobFromTracking, getJobFromCSV } from './helpers/file-helpers.js';
import { testJobs, applicationDetails, archiveDetails } from './helpers/test-data.js';
import { cleanupTestFiles, initializeTestFiles } from './helpers/test-cleanup.js';

describe('File Persistence Integration Tests', () => {
  before(async () => {
    await apiClient.login(
      process.env.TEST_USERNAME || 'admin',
      process.env.TEST_PASSWORD || 'Admin@123456'
    );
  });

  // Clean up test files before each test to ensure isolation
  beforeEach(() => {
    cleanupTestFiles();
    initializeTestFiles();
  });

  describe('job_tracking.json Updates', () => {
    it('should create entry in job_tracking.json when favoriting', async () => {
      const { jobKey } = testJobs.google;

      await apiClient.updateJobStatus(jobKey, 'favorite', {
        notes: 'Test favorite',
      });

      // Wait a bit for file write
      await new Promise(resolve => setTimeout(resolve, 500));

      const trackingData = getJobFromTracking(jobKey);

      assert.ok(trackingData !== null, 'Tracking data should exist');
      assert.strictEqual(trackingData.status, 'favorite');
      // Check if notes exist in details (backend stores details as provided)
      if (trackingData.details) {
        assert.strictEqual(trackingData.details.notes, 'Test favorite');
      }
      assert.ok(trackingData.updated_at, 'Should have updated_at timestamp');
    });

    it('should update existing entry when changing status', async () => {
      const { jobKey } = testJobs.google;

      // First favorite
      await apiClient.updateJobStatus(jobKey, 'favorite');
      await new Promise(resolve => setTimeout(resolve, 500));

      // Then apply
      await apiClient.updateJobStatus(jobKey, 'applied', applicationDetails);
      await new Promise(resolve => setTimeout(resolve, 500));

      const trackingData = getJobFromTracking(jobKey);

      assert.strictEqual(trackingData.status, 'applied');
      assert.strictEqual(trackingData.details.recruiterName, applicationDetails.recruiterName);
    });

    it('should handle multiple jobs in tracking file', async () => {
      // Update multiple jobs
      await apiClient.updateJobStatus(testJobs.google.jobKey, 'favorite');
      await apiClient.updateJobStatus(testJobs.amazon.jobKey, 'applied', applicationDetails);
      await apiClient.updateJobStatus(testJobs.microsoft.jobKey, 'archive', archiveDetails);

      await new Promise(resolve => setTimeout(resolve, 500));

      const tracking = readJobTracking();

      assert.ok(Object.keys(tracking).length >= 3);
      assert.ok(tracking[testJobs.google.jobKey]);
      assert.ok(tracking[testJobs.amazon.jobKey]);
      assert.ok(tracking[testJobs.microsoft.jobKey]);
    });
  });

  describe('job_applications.csv Export', () => {
    it('should export applied job to CSV', async () => {
      const { jobKey, company } = testJobs.amazon;

      await apiClient.updateJobStatus(jobKey, 'applied', {
        jobTitle: 'Staff Engineer',
        companyName: company,
        ...applicationDetails,
      });

      await new Promise(resolve => setTimeout(resolve, 500));

      const csvData = getJobFromCSV(company);

      assert.ok(csvData !== null);
      assert.strictEqual(csvData.CompanyName, company);
      assert.strictEqual(csvData.RecruiterName, applicationDetails.recruiterName);
      assert.strictEqual(csvData.ApplicationDate, applicationDetails.applicationDate);
    });

    it('should not export favorite to CSV', async () => {
      const { jobKey, company } = testJobs.google;

      await apiClient.updateJobStatus(jobKey, 'favorite');

      await new Promise(resolve => setTimeout(resolve, 500));

      const csv = readJobApplicationsCSV();
      const favoriteInCSV = csv.some(row => row.CompanyName === company && row.Status === 'favorite');

      assert.strictEqual(favoriteInCSV, false);
    });

    it('should export archive to CSV', async () => {
      const { jobKey, company } = testJobs.microsoft;

      await apiClient.updateJobStatus(jobKey, 'archive', {
        jobTitle: 'Principal Engineer',
        companyName: company,
        ...archiveDetails,
      });

      await new Promise(resolve => setTimeout(resolve, 500));

      const csvData = getJobFromCSV(company);

      assert.ok(csvData !== null);
      assert.strictEqual(csvData.ArchiveReason, archiveDetails.archiveReason);
    });
  });
});
