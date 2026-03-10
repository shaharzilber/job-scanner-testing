# Multi-Repo Push - Testing Configuration

**Purpose:** Testing-specific configuration for multi-repo push workflow
**Scope:** Testing project (Playwright E2E + Node integration tests)
**Trigger:** When pushing testing changes to GitHub

## Repository Configuration

**Target Repository:** https://github.com/shaharzilber/job-scanner-testing
**Project Path:** /testing/
**Branch Strategy:**
- Main branch: main
- Feature branches: testing/<feature-name>
- Bugfix branches: testing/fix-<bug-name>

## Pre-Push Checks

### 1. Node Environment
```bash
cd testing
node --version  # Should be Node 20+
npm --version
```

### 2. Dependencies
```bash
npm list  # Verify all dependencies installed
npx playwright --version  # Verify Playwright installed
```

### 3. Test Quality
```bash
# Check for test-only or skip markers
grep -r "test.only" testing/e2e/
grep -r "test.skip" testing/e2e/
grep -r "it.only" testing/integration/
grep -r "it.skip" testing/integration/

# Should return no results (no focused/skipped tests)
```

### 4. Security Checks

Ensure no sensitive data in tests:
```bash
# Check for hardcoded credentials (beyond test fixtures)
grep -r "password\s*:\s*['\"]" testing/ --exclude-dir=fixtures
grep -r "api_key\s*:\s*['\"]" testing/
grep -r "token\s*:\s*['\"]" testing/ --exclude=auth.json

# Check .env is in .gitignore
cat .gitignore | grep ".env"
```

**Files to NEVER commit:**
- .env (environment variables with real credentials)
- node_modules/ (dependencies)
- test-results/ (test artifacts)
- playwright-report/ (test reports)
- downloads/ (test downloads)
- *.log (log files)

**Files OK to commit:**
- e2e/fixtures/auth.json (test user credentials only)
- .env.example (environment template)
- test-data.ts (test fixtures)

### 5. Run Tests
```bash
cd testing

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Or run all tests
npm run test:all
```

**Expected results:**
- All tests pass
- No timeout errors
- No flaky test failures

**If tests fail:**
- STOP - Do not push
- Show failure details
- Fix issues before pushing

### 6. Test Report Verification
```bash
# Generate test report
npm run report

# Check for:
# - All tests passed
# - No skipped tests (unless intentional)
# - No flaky tests
# - Reasonable test duration
```

## Testing-Specific Code Review

### 1. E2E Tests (Playwright)
**Check:**
- Proper locator strategies (role-based preferred)
- Auto-waiting used (no manual waits unless necessary)
- Assertions are clear and specific
- Test isolation (each test independent)
- Login in beforeEach (not in each test)

### 2. Integration Tests (Node Test Runner)
**Check:**
- API client used (no raw axios calls)
- Proper authentication (login once in before)
- Assertions use node:assert
- Test data from test-data.ts (not hardcoded)
- Error scenarios tested

### 3. Test Helpers
**Check:**
- Reusable functions (DRY principle)
- Clear function names
- Type definitions (TypeScript)
- Error handling present

### 4. Test Data/Fixtures
**Check:**
- Test data is realistic
- Fixtures are version controlled
- No real user data
- Test cleanup in global teardown

## Post-Push Actions

After successful push:

1. **Update Testing Memory Bank**
```bash
# Update if significant changes:
testing/.claude/memory-bank/test-workflows.md
testing/.claude/memory-bank/integration-testing.md
testing/.claude/memory-bank/playwright-patterns.md
testing/.claude/memory-bank/README.md
```

2. **Tag Release (if applicable)**
```bash
cd testing
git tag -a v<version> -m "Release v<version>: <description>"
git push origin v<version>
```

## Remote Configuration

**Verify remote URL:**
```bash
cd testing
git remote -v

# Expected:
# origin  https://github.com/shaharzilber/job-scanner-testing (fetch)
# origin  https://github.com/shaharzilber/job-scanner-testing (push)
```

**If remote incorrect:**
```bash
git remote set-url origin https://github.com/shaharzilber/job-scanner-testing
```

## Dependencies Changes

**If package.json changed:**
1. Document new dependencies in commit message
2. Verify licenses compatible
3. Check for security vulnerabilities:
```bash
npm audit
npm audit fix  # If safe fixes available
```

4. Update README if setup steps changed

## Example Testing Push

**Scenario:** Added new job filter E2E test

```bash
# 1. Check status
cd testing
git status
# new file: e2e/job-filter-workflow.spec.ts
# new file: integration/job-filter-api.test.ts

# 2. Review changes
git diff origin/main..HEAD

# 3. Run tests
npm run test:all
# All tests pass

# 4. Check for test.only/skip
grep -r "test.only\|test.skip" e2e/
# No results (clean)

# 5. Push
git push origin testing/add-job-filter-test

# 6. Update memory bank
# Update testing/.claude/memory-bank/test-workflows.md
```

## Troubleshooting

### Tests Fail in CI/CD
```
Tests failed in CI/CD but pass locally

Check:
1. Environment differences (.env)
2. Server availability (backend/frontend running?)
3. Browser versions (update Playwright)
4. Test timeouts (increase if needed)
5. Flaky tests (add retries)
```

### Test Report Shows Flaky Tests
```
Some tests are flaky (pass/fail inconsistently)

Options:
1. Add retry configuration to playwright.config.ts
2. Add explicit waits for dynamic content
3. Improve locator strategies
4. Check for race conditions
```

### Missing Test Coverage
```
No tests for new workflow

Options:
1. Add E2E test for workflow
2. Add integration test for API
3. Push anyway (requires confirmation + TODO issue)
4. Abort push
```

**This workflow ensures testing code quality before pushing to GitHub.**
