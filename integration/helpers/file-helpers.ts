import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JOB_TRACKING_PATH = path.join(__dirname, '../../../backend/output/job_tracking.json');
const JOB_APPLICATIONS_CSV_PATH = path.join(__dirname, '../../../backend/output/job_applications.csv');

export function readJobTracking(): Record<string, any> {
  if (!fs.existsSync(JOB_TRACKING_PATH)) {
    return {};
  }
  const content = fs.readFileSync(JOB_TRACKING_PATH, 'utf-8');
  return JSON.parse(content);
}

export function readJobApplicationsCSV(): Record<string, any>[] {
  if (!fs.existsSync(JOB_APPLICATIONS_CSV_PATH)) {
    return [];
  }
  const content = fs.readFileSync(JOB_APPLICATIONS_CSV_PATH, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
  });
}

export function getJobFromTracking(jobKey: string): any | null {
  const tracking = readJobTracking();
  return tracking[jobKey] || null;
}

export function getJobFromCSV(companyName: string): any | null {
  const csv = readJobApplicationsCSV();
  return csv.find(row => row.CompanyName === companyName) || null;
}

export function waitForFileUpdate(
  filePath: string,
  checkFn: () => boolean,
  timeout: number = 5000
): Promise<void> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      if (checkFn()) {
        clearInterval(interval);
        resolve();
      } else if (Date.now() - startTime > timeout) {
        clearInterval(interval);
        reject(new Error('File update timeout'));
      }
    }, 100);
  });
}
