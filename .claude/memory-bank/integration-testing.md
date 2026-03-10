# Integration Testing with Node Test Runner

**Quick Overview:** Guide to API integration testing using Node's built-in test runner and custom API client.

---

## Overview

Integration tests verify backend API functionality directly without browser automation. They use:
- **Node Test Runner** (`node:test`) - Built-in testing framework
- **API Client** - Custom Axios wrapper for Job Scanner API
- **Test Fixtures** - Reusable test data

**Location:** `/testing/integration/*.test.ts`

**Purpose:** Fast, reliable API endpoint testing without browser overhead.

---

## Node Test Runner Syntax

### Basic Structure

```typescript
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

describe('Test Suite Name', () => {
  before(async () => {
    // Setup once before all tests
  });

  after(async () => {
    // Cleanup after all tests
  });

  it('should do something', async () => {
    // Test code
    assert.strictEqual(actual, expected);
  });
});
```

**Key differences from Playwright:**
- No `test` function - use `it` or `test`
- No `expect` - use `assert` from node:assert
- No browser/page context
- Direct HTTP calls via axios

---

## API Client Architecture

**File:** `integration/helpers/api-client.ts`

### JobScannerAPIClient Class

```typescript
export class JobScannerAPIClient {
  private client: AxiosInstance;
  private accessToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.BACKEND_API_URL || 'http://localhost:5000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth interceptor
    this.client.interceptors.request.use((config) => {
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`;
      }
      return config;
    });
  }

  async login(username: string, password: string): Promise<void> {
    const response = await this.client.post('/auth/login', {
      username,
      password,
    });
    this.accessToken = response.data.data.access_token;
  }

  async updateJobStatus(
    jobKey: string,
    status: 'all' | 'favorite' | 'applied' | 'archive',
    details?: Record<string, any>
  ): Promise<any> {
    const response = await this.client.put(`/jobs/${encodeURIComponent(jobKey)}/status`, {
      status,
      details,
    });
    return response.data;
  }

  async getJobs(params?: Record<string, any>): Promise<any> {
    const response = await this.client.get('/jobs', { params });
    return response.data;
  }

  async getStatusCounts(): Promise<any> {
    const response = await this.client.get('/jobs/status/counts');
    return response.data;
  }
}

export const apiClient = new JobScannerAPIClient();
```

**Benefits:**
- ✅ Centralized API calls
- ✅ Automatic authentication headers
- ✅ Reusable across tests
- ✅ Type-safe methods

---

## Integration Test Examples

### Job Status API Tests

**File:** `integration/job-status-api.test.ts`

#### Complete Test Suite Structure

```typescript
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
      // Mark jobs with different statuses
      await apiClient.updateJobStatus(testJobs.google.jobKey, 'favorite');
      await apiClient.updateJobStatus(testJobs.amazon.jobKey, 'applied', applicationDetails);
      await apiClient.updateJobStatus(testJobs.microsoft.jobKey, 'archive', archiveDetails);

      // Get counts
      const response = await apiClient.getStatusCounts();

      assert.ok(response.data.favorite >= 1);
      assert.ok(response.data.applied >= 1);
      assert.ok(response.data.archive >= 1);
    });
  });
});
```

---

## Node Test Runner Assertions

### Strict Equality

```typescript
import assert from 'node:assert';

assert.strictEqual(actual, expected);
assert.strictEqual(response.success, true);
assert.strictEqual(response.data.status, 'favorite');
```

**Why strict:** Avoids type coercion bugs.

### Deep Equality

```typescript
// Compare objects/arrays
assert.deepStrictEqual(actual, expected);

assert.deepStrictEqual(response.data, {
  job_key: 'google|engineer',
  status: 'favorite',
});
```

### Boolean Assertions

```typescript
// Truthy/falsy
assert.ok(value);
assert.ok(response.success);
assert.ok(count > 0);

// Explicit boolean
assert.strictEqual(condition, true);
assert.strictEqual(condition, false);
```

### Throws Assertions

```typescript
// Expect error
await assert.rejects(
  async () => {
    await apiClient.updateJobStatus('invalid-key', 'favorite');
  },
  {
    name: 'AxiosError',
    message: /404/,
  }
);
```

### Not Equal

```typescript
assert.notStrictEqual(actual, unexpected);
assert.notStrictEqual(response.error, null);
```

---

## Running Integration Tests

### Run All Integration Tests

```bash
cd testing
npm run test:integration
```

**Output:**
```
✔ Job Status API Integration Tests (234.567ms)
  ✔ Update Status to Favorite (45.123ms)
    ✔ should mark job as favorite (12.345ms)
    ✔ should update favorite with notes (10.234ms)
  ✔ Update Status to Applied (34.567ms)
    ✔ should mark job as applied with details (15.678ms)
```

### Run Specific Test File

```bash
cd testing
node --import tsx --test integration/job-status-api.test.ts
```

### Run with Filtering

```bash
# Run tests matching pattern
node --import tsx --test integration/*status*.test.ts

# Verbose output
node --import tsx --test --test-reporter=spec integration/*.test.ts
```

---

## Test Fixtures Pattern

**File:** `integration/helpers/test-data.ts`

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

export const applicationDetails = {
  recruiterName: 'John Doe',
  recruiterEmail: 'john@example.com',
  recruiterPhone: '+1-555-0123',
  applicationDate: '2024-01-15',
  applicationStage: 'Applied - Waiting Response',
  expectedSalary: '200000',
  notes: 'Test application',
};

export const archiveDetails = {
  archiveReason: 'Not Relevant',
  notes: 'Test archive',
};

export const favoriteDetails = {
  notes: 'Test favorite notes',
};
```

**Usage:**
```typescript
import { testJobs, applicationDetails } from './helpers/test-data.js';

// Use in test
const response = await apiClient.updateJobStatus(
  testJobs.google.jobKey,
  'applied',
  applicationDetails
);
```

---

## API Client Patterns

### Login Once Pattern

```typescript
describe('API Tests', () => {
  before(async () => {
    // Login once before all tests
    await apiClient.login(
      process.env.TEST_USERNAME || 'testuser',
      process.env.TEST_PASSWORD || 'testpass'
    );
  });

  it('test 1', async () => {
    // Token already set
    const response = await apiClient.getJobs();
    assert.ok(response);
  });

  it('test 2', async () => {
    // Token still valid
    const response = await apiClient.getStatusCounts();
    assert.ok(response);
  });
});
```

### Error Handling

```typescript
it('should handle 404 error', async () => {
  await assert.rejects(
    async () => {
      await apiClient.updateJobStatus('nonexistent-key', 'favorite');
    },
    (err: any) => {
      assert.strictEqual(err.response.status, 404);
      return true;
    }
  );
});

it('should handle network error', async () => {
  // Temporarily break connection
  const badClient = new JobScannerAPIClient();
  badClient.baseURL = 'http://localhost:9999';

  await assert.rejects(
    async () => {
      await badClient.getJobs();
    },
    /ECONNREFUSED/
  );
});
```

### Response Validation

```typescript
it('should return valid response structure', async () => {
  const response = await apiClient.getJobs();

  // Check structure
  assert.ok(response.success !== undefined);
  assert.ok(Array.isArray(response.data));

  // Check required fields
  if (response.data.length > 0) {
    const job = response.data[0];
    assert.ok(job.company);
    assert.ok(job.position);
    assert.ok(job.job_key);
  }
});
```

---

## Integration vs E2E Tests

| Aspect | Integration Tests | E2E Tests (Playwright) |
|--------|------------------|------------------------|
| **Speed** | ✅ Fast (100-500ms per test) | ❌ Slow (3-10s per test) |
| **Browser** | ❌ No browser | ✅ Real browser |
| **UI Testing** | ❌ Cannot test UI | ✅ Tests full UI |
| **API Testing** | ✅ Direct API calls | ⚠️ Indirect through UI |
| **Debugging** | ✅ Easy (simple stack traces) | ⚠️ Harder (browser context) |
| **CI/CD** | ✅ Stable, fast | ⚠️ Can be flaky |
| **Setup** | ✅ Simple | ⚠️ Complex (browser setup) |

**When to use each:**
- **Integration tests:** API endpoint testing, backend logic verification
- **E2E tests:** User workflows, UI interactions, full-stack testing

---

## Best Practices

### ✅ DO:

1. **Use `before()` for setup** - Login once, reuse token
2. **Use test fixtures** - Centralized test data
3. **Use API client** - Don't make raw axios calls
4. **Use strict assertions** - `strictEqual`, not `equal`
5. **Test error cases** - Not just happy path
6. **Keep tests independent** - No shared mutable state
7. **Use descriptive test names** - Clear intent
8. **Clean up test data** - Global teardown removes test jobs

### ❌ DON'T:

1. **Don't make raw HTTP calls** - Use API client wrapper
2. **Don't hard-code test data** - Use fixtures from test-data.ts
3. **Don't skip error testing** - Test failures too
4. **Don't share mutable state** - Each test independent
5. **Don't ignore cleanup** - Remove test data after tests
6. **Don't use loose assertions** - Avoid `equal`, use `strictEqual`

---

## Common Patterns

### Sequential API Calls

```typescript
it('should handle job lifecycle', async () => {
  const { jobKey } = testJobs.google;

  // 1. Favorite
  await apiClient.updateJobStatus(jobKey, 'favorite');
  let response = await apiClient.getStatusCounts();
  assert.ok(response.data.favorite >= 1);

  // 2. Apply
  await apiClient.updateJobStatus(jobKey, 'applied', applicationDetails);
  response = await apiClient.getStatusCounts();
  assert.ok(response.data.applied >= 1);

  // 3. Archive
  await apiClient.updateJobStatus(jobKey, 'archive', archiveDetails);
  response = await apiClient.getStatusCounts();
  assert.ok(response.data.archive >= 1);

  // 4. Remove status
  await apiClient.updateJobStatus(jobKey, 'all');
  response = await apiClient.getStatusCounts();
  // Counts should reflect removal
});
```

### Parallel API Calls

```typescript
it('should handle concurrent updates', async () => {
  // Update multiple jobs in parallel
  await Promise.all([
    apiClient.updateJobStatus(testJobs.google.jobKey, 'favorite'),
    apiClient.updateJobStatus(testJobs.amazon.jobKey, 'applied', applicationDetails),
    apiClient.updateJobStatus(testJobs.microsoft.jobKey, 'archive', archiveDetails),
  ]);

  // Verify all updated
  const response = await apiClient.getStatusCounts();
  assert.ok(response.data.favorite >= 1);
  assert.ok(response.data.applied >= 1);
  assert.ok(response.data.archive >= 1);
});
```

---

## Debugging Integration Tests

### Console Output

```typescript
it('should debug response', async () => {
  const response = await apiClient.getJobs();

  // Log full response for debugging
  console.log('Response:', JSON.stringify(response, null, 2));

  assert.ok(response.success);
});
```

### Axios Request Logging

```typescript
// In api-client.ts
this.client.interceptors.request.use((config) => {
  console.log(`→ ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

this.client.interceptors.response.use((response) => {
  console.log(`← ${response.status} ${response.config.url}`);
  return response;
});
```

### Error Details

```typescript
it('should show detailed error', async () => {
  try {
    await apiClient.updateJobStatus('bad-key', 'favorite');
  } catch (error: any) {
    console.log('Error status:', error.response?.status);
    console.log('Error data:', error.response?.data);
    console.log('Error message:', error.message);
    throw error; // Re-throw for test failure
  }
});
```

---

## Related Documentation

- [architecture.md](./architecture.md) - Testing architecture
- [test-data-fixtures.md](./test-data-fixtures.md) - Test data management
- [common-tasks.md](./common-tasks.md) - Common testing tasks
- [troubleshooting.md](./troubleshooting.md) - Common issues

---

**Integration tests provide fast, reliable backend verification.**
