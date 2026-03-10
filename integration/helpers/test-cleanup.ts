import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JOB_TRACKING_PATH = path.join(__dirname, '../../../backend/output/job_tracking.json');
const JOB_APPLICATIONS_CSV_PATH = path.join(__dirname, '../../../backend/output/job_applications.csv');

/**
 * Clean test data files before/after tests
 * This ensures test isolation by removing leftover state
 */
export function cleanupTestFiles(): void {
  // Remove job tracking file
  if (fs.existsSync(JOB_TRACKING_PATH)) {
    fs.unlinkSync(JOB_TRACKING_PATH);
  }

  // Remove CSV file
  if (fs.existsSync(JOB_APPLICATIONS_CSV_PATH)) {
    fs.unlinkSync(JOB_APPLICATIONS_CSV_PATH);
  }
}

/**
 * Create initial empty test files
 * Prevents file-not-found errors during tests
 */
export function initializeTestFiles(): void {
  // Create empty job tracking file
  if (!fs.existsSync(JOB_TRACKING_PATH)) {
    fs.writeFileSync(JOB_TRACKING_PATH, JSON.stringify({}), 'utf-8');
  }

  // CSV file will be created by the backend when needed
}

/**
 * Backup existing files before tests
 */
export function backupTestFiles(): { tracking: string | null; csv: string | null } {
  const backup = { tracking: null as string | null, csv: null as string | null };

  if (fs.existsSync(JOB_TRACKING_PATH)) {
    backup.tracking = fs.readFileSync(JOB_TRACKING_PATH, 'utf-8');
  }

  if (fs.existsSync(JOB_APPLICATIONS_CSV_PATH)) {
    backup.csv = fs.readFileSync(JOB_APPLICATIONS_CSV_PATH, 'utf-8');
  }

  return backup;
}

/**
 * Restore backed up files after tests
 */
export function restoreTestFiles(backup: { tracking: string | null; csv: string | null }): void {
  if (backup.tracking !== null) {
    fs.writeFileSync(JOB_TRACKING_PATH, backup.tracking, 'utf-8');
  }

  if (backup.csv !== null) {
    fs.writeFileSync(JOB_APPLICATIONS_CSV_PATH, backup.csv, 'utf-8');
  }
}
