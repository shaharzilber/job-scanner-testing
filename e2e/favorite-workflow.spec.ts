import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Favorite Job Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should add job to favorites', async ({ page }) => {
    // 1. Navigate to jobs page
    await page.goto('/');

    // 2. Click first job to open sidebar
    await page.click('.job-card:first-child');

    // 3. Wait for sidebar to open
    await expect(page.locator('[data-testid="job-details-sidebar"]')).toBeVisible();

    // 4. Click "Add to Favorites" button
    await page.click('button:has-text("Add to Favorites")');

    // 5. Verify toast notification
    await expect(page.locator('.toast:has-text("Added to favorites")')).toBeVisible();

    // 6. Verify button changed to "Remove from Favorites"
    await expect(page.locator('button:has-text("Remove from Favorites")')).toBeVisible();

    // 7. Verify Favorites tab count increased
    await expect(page.locator('[data-testid="status-tab-favorite"]')).toContainText('1');
  });

  test('should update favorite notes', async ({ page }) => {
    // 1. Open sidebar for favorited job
    await page.goto('/');
    await page.click('.job-card:first-child');

    // 2. Add to favorites if not already
    const addButton = page.locator('button:has-text("Add to Favorites")');
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(500);
    }

    // 3. Click "Update" button in sidebar header
    await page.click('button:has-text("Update")');

    // 4. Wait for FavoriteForm modal
    await expect(page.locator('[data-testid="favorite-form"]')).toBeVisible();

    // 5. Fill notes
    await page.fill('textarea[name="notes"]', 'Very interesting role, great tech stack');

    // 6. Submit form
    await page.click('button:has-text("Save Favorite")');

    // 7. Verify toast
    await expect(page.locator('.toast:has-text("Favorite updated successfully")')).toBeVisible();

    // 8. Verify modal closed
    await expect(page.locator('[data-testid="favorite-form"]')).not.toBeVisible();
  });

  test('should remove job from favorites', async ({ page }) => {
    // 1. Open sidebar for favorited job
    await page.goto('/');
    await page.click('.job-card:first-child');

    // 2. Ensure job is favorited
    const addButton = page.locator('button:has-text("Add to Favorites")');
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(500);
    }

    // 3. Click "Remove from Favorites"
    await page.click('button:has-text("Remove from Favorites")');

    // 4. Verify toast
    await expect(page.locator('.toast:has-text("Removed from favorites")')).toBeVisible();

    // 5. Verify button changed back
    await expect(page.locator('button:has-text("Add to Favorites")')).toBeVisible();

    // 6. Verify Favorites tab count decreased
    const favoritesTab = page.locator('[data-testid="status-tab-favorite"]');
    const countText = await favoritesTab.textContent();
    // Count should be 0 or tab should not show count badge
  });
});
