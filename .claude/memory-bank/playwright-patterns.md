# Playwright Patterns and Best Practices

**Quick Overview:** Comprehensive guide to Playwright configuration, locator strategies, assertions, and best practices for writing robust E2E tests.

---

## Playwright Configuration

### Complete Configuration Breakdown

**File:** `playwright.config.ts`

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Test directory
  testDir: './e2e',

  // Execution settings
  fullyParallel: true,                 // Run tests in parallel
  forbidOnly: !!process.env.CI,        // Fail CI if test.only found
  retries: process.env.CI ? 2 : 0,     // Retry on CI only
  workers: process.env.CI ? 1 : undefined, // Serial on CI, parallel locally

  // Reporting
  reporter: 'html',                    // HTML report

  // Global use options
  use: {
    baseURL: 'http://localhost:3002',  // Frontend base URL
    trace: 'on-first-retry',           // Capture trace on retry
    screenshot: 'only-on-failure',     // Screenshots on failure
    video: 'retain-on-failure',        // Videos on failure
  },

  // Browser projects
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

---

### Configuration Options Explained

#### Test Directory
```typescript
testDir: './e2e'
```
- **Purpose:** Specifies where test files are located
- **Pattern:** All `*.spec.ts` files in `/testing/e2e/`
- **Why:** Separates E2E tests from integration tests

#### Parallel Execution
```typescript
fullyParallel: true
```
- **Purpose:** Run tests concurrently
- **Benefit:** 3-5x faster test execution
- **Trade-off:** Requires test isolation
- **Local:** Parallel (fast feedback)
- **CI:** Serial (more stable) - controlled by `workers`

#### Forbid Only
```typescript
forbidOnly: !!process.env.CI
```
- **Purpose:** Prevent `test.only` in CI
- **Why:** `test.only` skips other tests (dangerous in CI)
- **Behavior:**
  - Local: Allows `.only` (useful for debugging)
  - CI: Fails build if `.only` found

#### Retries
```typescript
retries: process.env.CI ? 2 : 0
```
- **Purpose:** Retry failed tests on CI
- **Why:** Handle transient failures (network, timing)
- **Behavior:**
  - Local: No retries (encourages fixing flaky tests)
  - CI: Retry up to 2 times (more stable)

#### Workers
```typescript
workers: process.env.CI ? 1 : undefined
```
- **Purpose:** Control parallel execution
- **Behavior:**
  - Local: `undefined` = CPU cores (parallel)
  - CI: `1` = serial execution (stable)
- **Why:** CI environments can be unstable with parallel tests

#### Base URL
```typescript
baseURL: 'http://localhost:3002'
```
- **Purpose:** Default URL for navigation
- **Usage:** `await page.goto('/')` → goes to `http://localhost:3002/`
- **Benefit:** No hardcoded URLs in tests

#### Trace
```typescript
trace: 'on-first-retry'
```
- **Purpose:** Capture trace for debugging
- **When:** Only on first retry (not first run)
- **Why:** Balances debugging info vs storage
- **Options:**
  - `'off'` - No traces
  - `'on'` - Always capture (large files)
  - `'retain-on-failure'` - Keep only on failure
  - `'on-first-retry'` - Capture on retry (recommended)

#### Screenshot
```typescript
screenshot: 'only-on-failure'
```
- **Purpose:** Capture visual state on failure
- **Why:** See exact failure state
- **Options:**
  - `'off'` - No screenshots
  - `'on'` - Always capture
  - `'only-on-failure'` - On failure (recommended)

#### Video
```typescript
video: 'retain-on-failure'
```
- **Purpose:** Record test execution video
- **Why:** See sequence of events leading to failure
- **Options:**
  - `'off'` - No videos
  - `'on'` - Always record
  - `'retain-on-failure'` - Keep only on failure (recommended)
  - `'on-first-retry'` - Record on retry

---

## Locator Strategies

### Locator Hierarchy (Best to Worst)

```
1. Role-based (getByRole)           ← Most accessible, semantic
2. Label/placeholder (getByLabel)   ← User-friendly, semantic
3. Test ID (getByTestId)            ← Stable, explicit
4. Text content (getByText)         ← Human-readable, can change
5. CSS selectors                     ← Brittle, implementation detail
6. XPath                             ← Avoid (too brittle)
```

---

### 1. Role-Based Locators (BEST)

**Why best:** Mimics how users and screen readers interact

**Usage:**
```typescript
// Button
await page.getByRole('button', { name: 'Mark as Applied' }).click();

// Link
await page.getByRole('link', { name: 'Home' }).click();

// Input
await page.getByRole('textbox', { name: 'Username' }).fill('test123');

// Select
await page.getByRole('combobox', { name: 'Status' }).selectOption('Applied');

// Checkbox
await page.getByRole('checkbox', { name: 'Remember me' }).check();
```

**Benefits:**
- ✅ Accessibility-first (matches screen readers)
- ✅ Semantic HTML verification
- ✅ Resistant to implementation changes
- ✅ Self-documenting

**When to use:**
- Form elements (button, textbox, combobox)
- Navigation elements (link, navigation)
- Interactive elements (checkbox, radio)

---

### 2. Label/Placeholder Locators

**Usage:**
```typescript
// By label
await page.getByLabel('Username').fill('test123');
await page.getByLabel('Password').fill('password');

// By placeholder
await page.getByPlaceholder('Search jobs...').fill('software engineer');
```

**Benefits:**
- ✅ User-centric (matches what user sees)
- ✅ Self-documenting
- ✅ Works well with forms

**When to use:**
- Form inputs with labels
- Search fields with placeholders
- User-facing text references

---

### 3. Test ID Locators (data-testid)

**Usage:**
```typescript
// With data-testid attribute
<div data-testid="application-form">...</div>

await page.getByTestId('application-form').isVisible();
await page.getByTestId('status-tab-applied').click();
```

**Benefits:**
- ✅ Stable (implementation-independent)
- ✅ Explicit testing intent
- ✅ Won't break with UI changes

**When to use:**
- Complex components
- Dynamic content
- Elements without semantic roles
- Critical test anchors

**Naming convention:**
```typescript
// Good
data-testid="application-form"
data-testid="status-tab-applied"
data-testid="job-card-123"

// Bad
data-testid="div1"
data-testid="button"
data-testid="container"
```

---

### 4. Text Content Locators

**Usage:**
```typescript
// By exact text
await page.locator('button:has-text("Mark as Applied")').click();

// By partial text
await page.locator('.toast:has-text("successfully")').isVisible();

// With getByText
await page.getByText('Job marked as applied').isVisible();
```

**Benefits:**
- ✅ Human-readable
- ✅ Easy to write
- ✅ Clear test intent

**Drawbacks:**
- ⚠️ Breaks if text changes
- ⚠️ Localization issues
- ⚠️ Multiple matches possible

**When to use:**
- Verifying displayed text
- Toast messages
- Unique button labels
- Temporary tests (refactor to role/testid later)

---

### 5. CSS Selectors (Use Sparingly)

**Usage:**
```typescript
// Class selectors
await page.locator('.job-card').first().click();

// Compound selectors
await page.locator('.job-card .title').textContent();

// Attribute selectors
await page.locator('button[type="submit"]').click();
```

**Benefits:**
- ✅ Flexible
- ✅ Familiar (like CSS)

**Drawbacks:**
- ❌ Brittle (breaks with CSS changes)
- ❌ Implementation detail (not user-centric)
- ❌ Hard to maintain

**When to use:**
- Fallback when other locators don't work
- Selecting by attribute (e.g., `input[name="username"]`)
- Temporary tests (refactor to better locators)

**Avoid:**
```typescript
// Too brittle
await page.locator('div > div > button:nth-child(2)').click();

// Better
await page.getByRole('button', { name: 'Apply' }).click();
```

---

### 6. XPath (AVOID)

**Why avoid:**
- ❌ Extremely brittle
- ❌ Hard to read
- ❌ Performance issues
- ❌ No auto-waiting

**Only use if:**
- Dealing with legacy systems
- No other locator works
- Selecting by complex structure

---

## Locator Best Practices

### Chaining Locators

**Pattern:** Use page locators for better scoping

```typescript
// Find form, then input within form
await page
  .getByTestId('application-form')
  .getByLabel('Application Date')
  .fill('2024-01-15');

// Find job card, then button within card
await page
  .locator('.job-card')
  .first()
  .getByRole('button', { name: 'Apply' })
  .click();
```

**Benefits:**
- ✅ More specific
- ✅ Avoids ambiguous matches
- ✅ Better error messages

---

### Handling Multiple Matches

**Use `.first()`, `.last()`, or `.nth()`:**
```typescript
// First match
await page.locator('.job-card').first().click();

// Last match
await page.locator('.job-card').last().click();

// Specific index
await page.locator('.job-card').nth(2).click(); // 0-indexed
```

**Better:** Use more specific locators
```typescript
// Instead of .first()
await page.locator('.job-card').first().click();

// Better: unique identifier
await page.getByTestId('job-card-123').click();
```

---

### Locator Filters

**Filter by text:**
```typescript
// Find button containing specific text
await page
  .getByRole('button')
  .filter({ hasText: 'Apply' })
  .click();
```

**Filter by test ID:**
```typescript
// Find item within specific container
await page
  .locator('.job-card')
  .filter({ hasTestId: 'job-123' })
  .click();
```

---

## Assertions and Expectations

### Assertion Types

Playwright uses `expect` for assertions:

```typescript
import { test, expect } from '@playwright/test';
```

---

### Visibility Assertions

```typescript
// Element is visible
await expect(page.locator('.toast')).toBeVisible();

// Element is NOT visible
await expect(page.getByTestId('modal')).not.toBeVisible();

// Element is hidden
await expect(page.locator('.spinner')).toBeHidden();
```

**Auto-waiting:** Playwright waits up to 30s for condition to be true

---

### Text Content Assertions

```typescript
// Exact text match
await expect(page.locator('.title')).toHaveText('Software Engineer');

// Partial text match
await expect(page.locator('.toast')).toContainText('success');

// Multiple texts (array)
await expect(page.locator('.job-card .title')).toHaveText([
  'Software Engineer',
  'Product Manager',
  'Designer',
]);

// Text matches regex
await expect(page.locator('.date')).toHaveText(/\d{4}-\d{2}-\d{2}/);
```

---

### Value Assertions (Forms)

```typescript
// Input value
await expect(page.getByLabel('Username')).toHaveValue('test123');

// Select value
await expect(page.locator('select[name="status"]')).toHaveValue('applied');

// Checkbox state
await expect(page.getByRole('checkbox')).toBeChecked();
await expect(page.getByRole('checkbox')).not.toBeChecked();
```

---

### Count Assertions

```typescript
// Count elements
await expect(page.locator('.job-card')).toHaveCount(10);

// At least/at most
const count = await page.locator('.job-card').count();
expect(count).toBeGreaterThan(5);
expect(count).toBeLessThan(20);
```

---

### URL Assertions

```typescript
// Current URL
await expect(page).toHaveURL('http://localhost:5173/');

// URL matches pattern
await expect(page).toHaveURL(/\/dashboard/);

// URL contains
await page.waitForURL('**/applied'); // Waits for URL containing /applied
```

---

### Attribute Assertions

```typescript
// Has attribute
await expect(page.locator('button')).toHaveAttribute('disabled', '');

// Attribute value
await expect(page.locator('a')).toHaveAttribute('href', '/dashboard');

// Class includes
await expect(page.locator('.job-card')).toHaveClass(/active/);
```

---

## Auto-Waiting

Playwright automatically waits for elements before actions:

```typescript
// Playwright waits for button to be:
// - Attached to DOM
// - Visible
// - Stable (not moving)
// - Enabled
// - Receives events
await page.getByRole('button', { name: 'Apply' }).click();
```

**No need for manual waits:**
```typescript
// ❌ DON'T DO THIS
await page.waitForTimeout(1000); // Arbitrary wait
await page.click('button');

// ✅ DO THIS
await page.getByRole('button').click(); // Auto-waits
```

---

## Explicit Waits (When Needed)

### Wait for Element

```typescript
// Wait for element to be visible
await page.getByTestId('modal').waitFor({ state: 'visible' });

// Wait for element to be hidden
await page.getByTestId('spinner').waitFor({ state: 'hidden' });

// Wait for element to be attached
await page.locator('.dynamic-content').waitFor({ state: 'attached' });

// Wait for element to be detached
await page.locator('.removed-element').waitFor({ state: 'detached' });
```

---

### Wait for URL

```typescript
// Wait for navigation
await page.click('a[href="/dashboard"]');
await page.waitForURL('**/dashboard');

// Wait for specific URL
await page.waitForURL('http://localhost:5173/');

// With timeout
await page.waitForURL('**/dashboard', { timeout: 5000 });
```

---

### Wait for Response

```typescript
// Wait for API response
const responsePromise = page.waitForResponse('**/api/jobs');
await page.click('button:has-text("Load More")');
const response = await responsePromise;

// Verify response
expect(response.status()).toBe(200);
const data = await response.json();
expect(data.success).toBe(true);
```

---

### Wait for Request

```typescript
// Wait for API request
const requestPromise = page.waitForRequest('**/api/status');
await page.click('button:has-text("Mark as Applied")');
const request = await requestPromise;

// Verify request
expect(request.method()).toBe('PUT');
```

---

## Navigation Patterns

### Basic Navigation

```typescript
// Navigate to URL
await page.goto('/');
await page.goto('/dashboard');
await page.goto('http://localhost:5173/login');

// With options
await page.goto('/', {
  waitUntil: 'networkidle', // Wait for network to be idle
  timeout: 30000,           // Custom timeout
});
```

---

### Click and Navigate

```typescript
// Click link and wait for navigation
await page.getByRole('link', { name: 'Dashboard' }).click();
await page.waitForURL('**/dashboard');

// Or use Promise.all for concurrent actions
await Promise.all([
  page.waitForNavigation(),
  page.click('a[href="/dashboard"]'),
]);
```

---

### Back/Forward

```typescript
// Go back
await page.goBack();

// Go forward
await page.goForward();

// Reload
await page.reload();
```

---

## Form Interaction Patterns

### Filling Forms

```typescript
// Text input
await page.getByLabel('Username').fill('test123');

// Clear then fill
await page.getByLabel('Username').clear();
await page.getByLabel('Username').fill('new-username');

// Type slowly (with delay)
await page.getByLabel('Username').type('test123', { delay: 100 });
```

---

### Selecting Options

```typescript
// Select by value
await page.locator('select[name="status"]').selectOption('applied');

// Select by label
await page.selectOption('select[name="status"]', { label: 'Applied - Waiting Response' });

// Select by index
await page.selectOption('select[name="status"]', { index: 2 });

// Select multiple
await page.selectOption('select[name="tags"]', ['javascript', 'react', 'typescript']);
```

---

### Checkboxes and Radios

```typescript
// Check checkbox
await page.getByRole('checkbox', { name: 'Remember me' }).check();

// Uncheck checkbox
await page.getByRole('checkbox', { name: 'Remember me' }).uncheck();

// Select radio
await page.getByRole('radio', { name: 'Option 1' }).check();

// Verify checked state
await expect(page.getByRole('checkbox')).toBeChecked();
```

---

### File Uploads

```typescript
// Upload file
await page.getByLabel('Resume').setInputFiles('path/to/resume.pdf');

// Upload multiple files
await page.locator('input[type="file"]').setInputFiles([
  'file1.pdf',
  'file2.pdf',
]);

// Clear file input
await page.locator('input[type="file"]').setInputFiles([]);
```

---

## Modal and Dialog Patterns

### Handling Modals

```typescript
// Wait for modal to appear
await expect(page.getByTestId('application-form')).toBeVisible();

// Interact with modal
await page.getByTestId('application-form').getByLabel('Date').fill('2024-01-15');
await page.getByRole('button', { name: 'Save' }).click();

// Wait for modal to close
await expect(page.getByTestId('application-form')).not.toBeVisible();
```

---

### Handling Alerts

```typescript
// Listen for alert dialog
page.on('dialog', async dialog => {
  console.log(dialog.message());
  await dialog.accept(); // Click OK
  // OR
  await dialog.dismiss(); // Click Cancel
});

// Trigger action that shows alert
await page.click('button:has-text("Delete")');
```

---

## Debugging Techniques

### Debug Mode

```bash
# Run single test in debug mode
npm run test:e2e:debug

# OR
npx playwright test --debug
```

**Features:**
- Pauses before each action
- Shows Playwright Inspector
- Step through test actions
- View locators
- Record new tests

---

### Pause Test

```typescript
test('debug test', async ({ page }) => {
  await page.goto('/');
  await page.pause(); // Pauses execution, opens Inspector
  await page.click('button');
});
```

---

### Slow Motion

```typescript
// In playwright.config.ts
use: {
  launchOptions: {
    slowMo: 500, // 500ms delay between actions
  },
}
```

---

### Screenshots During Test

```typescript
test('test with screenshots', async ({ page }) => {
  await page.goto('/');
  await page.screenshot({ path: 'screenshot-1.png' });

  await page.click('button');
  await page.screenshot({ path: 'screenshot-2.png' });
});
```

---

### Console Logs

```typescript
// Listen to console logs from page
page.on('console', msg => console.log('PAGE LOG:', msg.text()));

// Or in test
await page.evaluate(() => console.log('Test message'));
```

---

### Trace Viewer

```bash
# Capture trace
npx playwright test --trace on

# View trace
npx playwright show-trace test-results/path/to/trace.zip
```

**Trace includes:**
- Screenshots at each step
- Network requests/responses
- Console logs
- DOM snapshots
- Action log

---

## Performance Optimization

### Reuse Authentication State

```typescript
// In global-setup.ts
import { chromium } from '@playwright/test';

async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Login once
  await page.goto('http://localhost:5173/login');
  await page.fill('input[name="username"]', 'test123');
  await page.fill('input[name="password"]', 'password');
  await page.click('button[type="submit"]');

  // Save authenticated state
  await page.context().storageState({ path: 'auth.json' });
  await browser.close();
}

export default globalSetup;
```

```typescript
// In test
test.use({ storageState: 'auth.json' });

test('test with auth', async ({ page }) => {
  await page.goto('/'); // Already logged in!
});
```

---

### Efficient Locators

```typescript
// ❌ Slow: Multiple queries
const card = page.locator('.job-card').first();
const title = card.locator('.title');
const company = card.locator('.company');

// ✅ Fast: Single query chain
await page
  .locator('.job-card').first()
  .locator('.title')
  .textContent();
```

---

## Best Practices Summary

### ✅ DO:

1. **Use role-based locators** - `getByRole`, `getByLabel`
2. **Add `data-testid` for critical elements** - Stable identifiers
3. **Use auto-waiting** - Let Playwright handle waits
4. **Write independent tests** - No shared state
5. **Use `beforeEach` for setup** - Consistent test state
6. **Capture artifacts on failure** - Screenshots, videos, traces
7. **Test in multiple browsers** - Chromium, Firefox, WebKit
8. **Use descriptive test names** - Clear intent
9. **Assert often** - Verify each step
10. **Clean up test data** - Global teardown

### ❌ DON'T:

1. **Don't use `waitForTimeout`** - Use smart waits instead
2. **Don't use brittle selectors** - Avoid complex CSS/XPath
3. **Don't share state between tests** - Each test independent
4. **Don't skip assertions** - Verify behavior
5. **Don't ignore flaky tests** - Fix or refactor
6. **Don't hard-code waits** - Use auto-waiting
7. **Don't leave `.only` in CI** - All tests should run
8. **Don't test implementation details** - Test user behavior

---

## Related Documentation

- [architecture.md](./architecture.md) - Testing architecture
- [test-workflows.md](./test-workflows.md) - Workflow test patterns
- [common-tasks.md](./common-tasks.md) - Common testing tasks
- [troubleshooting.md](./troubleshooting.md) - Common issues

---

**Follow these patterns for robust, maintainable E2E tests.**
