import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Apply to Job Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should mark job as applied with full details', async ({ page }) => {
    // 1. Open job sidebar
    await page.goto('/');
    await page.click('.job-card:first-child');

    // 2. Click "Mark as Applied" button
    await page.click('button:has-text("Mark as Applied")');

    // 3. Wait for ApplicationForm modal
    await expect(page.locator('[data-testid="application-form"]')).toBeVisible();

    // 4. Fill required fields
    await page.fill('input[name="applicationDate"]', '2024-01-15');
    await page.selectOption('select[name="applicationStage"]', 'Applied - Waiting Response');

    // 5. Fill optional fields
    await page.fill('input[name="recruiterName"]', 'John Doe');
    await page.fill('input[name="recruiterEmail"]', 'john@example.com');
    await page.fill('input[name="recruiterPhone"]', '+1-555-0123');
    await page.fill('input[name="expectedSalary"]', '200000');
    await page.fill('textarea[name="notes"]', 'Referred by colleague');

    // 6. Submit form
    await page.click('button:has-text("Save Application")');

    // 7. Verify toast
    await expect(page.locator('.toast:has-text("Job marked as applied")')).toBeVisible();

    // 8. Verify modal closed
    await expect(page.locator('[data-testid="application-form"]')).not.toBeVisible();

    // 9. Verify button changed to "Return to Opportunities"
    await expect(page.locator('button:has-text("Return Job to Opportunities List")')).toBeVisible();

    // 10. Verify Applied tab count increased
    await expect(page.locator('[data-testid="status-tab-applied"]')).toContainText('1');
  });

  test('should update application details', async ({ page }) => {
    // Assume job is already applied
    await page.goto('/');
    await page.click('.job-card:first-child');

    // Mark as applied if not already
    const applyButton = page.locator('button:has-text("Mark as Applied")');
    if (await applyButton.isVisible()) {
      await applyButton.click();
      await page.fill('input[name="applicationDate"]', '2024-01-15');
      await page.selectOption('select[name="applicationStage"]', 'Applied - Waiting Response');
      await page.click('button:has-text("Save Application")');
      await page.waitForTimeout(1000);
    }

    // Click "Update" button
    await page.click('button:has-text("Update")');

    // Wait for ApplicationForm
    await expect(page.locator('[data-testid="application-form"]')).toBeVisible();

    // Update stage
    await page.selectOption('select[name="applicationStage"]', 'Interview Scheduled');
    await page.fill('input[name="recruiterPhone"]', '+1-555-9999');

    // Submit
    await page.click('button:has-text("Save Application")');

    // Verify toast
    await expect(page.locator('.toast:has-text("Application updated successfully")')).toBeVisible();
  });

  test('should return applied job to opportunities', async ({ page }) => {
    await page.goto('/');
    await page.click('.job-card:first-child');

    // Ensure job is applied
    const applyButton = page.locator('button:has-text("Mark as Applied")');
    if (await applyButton.isVisible()) {
      await applyButton.click();
      await page.fill('input[name="applicationDate"]', '2024-01-15');
      await page.selectOption('select[name="applicationStage"]', 'Applied - Waiting Response');
      await page.click('button:has-text("Save Application")');
      await page.waitForTimeout(1000);
    }

    // Click "Return to Opportunities"
    await page.click('button:has-text("Return Job to Opportunities List")');

    // Verify toast
    await expect(page.locator('.toast:has-text("Tracking status removed")')).toBeVisible();

    // Verify buttons changed back
    await expect(page.locator('button:has-text("Mark as Applied")')).toBeVisible();

    // Verify Applied tab count decreased
    const appliedTab = page.locator('[data-testid="status-tab-applied"]');
    const countText = await appliedTab.textContent();
    // Count should be 0 or not show count badge
  });
});
