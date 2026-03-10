import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Archive Job Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should archive job with reason', async ({ page }) => {
    // 1. Open job sidebar
    await page.goto('/');
    await page.click('.job-card:first-child');

    // 2. Click "Archive Job" button
    await page.click('button:has-text("Archive Job")');

    // 3. Wait for ArchiveForm modal
    await expect(page.locator('[data-testid="archive-form"]')).toBeVisible();

    // 4. Select archive reason
    await page.selectOption('select[name="archiveReason"]', 'Not Relevant');

    // 5. Add notes
    await page.fill('textarea[name="notes"]', 'Position requires relocation');

    // 6. Submit form
    await page.click('button:has-text("Archive Job")');

    // 7. Verify toast
    await expect(page.locator('.toast:has-text("Job archived successfully")')).toBeVisible();

    // 8. Verify modal closed
    await expect(page.locator('[data-testid="archive-form"]')).not.toBeVisible();

    // 9. Verify button changed
    await expect(page.locator('button:has-text("Return Job to Opportunities List")')).toBeVisible();

    // 10. Verify Archive tab count increased
    await expect(page.locator('[data-testid="status-tab-archive"]')).toContainText('1');
  });

  test('should update archive reason', async ({ page }) => {
    await page.goto('/');
    await page.click('.job-card:first-child');

    // Archive job if not already
    const archiveButton = page.locator('button:has-text("Archive Job")');
    if (await archiveButton.isVisible()) {
      await archiveButton.click();
      await page.selectOption('select[name="archiveReason"]', 'Not Relevant');
      await page.click('button:has-text("Archive Job")');
      await page.waitForTimeout(1000);
    }

    // Click "Update" button
    await page.click('button:has-text("Update")');

    // Wait for ArchiveForm
    await expect(page.locator('[data-testid="archive-form"]')).toBeVisible();

    // Change reason
    await page.selectOption('select[name="archiveReason"]', 'Salary Too Low');
    await page.fill('textarea[name="notes"]', 'Offered below expected range');

    // Submit
    await page.click('button:has-text("Archive Job")');

    // Verify toast
    await expect(page.locator('.toast:has-text("Archive updated successfully")')).toBeVisible();
  });
});
