# Post-Push Workflow Rule - Testing Project

**Trigger:** After user pushes testing changes to GitHub
**Scope:** Testing project (Playwright E2E + Node integration tests)

## Core Rule

After every `git push` of testing changes to GitHub, follow this workflow:

```
User pushes testing changes
    ↓
1. REVIEW testing changes
    ↓
2. TEST testing suite (E2E + integration)
    ↓
    ├─ Tests PASS ✅
    │       ↓
    │   3a. PUSH confirmed
    │       ↓
    │   4a. UPDATE testing memory-bank
    │
    └─ Tests FAIL ❌
            ↓
        3b. DON'T push
            ↓
        4b. DON'T update memory-bank
            ↓
        5b. INVESTIGATE issue
            ↓
        6b. FIX problem
            ↓
        7b. TEST again
```

## Testing-Specific Test Execution

### Step 2: Test Testing Changes

```bash
cd testing

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Run all tests
npm run test:all

# With UI mode (for debugging)
npm run test:e2e:ui

# Generate report
npm run report
```

### Common Testing Test Scenarios

**E2E Test Changes:**
```bash
npm run test:e2e -- <workflow>.spec.ts
npm run test:e2e -- apply-workflow.spec.ts
```

**Integration Test Changes:**
```bash
npm run test:integration
node --import tsx --test integration/*.test.ts
```

**Test Helper Changes:**
```bash
# Run tests that use the helper
npm run test:integration
```

**Test Fixture Changes:**
```bash
# Run all tests (fixtures affect all)
npm run test:all
```

**Configuration Changes:**
```bash
# Run E2E tests with new config
npm run test:e2e
```

## Testing Memory-Bank Update Locations

**After tests pass, update relevant memory-bank files:**

### E2E Test Changes
**File:** `testing/.claude/memory-bank/test-workflows.md`
- New workflow tests
- Workflow pattern updates
- New user interactions
- Locator strategy changes

### Integration Test Changes
**File:** `testing/.claude/memory-bank/integration-testing.md`
- New API tests
- API client updates
- Node test runner patterns
- Assertion patterns

### Test Helper Changes
**File:** `testing/.claude/memory-bank/integration-testing.md` or `test-workflows.md`
- New helper functions
- Helper patterns
- Reusable utilities

### Test Fixture Changes
**File:** `testing/.claude/memory-bank/test-data-fixtures.md`
- New test data
- Fixture patterns
- Test user updates
- Environment configuration

### Playwright Configuration Changes
**File:** `testing/.claude/memory-bank/playwright-patterns.md`
- Config updates
- Browser settings
- Timeout changes
- Retry configuration

### Global Setup/Teardown Changes
**File:** `testing/.claude/memory-bank/architecture.md`
- Setup logic changes
- Teardown updates
- Server verification
- Data cleanup

## Testing Investigation Guide

### Small Testing Changes (1-3 files)
1. Read changed test files
2. Check test data/fixtures
3. Run specific test files
4. Check test report

### Medium Testing Changes (4-10 files)
1. Check memory-bank architecture
2. Review test workflows
3. Check test helpers
4. Run test suite by category
5. Check for flaky tests

### Large Testing Changes (10+ files)
1. Review entire testing memory-bank
2. Check test dependencies
3. Run full test suite
4. Check test coverage
5. Verify all browsers
6. Check test report for patterns

## Testing-Specific Memory-Bank Format

```markdown
## [Test/Workflow/Helper Name]

**What changed:** [Testing-specific description]

**Why:** [Reason - new feature test, bug fix, refactor]

**Key files:**
- `testing/e2e/apply-workflow.spec.ts:23` - [Change description]
- `testing/integration/job-status-api.test.ts:45` - [Change description]
- `testing/integration/helpers/api-client.ts:78` - [Change description]

**Test workflow example:**
```typescript
test('should filter jobs by location', async ({ page }) => {
  await page.getByRole('textbox', { name: 'Location' }).fill('San Francisco');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('.job-card').first()).toBeVisible();
});
```

**Running tests:**
```bash
npm run test:e2e -- job-filter-workflow.spec.ts
```

**Related:**
- Link to related test workflows
- Dependencies (Playwright, test fixtures)
```

## Testing Test Commands Quick Reference

```bash
# E2E tests
npm run test:e2e                          # All E2E tests
npm run test:e2e -- <file>.spec.ts       # Specific test file
npm run test:e2e:ui                       # UI mode
npm run test:e2e:debug                    # Debug mode
npm run test:headed                       # Headed browser

# Integration tests
npm run test:integration                  # All integration tests
node --import tsx --test integration/    # Run with Node

# All tests
npm run test:all                          # Both E2E + integration

# Reports
npm run report                            # Show HTML report

# Playwright
npx playwright codegen http://localhost:5173  # Generate tests
npx playwright show-report                     # Show last report
```

## Test Report Verification

**Always check test report after push:**

```bash
# Generate and view report
npm run report

# Check for:
# - All tests passed
# - No flaky tests
# - No timeouts
# - Reasonable test duration
# - All browsers passed (Chromium, Firefox, WebKit)
```

## Testing Checklist

After pushing testing changes, verify:

- [ ] Tests run successfully
  - [ ] E2E tests passed
  - [ ] Integration tests passed
- [ ] Test report generated
- [ ] No flaky tests
- [ ] No test.only or test.skip markers
- [ ] Testing memory-bank updated
- [ ] Test workflows documented (if added/changed)
- [ ] Test fixtures updated (if added/changed)
- [ ] Global setup/teardown works
- [ ] Test data cleanup works
- [ ] All browsers passed (Chromium, Firefox, WebKit)

---

**This workflow applies to all testing project changes.**
