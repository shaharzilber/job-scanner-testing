# Common Tasks - Quick Reference

**Quick Overview:** Quick reference guide for common testing tasks.

---

## Quick Commands

```bash
# E2E Tests
npm run test:e2e                    # All E2E tests
npm run test:e2e:ui                 # UI mode
npm run test:e2e:debug              # Debug mode
npm run test:headed                 # Show browser
npm run report                      # View report

# Integration Tests
npm run test:integration            # All integration tests
npm run test:all                    # Both E2E + integration

# Specific test
npm run test:e2e -- apply-workflow.spec.ts
```

---

## Adding New E2E Test

1. Create file: `testing/e2e/new-test.spec.ts`
2. Write test with login in beforeEach
3. Run: `npm run test:e2e -- new-test.spec.ts`
4. Debug: `npm run test:e2e:ui`

---

## Adding New Integration Test

1. Create file: `testing/integration/new-test.test.ts`
2. Use Node test runner syntax
3. Add API method if needed
4. Run: `npm run test:integration`

---

## Debugging Tests

```bash
# Best: Playwright UI mode
npm run test:e2e:ui

# Debug specific test
npm run test:e2e:debug -- test-file.spec.ts

# View artifacts
ls test-results/*/test-failed-*.png
ls test-results/*/video.webm
npx playwright show-trace test-results/*/trace.zip
```

---

## Common Patterns

```typescript
// Wait for element
await expect(page.locator('.element')).toBeVisible();

// Fill form
await page.fill('input[name="field"]', 'value');
await page.selectOption('select', 'option');
await page.click('button[type="submit"]');

// Verify toast
await expect(page.locator('.toast')).toContainText('success');

// Handle modal
await page.click('button');
await expect(page.locator('[data-testid="modal"]')).toBeVisible();
await page.fill('input', 'value');
await page.click('button:has-text("Save")');
await expect(page.locator('[data-testid="modal"]')).not.toBeVisible();
```

---

**See full documentation in other memory bank files.**
