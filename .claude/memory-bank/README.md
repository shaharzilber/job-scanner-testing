# Testing Project Memory Bank

**Quick Overview:** Comprehensive E2E and integration testing for Job Scanner using Playwright and Node test runner.

---

## Purpose

This memory bank provides centralized knowledge for the Job Scanner testing project, covering:
- Test architecture and organization
- Playwright configuration and best practices
- Test workflow patterns (apply, archive, favorite, status transitions)
- Integration testing with Node test runner
- Test data management and fixtures
- Common testing tasks and troubleshooting

---

## Tech Stack

- **Playwright** 1.40.0+ - Browser automation and E2E testing
- **TypeScript** 5.3+ - Type-safe test code
- **Node Test Runner** - Integration tests (`node:test`)
- **Axios** - HTTP client for API testing
- **CSV Parse** - CSV file handling in tests
- **Dotenv** - Environment configuration

---

## Project Structure

```
testing/
├── e2e/                              # Playwright E2E tests
│   ├── apply-workflow.spec.ts        # Apply to job workflow tests
│   ├── archive-workflow.spec.ts      # Archive job workflow tests
│   ├── favorite-workflow.spec.ts     # Favorite job workflow tests
│   ├── status-transitions.spec.ts    # Status change tests
│   └── fixtures/
│       └── auth.json                 # Test user credentials
│
├── integration/                      # Node test runner integration tests
│   ├── job-status-api.test.ts        # API endpoint tests
│   ├── status-transitions.test.ts    # Status logic tests
│   ├── file-persistence.test.ts      # File I/O tests
│   └── helpers/
│       ├── api-client.js             # Axios API wrapper
│       └── test-data.js              # Test fixtures
│
├── global-setup.ts                   # Pre-test verification (servers running)
├── global-teardown.ts                # Post-test cleanup (remove test data)
├── playwright.config.ts              # Playwright configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies and test scripts
├── .env / .env.example              # Test environment variables
│
├── README.md                         # Setup and usage guide
├── QUICKSTART.md                     # Quick start guide
├── IMPLEMENTATION_SUMMARY.md         # Implementation details
│
└── .claude/memory-bank/              # This memory bank
    ├── README.md                     # This file (index)
    ├── architecture.md               # Testing architecture
    ├── playwright-patterns.md        # Playwright best practices
    ├── test-workflows.md             # Workflow test patterns
    ├── integration-testing.md        # Integration test patterns
    ├── test-data-fixtures.md         # Test data management
    ├── common-tasks.md               # Quick reference
    └── troubleshooting.md            # Common issues
```

---

## Quick Start Commands

### E2E Tests (Playwright)
```bash
cd /c/Users/I514635/job-scanner-workspace/testing

# Run all E2E tests
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Run E2E tests in debug mode
npm run test:e2e:debug

# Run E2E tests in headed mode (see browser)
npm run test:headed

# Show HTML test report
npm run report
```

### Integration Tests (Node Test Runner)
```bash
cd /c/Users/I514635/job-scanner-workspace/testing

# Run all integration tests
npm run test:integration

# Run all tests (integration + E2E)
npm run test:all
```

### Prerequisites
**Before running tests, ensure servers are running:**
```bash
# Terminal 1: Backend server
cd backend && python api.py

# Terminal 2: Frontend server
cd frontend && npm run dev
```

**Servers must be running on:**
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

---

## Memory Bank Files

### 1. [architecture.md](./architecture.md)
**Testing Architecture and Organization**

Covers:
- Project structure and directory organization
- E2E vs Integration test categories
- Global setup/teardown architecture
- Test isolation strategy
- Environment configuration
- Browser automation strategy

**When to read:** Understanding overall testing structure, adding new test categories, setting up test environment.

---

### 2. [playwright-patterns.md](./playwright-patterns.md)
**Playwright Configuration and Best Practices**

Covers:
- Playwright configuration breakdown
- Locator strategies (role-based, text, CSS, data-testid)
- Assertions and expectations
- Browser context management
- Screenshots and videos
- Parallel execution
- Debugging techniques
- Timeouts and retries

**When to read:** Writing E2E tests, debugging Playwright issues, optimizing test performance.

---

### 3. [test-workflows.md](./test-workflows.md)
**Workflow Test Patterns**

Covers:
- Apply workflow test pattern
- Archive workflow test pattern
- Favorite workflow test pattern
- Status transitions pattern
- User authentication in tests
- Multi-step workflow testing
- Modal interactions
- Toast verification

**When to read:** Writing workflow tests, understanding E2E test structure, implementing new workflows.

---

### 4. [integration-testing.md](./integration-testing.md)
**Integration Test Patterns with Node Test Runner**

Covers:
- API integration testing patterns
- Node test runner syntax (`node:test`)
- API client wrapper pattern
- HTTP request testing
- Response validation
- Test fixtures for integration tests
- Database interaction patterns
- Service verification

**When to read:** Writing integration tests, testing API endpoints, verifying backend behavior.

---

### 5. [test-data-fixtures.md](./test-data-fixtures.md)
**Test Data and Fixtures Management**

Covers:
- Test user credentials (auth.json)
- Job data fixtures (test-data.js)
- Test job keys and identifiers
- Application details fixtures
- Archive details fixtures
- Environment variables (.env)
- Test data cleanup strategy
- Data isolation between tests

**When to read:** Creating test data, managing fixtures, understanding test setup/teardown.

---

### 6. [common-tasks.md](./common-tasks.md)
**Quick Reference for Common Tasks**

Covers:
- Adding a new E2E test
- Adding an integration test
- Running tests (all execution modes)
- Debugging failing tests
- Updating global setup/teardown
- Managing test environments
- Generating and viewing reports
- CI/CD integration patterns

**When to read:** Daily testing tasks, quick reference for commands, adding new tests.

---

### 7. [troubleshooting.md](./troubleshooting.md)
**Common Issues and Solutions**

Covers:
- Test failures and debugging
- Timeout issues
- Flaky tests and how to fix them
- Server connection errors
- Environment setup problems
- Browser automation issues
- CI/CD test failures
- Performance and parallel execution issues

**When to read:** Tests failing, debugging issues, CI/CD problems.

---

## Key Testing Concepts

### E2E Tests (Playwright)
**Purpose:** Test user workflows through the browser

**Location:** `/testing/e2e/*.spec.ts`

**Pattern:**
```typescript
test.describe('Workflow Name', () => {
  test.beforeEach(async ({ page }) => {
    // Login and setup
  });

  test('should complete workflow successfully', async ({ page }) => {
    // Navigate, interact, assert
  });
});
```

**Run:** `npm run test:e2e`

### Integration Tests (Node Test Runner)
**Purpose:** Test API endpoints and backend integration

**Location:** `/testing/integration/*.test.ts`

**Pattern:**
```typescript
describe('API Integration Tests', () => {
  before(async () => {
    // Setup (login, prepare data)
  });

  it('should handle request correctly', async () => {
    // Make API call, assert response
  });
});
```

**Run:** `npm run test:integration`

---

## Test Execution Modes

| Command | Description | Use Case |
|---------|-------------|----------|
| `npm run test:e2e` | Run all E2E tests (headless) | CI/CD, quick verification |
| `npm run test:e2e:ui` | Run with Playwright UI mode | Writing tests, debugging |
| `npm run test:e2e:debug` | Run in debug mode | Investigating failures |
| `npm run test:headed` | Run with visible browser | Watching tests execute |
| `npm run test:integration` | Run integration tests | API testing |
| `npm run test:all` | Run all tests | Full test suite |
| `npm run report` | Show HTML report | Reviewing results |

---

## Tested Workflows

### 1. Apply Workflow
**File:** `e2e/apply-workflow.spec.ts`

**Tests:**
- Mark job as applied with full details
- Update application details
- Return applied job to opportunities

**Key Actions:** Fill application form, select stage, add recruiter info

---

### 2. Archive Workflow
**File:** `e2e/archive-workflow.spec.ts`

**Tests:**
- Archive job with reason
- Update archive reason
- Return archived job to opportunities

**Key Actions:** Select archive reason, add notes

---

### 3. Favorite Workflow
**File:** `e2e/favorite-workflow.spec.ts`

**Tests:**
- Mark job as favorite
- Add notes to favorite
- Remove favorite status

**Key Actions:** Click favorite button, add notes

---

### 4. Status Transitions
**File:** `e2e/status-transitions.spec.ts`

**Tests:**
- Transition between different statuses
- Status tab counts update correctly
- Button states change appropriately

**Key Actions:** Status changes, count verification

---

## Global Setup & Teardown

### Global Setup
**File:** `global-setup.ts`

**Purpose:** Verify servers are running before tests start

**Checks:**
- Backend server health check (`http://localhost:5000/api/health`)
- Frontend server reachability (`http://localhost:5173/`)
- Throws error if servers not running

**Output:**
```
🔍 Verifying servers are running...
✅ Backend server is running (http://localhost:5000)
✅ Frontend server is running (http://localhost:5173)
✅ All servers ready for testing
```

### Global Teardown
**File:** `global-teardown.ts`

**Purpose:** Clean up test data after tests complete

**Actions:**
- Read `job_tracking.json`
- Remove test jobs (those with "test-" prefix in key)
- Write cleaned data back to file

**Output:**
```
🧹 Cleaning up test data...
✅ Test data cleaned from job_tracking.json
✅ Teardown complete
```

---

## Environment Configuration

### Required Environment Variables
**File:** `.env` (copy from `.env.example`)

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

---

## Test Coverage

### Current Test Coverage

**E2E Tests (Playwright):**
- ✅ Apply workflow (3 tests)
- ✅ Archive workflow (2+ tests)
- ✅ Favorite workflow (3+ tests)
- ✅ Status transitions (5+ tests)

**Integration Tests (Node Test Runner):**
- ✅ Job status API (5+ tests)
- ✅ Status transitions logic (5+ tests)
- ✅ File persistence (3+ tests)

**Total:** ~25+ tests covering critical user workflows

---

## Browser Support

**Configured Browsers:**
- ✅ Chromium (Desktop Chrome)
- ✅ Firefox (Desktop Firefox)
- ✅ WebKit (Desktop Safari)

**Configuration:**
```typescript
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
]
```

**Run specific browser:**
```bash
npm run test:e2e -- --project=chromium
npm run test:e2e -- --project=firefox
npm run test:e2e -- --project=webkit
```

---

## Test Artifacts

### Screenshots
**When:** Taken automatically on test failure

**Location:** `test-results/` directory

**Configuration:** `screenshot: 'only-on-failure'`

### Videos
**When:** Retained only on test failure

**Location:** `test-results/` directory

**Configuration:** `video: 'retain-on-failure'`

### Traces
**When:** Captured on first retry

**Location:** `test-results/` directory

**Configuration:** `trace: 'on-first-retry'`

**View trace:**
```bash
npx playwright show-trace test-results/path-to-trace.zip
```

### HTML Report
**Generate:** Automatically after test run

**View:**
```bash
npm run report
```

**Opens:** Browser with interactive test results

---

## Best Practices

### ✅ DO:
- Use `data-testid` attributes for critical elements
- Use role-based locators (`getByRole`) when possible
- Add meaningful test descriptions
- Use `beforeEach` for common setup
- Clean up test data in `global-teardown.ts`
- Use `waitForTimeout` sparingly (prefer `waitFor` assertions)
- Test happy path AND error cases
- Keep tests independent (no shared state)

### ❌ DON'T:
- Hard-code test data in tests (use fixtures)
- Share state between tests
- Use brittle selectors (like `.class:nth-child(1)` without context)
- Skip verification steps
- Ignore flaky tests
- Leave test data in database
- Use long timeouts to fix flaky tests

---

## Related Documentation

### Internal Documentation:
- `/testing/README.md` - Setup and usage guide
- `/testing/QUICKSTART.md` - Quick start guide
- `/testing/IMPLEMENTATION_SUMMARY.md` - Implementation details

### External Documentation:
- [Playwright Documentation](https://playwright.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Node Test Runner](https://nodejs.org/api/test.html)
- [TypeScript Documentation](https://www.typescriptlang.org/)

---

## Integration with Other Projects

### Backend Integration
- Tests make API calls to `http://localhost:5000/api`
- Reads/writes `backend/output/job_tracking.json`
- Uses backend authentication endpoints

### Frontend Integration
- Tests navigate to `http://localhost:5173`
- Tests interact with frontend components
- Verifies frontend state changes

### Memory Bank References:
- Backend memory bank: `/backend/.claude/memory-bank/`
- Frontend memory bank: `/frontend/.claude/memory-bank/`
- Workspace rules: `/.claude/rules/`

---

## Maintenance Notes

### When to Update Memory Bank:
- ✅ New test workflows added
- ✅ New test patterns emerge
- ✅ Playwright configuration changes
- ✅ Test structure changes
- ✅ New best practices discovered
- ✅ Common issues identified

### What to Document:
- Workflow test patterns
- Locator strategies
- API testing patterns
- Test data fixtures
- Common failures and fixes
- Performance optimizations

---

## Getting Help

### Test Failures:
1. Check [troubleshooting.md](./troubleshooting.md)
2. Run test in UI mode: `npm run test:e2e:ui`
3. Run test in debug mode: `npm run test:e2e:debug`
4. Check test artifacts (screenshots, videos, traces)

### New Tests:
1. Read [common-tasks.md](./common-tasks.md)
2. Review existing test patterns in [test-workflows.md](./test-workflows.md)
3. Check [playwright-patterns.md](./playwright-patterns.md) for best practices

### Architecture Questions:
1. Read [architecture.md](./architecture.md)
2. Check [integration-testing.md](./integration-testing.md)
3. Review [test-data-fixtures.md](./test-data-fixtures.md)

---

## Quick Reference Card

```
┌─────────────────────────────────────────────────────────────┐
│ TESTING PROJECT QUICK REFERENCE                             │
├─────────────────────────────────────────────────────────────┤
│ Run E2E tests          → npm run test:e2e                   │
│ Run with UI            → npm run test:e2e:ui                │
│ Run integration tests  → npm run test:integration           │
│ Run all tests          → npm run test:all                   │
│ Debug tests            → npm run test:e2e:debug             │
│ View report            → npm run report                     │
├─────────────────────────────────────────────────────────────┤
│ E2E test location      → /testing/e2e/*.spec.ts             │
│ Integration test loc   → /testing/integration/*.test.ts     │
│ Test fixtures          → /testing/e2e/fixtures/             │
│ Global setup           → /testing/global-setup.ts           │
│ Global teardown        → /testing/global-teardown.ts        │
│ Playwright config      → /testing/playwright.config.ts      │
├─────────────────────────────────────────────────────────────┤
│ Backend server         → http://localhost:5000              │
│ Frontend server        → http://localhost:5173              │
│ Test user              → test123456789 / test123456789      │
└─────────────────────────────────────────────────────────────┘

BEFORE RUNNING TESTS:
1. Start backend: cd backend && python api.py
2. Start frontend: cd frontend && npm run dev
3. Verify servers: npm run test:e2e (global-setup checks)

COMMON WORKFLOWS:
- Apply:    Mark job as applied with details
- Archive:  Archive job with reason
- Favorite: Mark job as favorite with notes
- Status:   Transition between statuses
```

---

**This memory bank is comprehensive, accurate, and ready for use.**
