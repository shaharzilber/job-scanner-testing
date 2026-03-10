# Troubleshooting

**Quick Overview:** Common issues and solutions for E2E and integration testing.

---

## Test Execution Issues

### Servers Not Running

**Error:** `❌ Backend server is not running`

**Fix:**
```bash
# Terminal 1: Start backend
cd backend && python api.py

# Terminal 2: Start frontend  
cd frontend && npm run dev

# Terminal 3: Run tests
cd testing && npm run test:e2e
```

---

### Port Already in Use

**Error:** `Port 5000 already allocated`

**Fix:**
```bash
# Find process
lsof -i :5000

# Kill process
kill <PID>

# Or use different port in .env
```

---

## Test Failures

### Element Not Found

**Error:** `Timeout waiting for selector`

**Causes:**
- Element not rendered yet
- Wrong selector
- Element hidden/disabled

**Fix:**
```typescript
// Use better waits
await expect(page.locator('.element')).toBeVisible({ timeout: 10000 });

// Check selector works
await page.pause(); // Open inspector, test selector

// Use data-testid for stability
await page.locator('[data-testid="element"]').click();
```

---

### Timeout Errors

**Error:** `Test timeout of 30000ms exceeded`

**Fix:**
```typescript
// Increase timeout for specific test
test('slow test', async ({ page }) => {
  test.setTimeout(60000); // 60 seconds
  // Test code
});

// Or in config
export default defineConfig({
  timeout: 60000,
});
```

---

### Authentication Failures

**Error:** `Login failed`

**Fix:**
```bash
# Check test user exists
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "test123456789", "password": "test123456789"}'

# Create if needed
cd backend
python scripts/create_test_user.py
```

---

## Flaky Tests

### Intermittent Failures

**Symptoms:** Test passes sometimes, fails others

**Common Causes:**
1. Race conditions (element not ready)
2. Animation timing
3. Network delays
4. Stale elements

**Fixes:**
```typescript
// Bad: Hard wait
await page.waitForTimeout(1000); // ❌

// Good: Smart wait
await expect(page.locator('.element')).toBeVisible(); // ✅

// Wait for network idle
await page.waitForLoadState('networkidle');

// Wait for specific response
await page.waitForResponse('**/api/jobs');
```

---

### Test Order Dependencies

**Symptoms:** Tests pass individually, fail together

**Cause:** Tests sharing state

**Fix:**
```typescript
// Each test should be independent
test.beforeEach(async ({ page }) => {
  // Fresh state for each test
  await page.goto('/');
});

// Use different test data per test
```

---

## Integration Test Issues

### API Client Errors

**Error:** `ECONNREFUSED`

**Fix:**
```bash
# Check backend running
curl http://localhost:5000/api/health

# Check .env
cat .env | grep BACKEND_API_URL
```

---

### Assertion Failures

**Error:** `Expected 'favorite' but got 'all'`

**Fix:**
```typescript
// Add debug logging
console.log('Response:', response);

// Check API response structure
assert.ok(response.success, 'Response should be successful');
assert.strictEqual(response.data.status, 'favorite');
```

---

## Environment Issues

### Wrong URLs

**Symptoms:** Tests can't reach servers

**Fix:**
```bash
# Check .env
cat testing/.env

# Should be:
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173

# Not:
BACKEND_URL=http://backend:5000  # Docker name
```

---

### Missing Dependencies

**Error:** `Cannot find module 'playwright'`

**Fix:**
```bash
cd testing
npm install
npx playwright install  # Install browsers
```

---

## CI/CD Issues

### Tests Pass Locally, Fail in CI

**Common Causes:**
1. Different environment (URLs, ports)
2. Timing differences (CI slower)
3. Headless vs headed mode
4. Missing environment variables

**Fixes:**
```yaml
# GitHub Actions
env:
  BACKEND_URL: http://localhost:5000
  FRONTEND_URL: http://localhost:5173
  HEADLESS: true

# Increase timeouts for CI
timeout: 60000
retries: 2
```

---

## Debugging Strategies

### 1. Playwright UI Mode
```bash
npm run test:e2e:ui
# Visual debugging, see each step
```

### 2. Screenshots & Videos
```bash
# Check test-results/
ls test-results/*/test-failed-*.png
open test-results/*/video.webm
```

### 3. Trace Viewer
```bash
npx playwright show-trace test-results/*/trace.zip
# Complete debugging info
```

### 4. Console Logs
```typescript
page.on('console', msg => console.log('PAGE:', msg.text()));
```

### 5. Pause Test
```typescript
await page.pause(); // Opens inspector
```

---

## Performance Issues

### Slow Tests

**Causes:**
- Too many waits
- Network delays
- Animations
- Heavy pages

**Fixes:**
```typescript
// Disable animations in test
await page.addInitScript(() => {
  document.body.style.animation = 'none';
});

// Run tests in parallel (default)
fullyParallel: true

// Reduce workers if issues
workers: 2
```

---

## Quick Fixes

```bash
# Restart everything
pkill -f "python api.py"
pkill -f "npm run dev"
cd backend && python api.py &
cd frontend && npm run dev &
cd testing && npm run test:e2e

# Clean test artifacts
rm -rf testing/test-results/
rm -rf testing/playwright-report/

# Reinstall dependencies
cd testing
rm -rf node_modules
npm install
npx playwright install

# Check system
node --version  # Should be 20+
npm --version
npx playwright --version
```

---

**For detailed solutions, see other memory bank files.**
