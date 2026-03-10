import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function globalTeardown() {
  console.log('🧹 Cleaning up test data...');

  // Optional: Clean up test data files
  const jobTrackingPath = path.join(__dirname, '../backend/output/job_tracking.json');

  // Read current data
  if (fs.existsSync(jobTrackingPath)) {
    const data = JSON.parse(fs.readFileSync(jobTrackingPath, 'utf-8'));

    // Remove test jobs (jobs with "test-" prefix)
    const cleaned = Object.fromEntries(
      Object.entries(data).filter(([key]) => !key.includes('test-'))
    );

    fs.writeFileSync(jobTrackingPath, JSON.stringify(cleaned, null, 2));
    console.log('✅ Test data cleaned from job_tracking.json');
  }

  console.log('✅ Teardown complete');
}

export default globalTeardown;
