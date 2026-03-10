# Memory Bank Check Rule - Testing Project

**Purpose:** Ensure context from memory bank is consulted before working on testing tasks
**Scope:** Testing project (Playwright E2E + Node integration tests)
**Trigger:** When starting any testing-related task or answering testing questions

---

## Core Rule

**Before working on ANY testing task, CHECK the memory bank first.**

```
User requests testing task
    ↓
1. IDENTIFY task category
    ↓
2. READ relevant memory bank files
    ↓
3. UNDERSTAND existing patterns/context
    ↓
4. APPLY memory bank knowledge to task
    ↓
5. PROCEED with implementation
```

---

## Why Memory Bank First?

### Benefits ✅

**Consistency:**
- Use existing test patterns
- Follow established conventions
- Maintain test suite coherence

**Efficiency:**
- Avoid re-discovering test architecture
- Use existing test helpers
- Don't duplicate test fixtures

**Quality:**
- Follow Playwright best practices
- Use established locator strategies
- Maintain test isolation

**Context:**
- Understand test workflows
- Know existing test data
- Follow cleanup strategies

---

## Memory Bank Structure

**Testing memory bank location:**
```
testing/.claude/memory-bank/
├── README.md                      ← Start here (index)
├── architecture.md                ← Test architecture, two-tier testing
├── playwright-patterns.md         ← Playwright config, locators, assertions
├── test-workflows.md              ← Workflow patterns (apply, archive, favorite)
├── integration-testing.md         ← Node test runner, API client patterns
├── test-data-fixtures.md          ← Test data, fixtures, cleanup
├── common-tasks.md                ← How-to guides for common operations
└── troubleshooting.md             ← Common issues and solutions
```

---

## Step 1: Identify Task Category

**Map user request to memory bank file(s):**

| User Request | Memory Bank File(s) |
|-------------|---------------------|
| "Add new E2E test" | `test-workflows.md`, `playwright-patterns.md`, `test-data-fixtures.md` |
| "Fix failing test" | `troubleshooting.md`, `playwright-patterns.md` |
| "Add integration test" | `integration-testing.md`, `test-data-fixtures.md` |
| "Update test data" | `test-data-fixtures.md` |
| "Improve test performance" | `playwright-patterns.md`, `architecture.md` |
| "Add test helper" | `integration-testing.md`, `test-workflows.md` |
| "Update global setup" | `architecture.md`, `test-data-fixtures.md` |
| "Add test fixture" | `test-data-fixtures.md` |
| "Debug test" | `troubleshooting.md`, [relevant feature file] |
| "Optimize test execution" | `playwright-patterns.md`, `architecture.md` |

**If unsure which file:**
1. Start with `README.md` (index)
2. Read 2-3 most relevant files
3. Cross-reference as needed

---

## Step 2: Read Relevant Memory Bank Files

### Always Read These First:

**For ANY testing task:**
```bash
Read testing/.claude/memory-bank/README.md
# Gets overview and points to relevant files
```

**Then read specific files based on task:**

#### E2E Test Tasks
```bash
Read testing/.claude/memory-bank/test-workflows.md
Read testing/.claude/memory-bank/playwright-patterns.md
Read testing/.claude/memory-bank/test-data-fixtures.md
```

**Check for:**
- Existing workflow patterns
- Locator strategies (role-based, data-testid)
- Assertion patterns
- Test data usage
- Login/authentication patterns

#### Integration Test Tasks
```bash
Read testing/.claude/memory-bank/integration-testing.md
Read testing/.claude/memory-bank/test-data-fixtures.md
```

**Check for:**
- API client usage
- Node test runner syntax
- Test fixtures (testJobs, applicationDetails)
- Authentication patterns
- Assertion patterns (assert.strictEqual)

#### Test Data/Fixtures Tasks
```bash
Read testing/.claude/memory-bank/test-data-fixtures.md
Read testing/.claude/memory-bank/architecture.md
```

**Check for:**
- Existing test fixtures
- Test user credentials (auth.json)
- Test data cleanup (global teardown)
- Environment configuration

#### Test Configuration Tasks
```bash
Read testing/.claude/memory-bank/architecture.md
Read testing/.claude/memory-bank/playwright-patterns.md
```

**Check for:**
- Playwright configuration
- Global setup/teardown
- Browser settings
- Timeout configuration

#### Debugging Tasks
```bash
Read testing/.claude/memory-bank/troubleshooting.md
Read testing/.claude/memory-bank/playwright-patterns.md
```

**Check for:**
- Common test failures
- Debugging techniques
- Flaky test solutions
- Timeout issues

---

## Step 3: Understand Existing Patterns

**After reading memory bank files, verify understanding:**

### Pattern Checklist ✅

**E2E Test Structure:**
- [ ] test.describe() for test grouping
- [ ] test.beforeEach() for login/setup
- [ ] test() for individual tests
- [ ] Proper async/await usage

**Locator Strategies:**
- [ ] Role-based locators (preferred)
- [ ] data-testid for dynamic content
- [ ] Text-based for static content
- [ ] Avoid CSS selectors when possible

**Assertions:**
- [ ] expect() with Playwright matchers
- [ ] Auto-waiting assertions
- [ ] Clear, specific expectations

**Integration Test Structure:**
- [ ] describe() for test grouping
- [ ] before()/beforeEach() for setup
- [ ] it() for individual tests
- [ ] assert from node:assert

**Test Data:**
- [ ] Use test-data.ts fixtures
- [ ] Use auth.json for credentials
- [ ] Clean up with global teardown
- [ ] Test data has "test-" prefix

**API Client:**
- [ ] Use JobScannerAPIClient class
- [ ] Login once in before()
- [ ] Reuse authentication token
- [ ] Proper error handling

---

## Step 4: Apply Memory Bank Knowledge

**Use memory bank patterns in implementation:**

### Example 1: Adding New E2E Test

**Memory bank says:**
```typescript
// From test-workflows.md
// Pattern: E2E test with beforeEach login

import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Workflow Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Login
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

**Implementation follows pattern:**
```typescript
// New E2E test follows established pattern
import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Job Filter Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Login (follows pattern)
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should filter jobs by location', async ({ page }) => {
    // Use role-based locator (follows pattern)
    await page.getByRole('textbox', { name: 'Location' }).fill('San Francisco');
    await page.getByRole('button', { name: 'Apply Filter' }).click();

    // Auto-waiting assertion (follows pattern)
    await expect(page.locator('.job-card').first()).toBeVisible();
  });
});
```

✅ **Follows established pattern:**
- test.describe() for grouping
- beforeEach() for login
- Role-based locators
- Auto-waiting assertions
- Auth fixture usage

### Example 2: Adding Integration Test

**Memory bank says:**
```typescript
// From integration-testing.md
// Pattern: Node test runner with API client

import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import { apiClient } from './helpers/api-client.js';
import { testJobs } from './helpers/test-data.js';

describe('API Tests', () => {
  before(async () => {
    // Login once before all tests
    await apiClient.login(
      process.env.TEST_USERNAME || 'test123456789',
      process.env.TEST_PASSWORD || 'test123456789'
    );
  });

  it('should test endpoint', async () => {
    const response = await apiClient.updateJobStatus(
      testJobs.google.jobKey,
      'favorite'
    );
    assert.strictEqual(response.success, true);
  });
});
```

**Implementation follows pattern:**
```typescript
// New integration test follows established pattern
import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import { apiClient } from './helpers/api-client.js';
import { testJobs } from './helpers/test-data.js';

describe('Job Filter API Tests', () => {
  before(async () => {
    // Login once (follows pattern)
    await apiClient.login(
      process.env.TEST_USERNAME || 'test123456789',
      process.env.TEST_PASSWORD || 'test123456789'
    );
  });

  it('should filter jobs by location', async () => {
    // Use API client (follows pattern)
    const response = await apiClient.post('/jobs/filter', {
      location: 'San Francisco'
    });

    // Use strict assertions (follows pattern)
    assert.strictEqual(response.success, true);
    assert.ok(Array.isArray(response.data));
  });
});
```

✅ **Follows established pattern:**
- describe() for grouping
- before() for login
- API client usage
- Test fixture usage
- assert.strictEqual for assertions

---

## Step 5: Proceed with Implementation

**After understanding patterns, implement task:**

### Implementation Checklist ✅

**Before coding:**
- [ ] Read relevant memory bank files
- [ ] Understand existing patterns
- [ ] Check for similar tests
- [ ] Note any gotchas or warnings

**While coding:**
- [ ] Follow patterns from memory bank
- [ ] Use established test helpers
- [ ] Use role-based locators (E2E)
- [ ] Use API client (integration)
- [ ] Add proper assertions
- [ ] Use test fixtures

**After coding:**
- [ ] Run tests (npm run test:e2e or test:integration)
- [ ] Verify all tests pass
- [ ] Check test report
- [ ] Update memory bank if new pattern created

---

## When to Update Memory Bank

**After implementing task, consider updating memory bank if:**

### Update Memory Bank When: ✅

**New Pattern Created:**
- Created new test workflow pattern
- Discovered better locator strategy
- Solved novel test problem

**Pattern Changed:**
- Modified existing test pattern significantly
- Deprecated old test approach
- Introduced breaking change

**New Helper/Fixture Added:**
- New test helper function
- New test fixture
- New API client method

**Important Lesson Learned:**
- Discovered Playwright gotcha
- Found solution to flaky test
- Identified best practice

### Don't Update For: ❌

**Minor changes:**
- Small test tweaks
- Test data updates
- Copy changes

**One-off solutions:**
- Temporary workarounds
- Highly specific edge cases
- Experimental features

---

## Integration with Other Rules

This rule works with:
- **plan-mode-workflow.md** - Check memory bank during planning
- **multi-repo-push.md** - Verify tests before pushing
- **post-push-workflow.md** - Update memory bank after push

---

## Quick Reference

### Before Starting Testing Task:

1. **Identify category** (E2E, integration, fixtures, etc.)
2. **Read README.md** (`testing/.claude/memory-bank/README.md`)
3. **Read relevant files** (2-3 specific memory bank files)
4. **Understand patterns** (existing implementations)
5. **Apply patterns** (use in new tests)
6. **Implement** (follow established conventions)
7. **Run tests** (verify they pass)
8. **Update memory bank** (if new pattern created)

### Memory Bank Quick Map:

```
E2E tests           → test-workflows.md, playwright-patterns.md
Integration tests   → integration-testing.md
Test data/fixtures  → test-data-fixtures.md
Configuration       → architecture.md
Debugging           → troubleshooting.md
Common operations   → common-tasks.md
```

### Common Commands:

```bash
# Read memory bank index
Read testing/.claude/memory-bank/README.md

# Read specific file
Read testing/.claude/memory-bank/test-workflows.md

# Find memory bank files
Glob("testing/.claude/memory-bank/*.md")

# Update memory bank
Edit testing/.claude/memory-bank/[file].md
```

---

## Enforcement

**This rule is MANDATORY for all testing tasks.**

### Checklist Before Starting Any Testing Task:

- [ ] Identified task category
- [ ] Read README.md from memory bank
- [ ] Read 1-3 relevant memory bank files
- [ ] Understood existing patterns
- [ ] Ready to apply patterns in implementation

**If you skip memory bank check:**
- ⚠️ Risk implementing inconsistent test patterns
- ⚠️ Risk duplicating test helpers
- ⚠️ Risk breaking test isolation
- ⚠️ Risk missing important context

---

**Always consult memory bank before working on testing tasks.**
