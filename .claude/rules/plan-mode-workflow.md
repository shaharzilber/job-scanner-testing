# Plan Mode Workflow Rule - Testing Project

**Trigger:** When user asks to plan testing changes
**Scope:** Testing project (Playwright E2E + Node integration tests)

## Core Rule

When user requests plan mode for testing work:

```
User requests testing plan
    ↓
1. ASK about new branch
    ↓
    ├─ YES → Create branch
    └─ NO → Current branch
    ↓
2. ENTER plan mode
   Auto-permissions for testing/**
```

## Branch Naming for Testing Plans

**Format:** `<action>-<test-feature>-testing`

**Examples:**
- `add-job-filter-test-testing`
- `fix-auth-flow-test-testing`
- `refactor-test-helpers-testing`
- `implement-search-test-testing`
- `update-status-transition-test-testing`

## Auto-Permissions for Testing

**When in plan mode for testing, auto-allow:**

✅ **Read:**
- `testing/e2e/**/*.spec.ts` - E2E test specs
- `testing/integration/**/*.test.ts` - Integration tests
- `testing/integration/helpers/**/*.ts` - Test helpers
- `testing/e2e/fixtures/**/*.json` - Test fixtures
- `testing/**/*.json` - Config files
- `testing/**/*.md` - Documentation
- `testing/.env.example` - Environment template
- `testing/playwright.config.ts` - Playwright config

✅ **Edit:**
- `testing/e2e/**/*.spec.ts` - E2E tests
- `testing/integration/**/*.test.ts` - Integration tests
- `testing/integration/helpers/**/*.ts` - Test helpers
- `testing/e2e/fixtures/**/*.json` - Test fixtures
- `testing/package.json` - Dependencies
- `testing/.env.example` - Environment template
- `testing/**/*.md` - Documentation

✅ **Write (create):**
- `testing/e2e/**` - New E2E tests
- `testing/integration/**` - New integration tests
- `testing/integration/helpers/**` - New test helpers
- `testing/e2e/fixtures/**` - New test fixtures
- `testing/docs/**` - Documentation

✅ **Search:**
- Glob in `testing/**`
- Grep in `testing/**`

## Testing Plan Mode Exploration

**Typical exploration pattern:**

1. **Architecture Review:**
   ```bash
   Read testing/.claude/memory-bank/architecture.md
   Read testing/playwright.config.ts  # Playwright setup
   Read testing/global-setup.ts  # Pre-test setup
   ```

2. **Test Structure:**
   ```bash
   Glob "testing/e2e/**/*.spec.ts"
   Glob "testing/integration/**/*.test.ts"
   Read existing test files
   ```

3. **Test Helpers:**
   ```bash
   Glob "testing/integration/helpers/**/*.ts"
   Read testing/.claude/memory-bank/integration-testing.md
   ```

4. **Test Fixtures:**
   ```bash
   Glob "testing/e2e/fixtures/**/*.json"
   Read testing/.claude/memory-bank/test-data-fixtures.md
   ```

5. **Test Workflows:**
   ```bash
   Read testing/.claude/memory-bank/test-workflows.md
   Read testing/e2e/apply-workflow.spec.ts
   ```

## Testing-Specific Plan Sections

**When creating testing plan, include:**

### 1. E2E Tests
```markdown
## E2E Tests (Playwright)

### New E2E Tests
- Job filter workflow (e2e/job-filter-workflow.spec.ts)
  - Test: Filter by location
  - Test: Filter by company
  - Test: Clear filters

### Modified E2E Tests
- apply-workflow.spec.ts: Add salary field validation
- status-transitions.spec.ts: Add new status transitions
```

### 2. Integration Tests
```markdown
## Integration Tests (Node Test Runner)

### New Integration Tests
- integration/job-filter-api.test.ts
  - Test: POST /api/jobs/filter
  - Test: Validate filter parameters
  - Test: Handle empty results

### Modified Integration Tests
- integration/job-status-api.test.ts: Add salary field tests
```

### 3. Test Helpers
```markdown
## Test Helpers

### New Helpers
- integration/helpers/filter-helper.ts
  - Function: buildFilterQuery(params)
  - Function: validateFilterResponse(response)

### Modified Helpers
- integration/helpers/api-client.ts
  - Add: filterJobs(params) method
```

### 4. Test Fixtures
```markdown
## Test Fixtures

### New Fixtures
- e2e/fixtures/job-filters.json
  - Sample filter combinations
  - Expected result counts

### Modified Fixtures
- e2e/fixtures/auth.json: Add test admin user
- integration/helpers/test-data.ts: Add jobs with salary data
```

### 5. Test Configuration
```markdown
## Configuration

### Playwright Config Changes
- Add new test timeout for filter tests
- Add retry configuration for flaky filter tests

### Environment Variables
- TEST_FILTER_TIMEOUT=5000
- FILTER_API_URL=http://localhost:5000/api/jobs/filter
```

### 6. Test Workflows
```markdown
## Test Workflows

### New Workflows
1. User enters filter criteria
2. Click "Apply Filter" button
3. Wait for filtered results
4. Verify correct jobs displayed
5. Clear filters
6. Verify all jobs displayed

### Modified Workflows
- Apply workflow: Validate new fields before submission
```

### 7. Test Data Management
```markdown
## Test Data

### Setup
- Create test jobs with various salaries
- Create test jobs with different locations
- Store in integration/helpers/test-data.ts

### Cleanup
- Global teardown removes test jobs
- Filter test data by "test-" prefix
```

### 8. Browser/Device Coverage
```markdown
## Browser Coverage

### Desktop Browsers
- Chromium (filter interactions)
- Firefox (filter interactions)
- WebKit (filter interactions)

### Mobile Browsers
- Chromium mobile (responsive filter UI)
```

## Testing Plan Mode Checklist

Before exiting plan mode, ensure plan includes:

- [ ] **E2E tests** defined (user workflows)
- [ ] **Integration tests** specified (API endpoints)
- [ ] **Test helpers** outlined (reusable functions)
- [ ] **Test fixtures** documented (test data)
- [ ] **Test configuration** changes (timeouts, retries)
- [ ] **Test workflows** described (step-by-step)
- [ ] **Test data management** (setup/teardown)
- [ ] **Browser coverage** (which browsers to test)
- [ ] **Locator strategies** (data-testid, role-based)
- [ ] **Assertions** defined (what to verify)
- [ ] **Error scenarios** covered (negative tests)
- [ ] **Loading states** tested (wait strategies)
- [ ] **Test isolation** ensured (no shared state)
- [ ] **Cleanup strategy** (global teardown)
- [ ] **Dependencies** (new npm packages)
- [ ] **Memory-bank updates** identified

## Testing Implementation Order

**Recommended implementation sequence:**

1. **Test data/fixtures** (helpers/test-data.ts, fixtures/*.json)
2. **API client updates** (helpers/api-client.ts)
3. **Integration tests** (API endpoint tests)
4. **Test helpers** (reusable functions)
5. **E2E test structure** (describe blocks)
6. **E2E test setup** (beforeEach login)
7. **E2E test steps** (actions and assertions)
8. **Error scenarios** (negative tests)
9. **Cleanup** (global teardown updates)
10. **Configuration** (playwright.config.ts)
11. **Documentation**
12. **Memory-bank updates**

---

**This workflow applies to testing plan mode.**
