# Test Data and Fixtures Management

**Quick Overview:** Comprehensive guide to managing test data, fixtures, and test user credentials for E2E and integration tests.

---

## Overview

Test data and fixtures provide consistent, reusable test data across all tests. The testing project uses:
- **auth.json** - Test user credentials (E2E tests)
- **test-data.ts** - Job fixtures and details (integration tests)
- **.env** - Environment configuration
- **Global teardown** - Automatic test data cleanup

---

## Test User Credentials

**File:** `e2e/fixtures/auth.json`

### Structure

```json
{
  "testUser": {
    "username": "test123456789",
    "password": "test123456789"
  }
}
```

### Usage in E2E Tests

```typescript
import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Workflow Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Login with test user
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should perform action', async ({ page }) => {
    // Test already logged in
  });
});
```

**Benefits:**
- ✅ Centralized credentials
- ✅ Easy to update (change once, affects all tests)
- ✅ Version controlled (safe - test account only)
- ✅ Consistent across all E2E tests

### Creating Test User

**Backend setup:**
```bash
# Create test user in backend
cd backend
python scripts/create_test_user.py --username test123456789 --password test123456789
```

**Or manually:**
1. Start backend: `python api.py`
2. Register test user via API
3. Verify login works
4. Update `auth.json` with credentials

---

## Integration Test Fixtures

**File:** `integration/helpers/test-data.ts`

### Test Job Fixtures

```typescript
export const testJobs = {
  google: {
    company: 'Google',
    position: 'Senior Backend Engineer',
    jobKey: 'google|senior backend engineer',
  },
  amazon: {
    company: 'Amazon',
    position: 'Staff Engineer',
    jobKey: 'amazon|staff engineer',
  },
  microsoft: {
    company: 'Microsoft',
    position: 'Principal Engineer',
    jobKey: 'microsoft|principal engineer',
  },
};
```

**Purpose:**
- Known job keys for testing
- Consistent test data across tests
- Easy to reference in multiple tests

**Usage:**
```typescript
import { testJobs } from './helpers/test-data.js';

const response = await apiClient.updateJobStatus(
  testJobs.google.jobKey,
  'favorite'
);
```

### Application Details Fixture

```typescript
export const applicationDetails = {
  recruiterName: 'John Doe',
  recruiterEmail: 'john@example.com',
  recruiterPhone: '+1-555-0123',
  applicationDate: '2024-01-15',
  applicationStage: 'Applied - Waiting Response',
  expectedSalary: '200000',
  notes: 'Test application',
};
```

**Purpose:**
- Complete application details for marking jobs as applied
- Valid field values
- Reusable across tests

**Usage:**
```typescript
import { applicationDetails } from './helpers/test-data.js';

const response = await apiClient.updateJobStatus(
  jobKey,
  'applied',
  applicationDetails
);
```

### Archive Details Fixture

```typescript
export const archiveDetails = {
  archiveReason: 'Not Relevant',
  notes: 'Test archive',
};
```

**Purpose:**
- Valid archive reasons
- Consistent archive data

**Usage:**
```typescript
import { archiveDetails } from './helpers/test-data.js';

const response = await apiClient.updateJobStatus(
  jobKey,
  'archive',
  archiveDetails
);
```

### Favorite Details Fixture

```typescript
export const favoriteDetails = {
  notes: 'Test favorite notes',
};
```

**Purpose:**
- Favorite job notes
- Optional metadata

**Usage:**
```typescript
import { favoriteDetails } from './helpers/test-data.js';

const response = await apiClient.updateJobStatus(
  jobKey,
  'favorite',
  favoriteDetails
);
```

---

## Environment Configuration

**File:** `.env`

### Complete Configuration

```bash
# Backend API
BACKEND_URL=http://localhost:5000
BACKEND_API_URL=http://localhost:5000/api

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Test User Credentials
TEST_USERNAME=test123456789
TEST_PASSWORD=test123456789

# File Paths
JOB_TRACKING_FILE=../backend/output/job_tracking.json
JOB_APPLICATIONS_CSV=../backend/output/job_applications.csv

# Test Configuration
TEST_TIMEOUT=30000
HEADLESS=true
```

### Usage in Tests

**Integration tests:**
```typescript
import dotenv from 'dotenv';
dotenv.config();

// Access environment variables
const apiUrl = process.env.BACKEND_API_URL || 'http://localhost:5000/api';
const username = process.env.TEST_USERNAME || 'testuser';
```

**Playwright config:**
```typescript
export default defineConfig({
  use: {
    baseURL: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
});
```

---

## Test Data Cleanup Strategy

### Global Teardown

**File:** `global-teardown.ts`

```typescript
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function globalTeardown() {
  console.log('🧹 Cleaning up test data...');

  // Clean up test jobs from job_tracking.json
  const jobTrackingPath = path.join(__dirname, '../backend/output/job_tracking.json');

  if (fs.existsSync(jobTrackingPath)) {
    const data = JSON.parse(fs.readFileSync(jobTrackingPath, 'utf-8'));

    // Remove test jobs (jobs with "test-" prefix in key)
    const cleaned = Object.fromEntries(
      Object.entries(data).filter(([key]) => !key.includes('test-'))
    );

    fs.writeFileSync(jobTrackingPath, JSON.stringify(cleaned, null, 2));
    console.log('✅ Test data cleaned from job_tracking.json');
  }

  console.log('✅ Teardown complete');
}

export default globalTeardown;
```

**How it works:**
1. Runs automatically after all tests complete
2. Reads `job_tracking.json`
3. Filters out jobs with "test-" prefix
4. Writes cleaned data back
5. Preserves real job data

**Test data identification:**
- Test jobs have "test-" prefix in job key
- Example: `test-google|engineer` vs `google|engineer`
- Global teardown removes all "test-" prefixed jobs

---

## Creating New Test Fixtures

### Adding New Job Fixture

**1. Add to test-data.ts:**
```typescript
export const testJobs = {
  // Existing jobs...
  apple: {
    company: 'Apple',
    position: 'iOS Engineer',
    jobKey: 'apple|ios engineer',
  },
};
```

**2. Use in tests:**
```typescript
import { testJobs } from './helpers/test-data.js';

it('should favorite Apple job', async () => {
  const response = await apiClient.updateJobStatus(
    testJobs.apple.jobKey,
    'favorite'
  );
  assert.strictEqual(response.success, true);
});
```

### Adding New Detail Fixture

**1. Define fixture:**
```typescript
export const interviewDetails = {
  interviewDate: '2024-02-15',
  interviewType: 'Technical Phone Screen',
  interviewerName: 'Jane Smith',
  notes: 'Test interview notes',
};
```

**2. Use in tests:**
```typescript
import { interviewDetails } from './helpers/test-data.js';

it('should update interview details', async () => {
  const response = await apiClient.updateJobStatus(
    jobKey,
    'applied',
    { ...applicationDetails, ...interviewDetails }
  );
  assert.strictEqual(response.success, true);
});
```

---

## Test Data Best Practices

### ✅ DO:

1. **Use fixtures for all test data**
   ```typescript
   // ✅ Good
   import { applicationDetails } from './helpers/test-data.js';
   await apiClient.updateJobStatus(jobKey, 'applied', applicationDetails);

   // ❌ Bad - hardcoded
   await apiClient.updateJobStatus(jobKey, 'applied', {
     recruiterName: 'John',
     // ... hardcoded values
   });
   ```

2. **Centralize test users**
   ```typescript
   // ✅ Good
   import auth from './fixtures/auth.json';
   await page.fill('input[name="username"]', auth.testUser.username);

   // ❌ Bad - hardcoded
   await page.fill('input[name="username"]', 'test123');
   ```

3. **Use descriptive fixture names**
   ```typescript
   // ✅ Good
   export const applicationDetails = { ... };
   export const seniorEngineerJob = { ... };

   // ❌ Bad
   export const data1 = { ... };
   export const job = { ... };
   ```

4. **Document fixture purpose**
   ```typescript
   /**
    * Complete application details for marking jobs as applied.
    * Includes all required and optional fields.
    */
   export const applicationDetails = {
     recruiterName: 'John Doe',
     // ...
   };
   ```

5. **Version control fixtures**
   - ✅ Commit `test-data.ts`
   - ✅ Commit `auth.json` (test credentials only!)
   - ✅ Commit `.env.example`
   - ❌ DON'T commit `.env` (if it has real credentials)

### ❌ DON'T:

1. **Don't hardcode test data in tests**
2. **Don't use production credentials**
3. **Don't commit sensitive data** (real API keys, real passwords)
4. **Don't share mutable fixtures** (each test should get fresh copy if modified)
5. **Don't skip cleanup** (always remove test data)

---

## Test Data Isolation

### Each Test Should Be Independent

**Pattern:**
```typescript
describe('Job Status Updates', () => {
  // ✅ Each test uses different job
  it('test 1', async () => {
    await apiClient.updateJobStatus(testJobs.google.jobKey, 'favorite');
  });

  it('test 2', async () => {
    await apiClient.updateJobStatus(testJobs.amazon.jobKey, 'favorite');
  });

  it('test 3', async () => {
    await apiClient.updateJobStatus(testJobs.microsoft.jobKey, 'favorite');
  });
});
```

**Why:** Tests can run in any order, no dependencies.

### Avoid Shared Mutable State

**❌ Bad:**
```typescript
let sharedJob = testJobs.google;

it('test 1', async () => {
  sharedJob.status = 'favorite'; // Mutates shared state
});

it('test 2', async () => {
  // Depends on test 1 mutation
  assert.strictEqual(sharedJob.status, 'favorite');
});
```

**✅ Good:**
```typescript
it('test 1', async () => {
  const job = { ...testJobs.google }; // Fresh copy
  const response = await apiClient.updateJobStatus(job.jobKey, 'favorite');
  assert.strictEqual(response.data.status, 'favorite');
});

it('test 2', async () => {
  const job = { ...testJobs.google }; // Independent
  const response = await apiClient.getStatusCounts();
  assert.ok(response.data.favorite >= 0);
});
```

---

## Dynamic Test Data Generation

### When to Use

Use dynamic data for:
- Unique identifiers (timestamps, UUIDs)
- Randomized testing
- Load testing
- Edge cases

### Examples

**Timestamp-based job key:**
```typescript
const uniqueJob = {
  company: 'TestCorp',
  position: 'Engineer',
  jobKey: `test-job-${Date.now()}`, // Unique per test run
};

await apiClient.updateJobStatus(uniqueJob.jobKey, 'favorite');
```

**Random data generation:**
```typescript
function generateTestJob() {
  const timestamp = Date.now();
  return {
    company: `TestCorp-${timestamp}`,
    position: 'Test Engineer',
    jobKey: `test-${timestamp}|engineer`,
  };
}

it('should handle unique jobs', async () => {
  const job = generateTestJob();
  const response = await apiClient.updateJobStatus(job.jobKey, 'favorite');
  assert.strictEqual(response.success, true);
});
```

---

## Environment-Specific Fixtures

### Development vs CI

**Pattern:**
```typescript
const testConfig = {
  baseURL: process.env.CI
    ? 'http://test-backend:5000'
    : 'http://localhost:5000',

  testUser: process.env.CI
    ? { username: 'ci-user', password: 'ci-pass' }
    : { username: 'test123', password: 'test123' },
};
```

**Usage:**
```typescript
await apiClient.login(testConfig.testUser.username, testConfig.testUser.password);
```

---

## Fixture Organization

### Current Structure

```
testing/
├── e2e/
│   └── fixtures/
│       └── auth.json              # Test user credentials
│
├── integration/
│   └── helpers/
│       ├── api-client.ts          # API client wrapper
│       └── test-data.ts           # Test fixtures
│
├── .env                           # Environment config
└── global-teardown.ts             # Cleanup script
```

### When to Create New Fixtures

**Create new fixture file when:**
- Adding new test category (e.g., `interview-data.ts`)
- Domain-specific test data (e.g., `scraper-test-data.ts`)
- Large fixture sets (split into multiple files)

**Add to existing fixture when:**
- Small additions
- Related to existing fixtures
- Same test category

---

## Troubleshooting

### Issue: Test user can't login

**Check:**
```bash
# Verify test user exists
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "test123456789", "password": "test123456789"}'

# Expected: Access token
# If error: Create test user
```

### Issue: Test data not cleaned up

**Check:**
```bash
# View test data in job_tracking.json
cat ../backend/output/job_tracking.json | grep "test-"

# Manually clean if needed
# (Or re-run global-teardown.ts)
```

### Issue: Fixtures not found

**Error:** `Cannot find module './fixtures/auth.json'`

**Fix:**
```bash
# Check file exists
ls e2e/fixtures/auth.json

# Check import path
import auth from './fixtures/auth.json' with { type: 'json' };
```

---

## Related Documentation

- [architecture.md](./architecture.md) - Testing architecture
- [integration-testing.md](./integration-testing.md) - Integration test patterns
- [test-workflows.md](./test-workflows.md) - E2E test workflows
- [common-tasks.md](./common-tasks.md) - Common testing tasks

---

**Well-organized test data makes tests reliable and maintainable.**
