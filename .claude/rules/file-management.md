# File Management Rule - Testing Project

**Scope:** Testing project (Playwright E2E + Node integration tests)

## Rule: Smart Non-Code File Management

Before creating ANY non-code file (documentation, scripts, configs) in the testing project:

### 1. Categorize File Type
- `.md` - Documentation
- `.sh` / `.bat` - Scripts
- `.json` - Configuration, fixtures
- `.env` - Environment variables
- `.ts` - TypeScript helpers (not test files)

### 2. Check if File Exists

**ALWAYS use Glob to search first:**
```bash
Glob("testing/**/<filename>")
Glob("**/<filename>")  # If not found in testing
```

### 3. Decide: Update or Create

**If file EXISTS:**
- Read current content
- Compare with needed content
- Update using Edit tool if changes needed
- Skip if no update needed

**If file DOES NOT exist:**
- Determine correct location (see below)
- Create using Write tool

## Testing-Specific File Locations

### Test Files

**E2E Tests (Playwright):**
- `testing/e2e/*.spec.ts` - E2E test specs
- `testing/e2e/fixtures/` - Test fixtures (auth.json, etc.)

**Integration Tests (Node Test Runner):**
- `testing/integration/*.test.ts` - Integration test specs
- `testing/integration/helpers/` - API client, test helpers

### Documentation
- `testing/README.md` - Main testing overview
- `testing/docs/` - Detailed documentation
  - `testing/docs/test-strategy.md` - Testing strategy
  - `testing/docs/playwright-guide.md` - Playwright guide
  - `testing/docs/ci-cd.md` - CI/CD integration

### Scripts
- `testing/scripts/` - Testing-specific scripts
  - `testing/scripts/setup-test-data.sh` - Test data setup
  - `testing/scripts/run-all-tests.sh` - Test runner wrapper

### Configuration
- `testing/.env` - Environment variables (NOT committed)
- `testing/.env.example` - Environment template
- `testing/playwright.config.ts` - Playwright config (already exists)
- `testing/tsconfig.json` - TypeScript config (already exists)

### Helpers & Utilities
- `testing/integration/helpers/api-client.ts` - API client wrapper
- `testing/integration/helpers/test-data.ts` - Test fixtures
- `testing/e2e/fixtures/auth.json` - Test credentials

### Global Setup/Teardown
- `testing/global-setup.ts` - Pre-test setup (already exists)
- `testing/global-teardown.ts` - Post-test cleanup (already exists)

## Cross-Project Considerations

**If file affects multiple projects:**
- Place at root level: `/README.md`, `/TESTING.md`
- NOT in testing-specific location

**Examples:**
- Multi-project test script → `/scripts/test-all-projects.sh`
- Testing-only setup → `/testing/scripts/setup-playwright.sh`
- E2E test documentation → `/testing/docs/e2e-guide.md`
- Full-stack testing guide → `/TESTING.md` (affects all projects)

## Common Mistakes to Avoid

❌ Don't create without checking:
```typescript
// WRONG - Creates duplicate
Write("testing/README.md", content)
```

✅ Always check first:
```typescript
// CORRECT
Glob("testing/README.md")  // Check if exists
Read("testing/README.md")  // Read if exists
Edit(...) or Write(...)     // Update or create
```

❌ Don't create generic filenames:
- `testing/temp.md`
- `testing/notes.txt`
- `testing/test.sh`

✅ Use descriptive names:
- `testing/docs/playwright-debugging.md`
- `testing/scripts/reset-test-data.sh`
- `testing/e2e/job-lifecycle.spec.ts`

## Testing Project File Structure

```
testing/
├── e2e/                           # Playwright E2E tests
│   ├── apply-workflow.spec.ts
│   ├── archive-workflow.spec.ts
│   ├── favorite-workflow.spec.ts
│   ├── status-transitions.spec.ts
│   └── fixtures/
│       └── auth.json              # Test user credentials
│
├── integration/                   # Node test runner integration tests
│   ├── job-status-api.test.ts
│   ├── status-transitions.test.ts
│   ├── file-persistence.test.ts
│   └── helpers/
│       ├── api-client.ts          # API client wrapper
│       └── test-data.ts           # Test fixtures
│
├── docs/                          # Testing documentation
│   ├── test-strategy.md
│   ├── playwright-guide.md
│   └── ci-cd.md
│
├── scripts/                       # Testing scripts
│   ├── setup-test-data.sh
│   └── run-all-tests.sh
│
├── global-setup.ts                # Pre-test server checks
├── global-teardown.ts             # Post-test cleanup
├── playwright.config.ts           # Playwright configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Dependencies
├── .env                           # Environment (NOT committed)
├── .env.example                   # Environment template
│
├── README.md                      # Testing overview
├── QUICKSTART.md                  # Quick start guide
├── IMPLEMENTATION_SUMMARY.md      # Implementation details
│
└── .claude/                       # Claude rules & memory
    ├── memory-bank/
    └── rules/
```

## Naming Conventions

### E2E Test Files
```
<workflow-name>.spec.ts

Examples:
✅ apply-workflow.spec.ts
✅ archive-workflow.spec.ts
✅ user-authentication.spec.ts
❌ test1.spec.ts
❌ mytest.spec.ts
```

### Integration Test Files
```
<feature-name>.test.ts

Examples:
✅ job-status-api.test.ts
✅ file-persistence.test.ts
✅ status-transitions.test.ts
❌ test.test.ts
❌ integration.test.ts
```

### Helper Files
```
<purpose>.<ts|js>

Examples:
✅ api-client.ts
✅ test-data.ts
✅ auth-helper.ts
❌ helper.ts
❌ utils.ts
```

### Fixture Files
```
<data-type>.json

Examples:
✅ auth.json
✅ test-jobs.json
✅ mock-responses.json
❌ data.json
❌ fixture.json
```

## File Location Decision Tree

```
Creating a file in testing project?
    ↓
Is it a test file?
    ↓ YES (*.spec.ts or *.test.ts)
    │
    ├─ E2E test? → testing/e2e/<workflow>.spec.ts
    └─ Integration test? → testing/integration/<feature>.test.ts
    ↓ NO
    ↓
Is it documentation?
    ↓ YES
    │
    ├─ Main overview? → testing/README.md
    └─ Detailed docs? → testing/docs/<topic>.md
    ↓ NO
    ↓
Is it a script?
    ↓ YES → testing/scripts/<script-name>.sh
    ↓ NO
    ↓
Is it a helper/utility?
    ↓ YES
    │
    ├─ API helper? → testing/integration/helpers/
    └─ Test fixture? → testing/e2e/fixtures/
    ↓ NO
    ↓
Is it configuration?
    ↓ YES → testing/ (root level config)
    ↓ NO
    ↓
ASK USER for confirmation
```

## Examples

### Example 1: Adding New E2E Test

**Request:** "Create test for job filtering"

**Correct workflow:**
```bash
# 1. Check if similar test exists
Glob("testing/e2e/*filter*.spec.ts")

# 2. No match, create new file
Write("testing/e2e/job-filtering.spec.ts", content)
```

**File content:**
```typescript
import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Job Filtering Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should filter jobs by location', async ({ page }) => {
    // Test implementation
  });
});
```

### Example 2: Adding Test Helper

**Request:** "Create helper for date formatting in tests"

**Correct workflow:**
```bash
# 1. Check if helper exists
Glob("testing/integration/helpers/*date*.ts")

# 2. No match, create new helper
Write("testing/integration/helpers/date-helper.ts", content)
```

**File content:**
```typescript
/**
 * Format date for API requests
 */
export function formatDateForAPI(date: Date): string {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Get current date in API format
 */
export function getCurrentDate(): string {
  return formatDateForAPI(new Date());
}
```

### Example 3: Adding Test Fixture

**Request:** "Add test data for interview workflows"

**Correct workflow:**
```bash
# 1. Check existing fixtures
Read("testing/integration/helpers/test-data.ts")

# 2. Add to existing file
Edit("testing/integration/helpers/test-data.ts", ...)
```

**Added content:**
```typescript
export const interviewDetails = {
  interviewDate: '2024-02-15',
  interviewType: 'Technical Phone Screen',
  interviewerName: 'Jane Smith',
  notes: 'Scheduled for 2pm PST',
};
```

## Quick Reference

### Check Before Creating

```bash
# Check if test exists
Glob("testing/e2e/*<topic>*.spec.ts")
Glob("testing/integration/*<topic>*.test.ts")

# Check if helper exists
Glob("testing/integration/helpers/*<name>*.ts")

# Check if fixture exists
Glob("testing/e2e/fixtures/*<name>*.json")

# Check if doc exists
Glob("testing/docs/*<topic>*.md")
```

### Correct Locations

| File Type | Location |
|-----------|----------|
| E2E test | `testing/e2e/*.spec.ts` |
| Integration test | `testing/integration/*.test.ts` |
| API helper | `testing/integration/helpers/*.ts` |
| Test fixture | `testing/e2e/fixtures/*.json` |
| Test data | `testing/integration/helpers/test-data.ts` |
| Documentation | `testing/docs/*.md` |
| Scripts | `testing/scripts/*.sh` |
| Config | `testing/*.config.ts` or `testing/.env.example` |

### Common Commands

```bash
# Find test files
Glob("testing/e2e/*.spec.ts")
Glob("testing/integration/*.test.ts")

# Find helpers
Glob("testing/**/helpers/*.ts")

# Find fixtures
Glob("testing/**/fixtures/*.json")

# Read existing file
Read("testing/e2e/apply-workflow.spec.ts")

# Update existing file
Edit("testing/integration/helpers/test-data.ts", ...)

# Create new file
Write("testing/e2e/new-workflow.spec.ts", content)
```

---

**This rule ensures organized, maintainable test project structure.**
