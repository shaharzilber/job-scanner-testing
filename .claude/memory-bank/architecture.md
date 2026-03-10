# Testing Architecture

**Quick Overview:** Comprehensive testing strategy using Playwright for E2E tests and Node test runner for integration tests.

---

## Architecture Overview

The testing project follows a **two-tier testing architecture**:

1. **E2E Tests (Playwright)** - Browser automation testing user workflows
2. **Integration Tests (Node Test Runner)** - API and backend integration testing

```
┌─────────────────────────────────────────────────────────────┐
│                    Testing Architecture                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────┐      │
│  │         E2E Tests (Playwright)                    │      │
│  │  - Browser automation                             │      │
│  │  - Full user workflows                            │      │
│  │  - UI interaction testing                         │      │
│  └──────────────┬───────────────────────────────────┘      │
│                 │                                            │
│                 ▼                                            │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Frontend (React)                          │      │
│  │  http://localhost:5173                            │      │
│  └──────────────┬───────────────────────────────────┘      │
│                 │                                            │
│                 ▼                                            │
│  ┌──────────────────────────────────────────────────┐      │
│  │         Backend API (Flask)                       │      │
│  │  http://localhost:5000/api                        │      │
│  └──────────────┬───────────────────────────────────┘      │
│                 │                                            │
│                 ▼                                            │
│  ┌──────────────────────────────────────────────────┐      │
│  │  Integration Tests (Node Test Runner)            │      │
│  │  - Direct API calls                               │      │
│  │  - Backend logic verification                     │      │
│  │  - Database/file persistence                      │      │
│  └──────────────────────────────────────────────────┘      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Directory Structure

```
testing/
├── e2e/                              # E2E tests (Playwright)
│   ├── apply-workflow.spec.ts        # Apply workflow tests
│   ├── archive-workflow.spec.ts      # Archive workflow tests
│   ├── favorite-workflow.spec.ts     # Favorite workflow tests
│   ├── status-transitions.spec.ts    # Status change tests
│   └── fixtures/
│       └── auth.json                 # Test user credentials
│
├── integration/                      # Integration tests (Node)
│   ├── job-status-api.test.ts        # API endpoint tests
│   ├── status-transitions.test.ts    # Status logic tests
│   ├── file-persistence.test.ts      # File I/O tests
│   └── helpers/
│       ├── api-client.js             # Axios API wrapper
│       └── test-data.js              # Test fixtures
│
├── global-setup.ts                   # Pre-test server verification
├── global-teardown.ts                # Post-test data cleanup
├── playwright.config.ts              # Playwright configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies and scripts
└── .env                              # Environment variables
```

---

## Test Categories

### E2E Tests (Browser Automation)

**Purpose:** Test complete user workflows through the browser

**Tool:** Playwright 1.40.0+

**Location:** `/testing/e2e/*.spec.ts`

**Characteristics:**
- ✅ Tests full user journey
- ✅ Browser automation (Chromium, Firefox, WebKit)
- ✅ UI interaction (clicks, forms, navigation)
- ✅ Visual verification (screenshots, videos)
- ✅ Slow but comprehensive
- ✅ Catches UI bugs

**Example workflow:**
```typescript
test('should mark job as applied', async ({ page }) => {
  // 1. Login
  await page.goto('/login');
  await page.fill('input[name="username"]', 'test123');
  await page.click('button[type="submit"]');

  // 2. Navigate to job
  await page.click('.job-card:first-child');

  // 3. Mark as applied
  await page.click('button:has-text("Mark as Applied")');
  await page.fill('input[name="applicationDate"]', '2024-01-15');
  await page.click('button:has-text("Save")');

  // 4. Verify
  await expect(page.locator('.toast')).toContainText('Job marked as applied');
});
```

**When to use:**
- Testing user workflows
- Verifying UI interactions
- End-to-end feature validation
- Regression testing

---

### Integration Tests (API Testing)

**Purpose:** Test API endpoints and backend integration directly

**Tool:** Node Test Runner (`node:test`)

**Location:** `/testing/integration/*.test.ts`

**Characteristics:**
- ✅ Direct API calls (no browser)
- ✅ Fast execution
- ✅ Backend logic verification
- ✅ Database/file persistence testing
- ✅ Easy to debug
- ✅ Catches backend bugs

**Example workflow:**
```typescript
describe('Job Status API', () => {
  it('should mark job as applied', async () => {
    // Direct API call
    const response = await apiClient.updateJobStatus(
      'job-123',
      'applied',
      { applicationDate: '2024-01-15' }
    );

    // Verify response
    assert.strictEqual(response.success, true);
    assert.strictEqual(response.data.status, 'applied');
  });
});
```

**When to use:**
- Testing API endpoints
- Verifying backend logic
- Testing database operations
- Performance testing
- Quick feedback during development

---

## Global Setup & Teardown

### Global Setup Architecture

**File:** `global-setup.ts`

**Purpose:** Verify system readiness before running tests

**Execution:** Runs ONCE before all tests

**Strategy:**
```typescript
async function globalSetup() {
  console.log('🔍 Verifying servers are running...');

  // 1. Check backend server
  await axios.get('http://localhost:5000/api/health', { timeout: 5000 });
  console.log('✅ Backend server is running');

  // 2. Check frontend server
  await axios.get('http://localhost:5173/', { timeout: 5000 });
  console.log('✅ Frontend server is running');

  console.log('✅ All servers ready for testing');
}
```

**Why this approach:**
- ✅ Fails fast if servers not running
- ✅ Clear error messages ("❌ Backend server is not running...")
- ✅ Prevents wasted test time
- ✅ Ensures consistent test environment

**Checks performed:**
1. Backend API health check (`/api/health`)
2. Frontend server reachability (HTTP 200)
3. Timeouts set to 5 seconds (fail fast)

**Error handling:**
```typescript
try {
  await axios.get('http://localhost:5000/api/health', { timeout: 5000 });
} catch (error) {
  throw new Error('❌ Backend server is not running. Start it with: cd backend && python api.py');
}
```

---

### Global Teardown Architecture

**File:** `global-teardown.ts`

**Purpose:** Clean up test data after all tests complete

**Execution:** Runs ONCE after all tests

**Strategy:**
```typescript
async function globalTeardown() {
  console.log('🧹 Cleaning up test data...');

  // 1. Read job tracking file
  const jobTrackingPath = path.join(__dirname, '../backend/output/job_tracking.json');
  const data = JSON.parse(fs.readFileSync(jobTrackingPath, 'utf-8'));

  // 2. Filter out test jobs
  const cleaned = Object.fromEntries(
    Object.entries(data).filter(([key]) => !key.includes('test-'))
  );

  // 3. Write cleaned data back
  fs.writeFileSync(jobTrackingPath, JSON.stringify(cleaned, null, 2));
  console.log('✅ Test data cleaned from job_tracking.json');
}
```

**Why this approach:**
- ✅ Removes test pollution from database
- ✅ Preserves real job data
- ✅ Idempotent (safe to run multiple times)
- ✅ Clear logging

**Cleanup strategy:**
- Test jobs identified by "test-" prefix in job key
- Only test jobs removed
- Real job data preserved
- File structure maintained

---

## Test Isolation Strategy

### Principle: Tests Must Be Independent

**Each test should:**
- ✅ Run in isolation (no shared state)
- ✅ Set up its own test data
- ✅ Clean up after itself
- ✅ Not depend on other tests' execution order
- ✅ Be repeatable

### Implementation Strategies

#### 1. E2E Test Isolation

**Use `beforeEach` for common setup:**
```typescript
test.describe('Apply Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Fresh login for each test
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('test 1', async ({ page }) => {
    // Starts fresh with logged-in state
  });

  test('test 2', async ({ page }) => {
    // Also starts fresh (independent of test 1)
  });
});
```

**Why this works:**
- Each test gets fresh browser context
- No cookies/localStorage shared between tests
- Login state reset for each test
- Tests can run in any order

#### 2. Integration Test Isolation

**Use `before` for one-time setup:**
```typescript
describe('API Tests', () => {
  before(async () => {
    // Login once (shared session token)
    await apiClient.login('test123', 'test123');
  });

  it('test 1', async () => {
    // Uses shared API client
  });

  it('test 2', async () => {
    // Also uses shared API client
  });
});
```

**Why this works:**
- API calls are stateless
- Each test creates its own test data
- No browser state to share
- Fast execution (no repeated logins)

#### 3. Test Data Isolation

**Each test uses unique identifiers:**
```typescript
test('should favorite job', async ({ page }) => {
  // Use unique test job
  const testJobKey = `test-job-${Date.now()}`;

  // Create test job
  await createTestJob(testJobKey);

  // Test favoriting
  await favoriteJob(testJobKey);

  // Cleanup
  await deleteTestJob(testJobKey);
});
```

**Why this works:**
- No conflicts between parallel tests
- No dependency on test execution order
- Safe to run tests in parallel
- Clean separation of test data

---

## Environment Configuration

### Configuration Files

**1. `.env` (Test Configuration)**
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

**2. `playwright.config.ts` (Playwright Configuration)**
```typescript
export default defineConfig({
  testDir: './e2e',                    // E2E test directory
  fullyParallel: true,                 // Run tests in parallel
  forbidOnly: !!process.env.CI,        // Prevent .only in CI
  retries: process.env.CI ? 2 : 0,     // Retry on CI
  workers: process.env.CI ? 1 : undefined, // Single worker on CI
  reporter: 'html',                    // HTML report

  use: {
    baseURL: 'http://localhost:3002',  // Frontend base URL
    trace: 'on-first-retry',           // Trace on retry
    screenshot: 'only-on-failure',     // Screenshots on failure
    video: 'retain-on-failure',        // Videos on failure
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

**3. `tsconfig.json` (TypeScript Configuration)**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM"],
    "types": ["node", "@playwright/test"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@helpers/*": ["./integration/helpers/*"],
      "@fixtures/*": ["./e2e/fixtures/*"]
    }
  },
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Browser Automation Strategy

### Multi-Browser Testing

**Configured browsers:**
- **Chromium** - Google Chrome / Microsoft Edge
- **Firefox** - Mozilla Firefox
- **WebKit** - Safari (desktop)

**Why test multiple browsers:**
- ✅ Catch browser-specific bugs
- ✅ Ensure cross-browser compatibility
- ✅ Different rendering engines
- ✅ Different JavaScript behavior

**Run specific browser:**
```bash
# Run only Chromium
npm run test:e2e -- --project=chromium

# Run only Firefox
npm run test:e2e -- --project=firefox

# Run only WebKit
npm run test:e2e -- --project=webkit

# Run all browsers (default)
npm run test:e2e
```

### Parallel Execution Strategy

**Configuration:**
```typescript
{
  fullyParallel: true,                 // Run tests in parallel
  workers: process.env.CI ? 1 : undefined, // CI: serial, local: parallel
}
```

**Why parallel execution:**
- ✅ Faster test runs (3x-5x speedup)
- ✅ Better resource utilization
- ✅ Encourages test independence

**Why serial on CI:**
- ✅ More stable (no race conditions)
- ✅ Easier to debug failures
- ✅ Consistent resource usage

**Trade-offs:**
| Aspect | Parallel | Serial |
|--------|----------|--------|
| Speed | ✅ Fast (3-5x) | ❌ Slow |
| Stability | ⚠️ Flaky if tests not isolated | ✅ Very stable |
| Debugging | ⚠️ Harder | ✅ Easier |
| Resource usage | ⚠️ High | ✅ Low |
| CI/CD | ⚠️ Can be unstable | ✅ Recommended |

---

## Test Artifacts Strategy

### Screenshots

**When:** Captured automatically on test failure

**Configuration:** `screenshot: 'only-on-failure'`

**Location:** `test-results/<test-name>/test-failed-1.png`

**Why:**
- ✅ Visual debugging
- ✅ See exact failure state
- ✅ No storage waste on passing tests

**View:**
```bash
# Screenshots saved in test-results/
ls -la test-results/*/test-failed-*.png
```

### Videos

**When:** Retained only on test failure

**Configuration:** `video: 'retain-on-failure'`

**Location:** `test-results/<test-name>/video.webm`

**Why:**
- ✅ See sequence of events leading to failure
- ✅ Understand timing issues
- ✅ No storage waste on passing tests

**View:**
```bash
# Videos saved in test-results/
ls -la test-results/*/video.webm

# Play video
open test-results/apply-workflow-should-mark-job-as-applied-chromium/video.webm
```

### Traces

**When:** Captured on first retry

**Configuration:** `trace: 'on-first-retry'`

**Location:** `test-results/<test-name>/trace.zip`

**Why:**
- ✅ Comprehensive debugging info
- ✅ Network requests captured
- ✅ Console logs included
- ✅ DOM snapshots at each step

**View:**
```bash
# Open trace in Playwright Trace Viewer
npx playwright show-trace test-results/*/trace.zip
```

**Trace includes:**
- Network requests/responses
- Console logs
- DOM snapshots
- Screenshots
- Timing information
- Action logs

### HTML Report

**When:** Generated after every test run

**Configuration:** `reporter: 'html'`

**Location:** `playwright-report/index.html`

**View:**
```bash
npm run report
# Opens browser with interactive report
```

**Report includes:**
- Test results summary
- Failed test details
- Screenshots
- Videos
- Traces
- Execution timeline

---

## Retry Strategy

**Configuration:**
```typescript
{
  retries: process.env.CI ? 2 : 0, // Retry failed tests on CI
}
```

**Why retry on CI:**
- ✅ Handles transient failures (network, timing)
- ✅ Reduces false positives
- ✅ More stable CI pipeline

**Why no retry locally:**
- ✅ Forces fixing flaky tests
- ✅ Faster feedback
- ✅ Encourages test stability

**Retry behavior:**
1. Test fails
2. Playwright retries test (up to 2 times on CI)
3. If succeeds on retry → Test passes (marked as "flaky")
4. If fails all retries → Test fails

---

## Test Execution Flow

### E2E Test Execution Flow

```
1. Global Setup
   ↓
   Verify backend running (http://localhost:5000/api/health)
   ↓
   Verify frontend running (http://localhost:5173/)
   ↓
2. Run E2E Tests
   ↓
   For each test file:
     ↓
     For each test:
       ↓
       Create browser context (fresh state)
       ↓
       Run test.beforeEach (login, setup)
       ↓
       Run test (navigate, interact, assert)
       ↓
       Capture artifacts on failure
       ↓
       Close browser context
   ↓
3. Global Teardown
   ↓
   Clean up test data (remove "test-" prefixed jobs)
   ↓
4. Generate Report
   ↓
   HTML report saved to playwright-report/
```

### Integration Test Execution Flow

```
1. Run Integration Tests
   ↓
   For each test file:
     ↓
     Run before() hook (login once)
     ↓
     For each test:
       ↓
       Make API call
       ↓
       Assert response
       ↓
       No cleanup (API stateless)
   ↓
2. Complete
   ↓
   Output test results to console
```

---

## Performance Considerations

### E2E Test Performance

**Typical execution time:**
- Single test: ~3-10 seconds
- Full E2E suite: ~1-3 minutes (parallel)
- Full E2E suite: ~5-10 minutes (serial)

**Optimization strategies:**
1. **Parallel execution** - Run tests concurrently
2. **Shared authentication** - Login once in `beforeEach`
3. **Minimal waits** - Use smart waits (Playwright auto-waits)
4. **Skip unnecessary steps** - Test only what matters
5. **Efficient selectors** - Use fast locators (`data-testid`, `getByRole`)

### Integration Test Performance

**Typical execution time:**
- Single test: ~100-500ms
- Full integration suite: ~5-15 seconds

**Why faster:**
- No browser startup
- No DOM rendering
- Direct API calls
- No UI interaction

**Optimization strategies:**
1. **Shared login** - Login once in `before()` hook
2. **Minimal assertions** - Only verify critical data
3. **Batch operations** - Test multiple operations in one test (if logical)

---

## CI/CD Integration

### CI Configuration Strategy

**For CI environments (GitHub Actions, GitLab CI, etc.):**
```typescript
{
  forbidOnly: !!process.env.CI,        // Prevent accidental .only
  retries: process.env.CI ? 2 : 0,     // Retry on CI for stability
  workers: process.env.CI ? 1 : undefined, // Serial execution on CI
  reporter: process.env.CI ? 'github' : 'html', // CI-friendly reporter
}
```

**Why these settings:**
- **forbidOnly** - Prevents committing `.only` (which skips other tests)
- **retries: 2** - Handles transient failures
- **workers: 1** - Serial execution (more stable on CI)
- **reporter** - GitHub Actions reporter for better CI integration

### CI Workflow Example

```yaml
# .github/workflows/test.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Install dependencies
        run: npm ci
        working-directory: testing

      - name: Start backend
        run: |
          cd backend
          python api.py &
          sleep 5

      - name: Start frontend
        run: |
          cd frontend
          npm run dev &
          sleep 5

      - name: Run E2E tests
        run: npm run test:e2e
        working-directory: testing

      - name: Run integration tests
        run: npm run test:integration
        working-directory: testing

      - name: Upload test results
        if: failure()
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: testing/test-results/
```

---

## Test Data Management

### Test Data Strategy

**1. Fixtures for E2E tests:**
- Located in `e2e/fixtures/`
- JSON format
- Static test data (credentials, known test jobs)

**2. Helpers for integration tests:**
- Located in `integration/helpers/`
- JavaScript/TypeScript modules
- Dynamic test data generation

**3. Test data cleanup:**
- Global teardown removes test data
- Test jobs identified by "test-" prefix
- Real data preserved

**See:** [test-data-fixtures.md](./test-data-fixtures.md) for details

---

## Architecture Benefits

### ✅ Benefits of Two-Tier Architecture

**E2E Tests:**
- ✅ Test real user workflows
- ✅ Catch UI bugs
- ✅ Ensure frontend-backend integration
- ✅ Visual verification

**Integration Tests:**
- ✅ Fast feedback
- ✅ Easy to debug
- ✅ Test backend logic directly
- ✅ No browser overhead

**Together:**
- ✅ Comprehensive coverage
- ✅ Balance between speed and thoroughness
- ✅ Catch bugs at different layers
- ✅ Flexible testing strategy

---

## Architecture Trade-offs

### E2E Tests (Playwright)

**Pros:**
- ✅ Tests real user experience
- ✅ Catches UI bugs
- ✅ Full integration testing
- ✅ Browser compatibility testing

**Cons:**
- ❌ Slower execution
- ❌ More complex setup
- ❌ Can be flaky
- ❌ Harder to debug

### Integration Tests (Node Test Runner)

**Pros:**
- ✅ Fast execution
- ✅ Easy to debug
- ✅ Stable and reliable
- ✅ Simple setup

**Cons:**
- ❌ No UI verification
- ❌ Doesn't test frontend
- ❌ Misses frontend bugs
- ❌ No browser compatibility

---

## Best Practices Summary

### Architecture Best Practices

1. ✅ **Separate E2E and integration tests** - Different tools for different purposes
2. ✅ **Global setup/teardown** - Verify environment, clean up data
3. ✅ **Test isolation** - Tests must be independent
4. ✅ **Parallel execution locally** - Faster feedback
5. ✅ **Serial execution on CI** - More stable
6. ✅ **Retry on CI** - Handle transient failures
7. ✅ **Capture artifacts on failure** - Screenshots, videos, traces
8. ✅ **Clean test data** - Remove test pollution

---

## Related Documentation

- [playwright-patterns.md](./playwright-patterns.md) - Playwright best practices
- [test-workflows.md](./test-workflows.md) - Workflow test patterns
- [integration-testing.md](./integration-testing.md) - Integration test patterns
- [test-data-fixtures.md](./test-data-fixtures.md) - Test data management
- [common-tasks.md](./common-tasks.md) - Common testing tasks
- [troubleshooting.md](./troubleshooting.md) - Common issues

---

**This architecture provides a solid foundation for comprehensive, maintainable testing.**
