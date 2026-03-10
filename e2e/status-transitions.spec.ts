import { test, expect } from '@playwright/test';
import auth from './fixtures/auth.json' with { type: 'json' };

test.describe('Status Transitions E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should transition: opportunities → favorite → applied', async ({ page }) => {
    await page.goto('/');

    // Get initial counts
    const favoritesTab = page.locator('[data-testid="status-tab-favorite"]');
    const appliedTab = page.locator('[data-testid="status-tab-applied"]');

    // 1. Favorite a job
    await page.click('.job-card:first-child');
    await page.click('button:has-text("Add to Favorites")');
    await expect(page.locator('.toast:has-text("Added to favorites")')).toBeVisible();
    await page.waitForTimeout(500);

    // Verify Favorites count increased
    await expect(favoritesTab).toContainText('1');

    // 2. Mark as applied (transition from favorite)
    await page.click('button:has-text("Mark as Applied")');
    await page.fill('input[name="applicationDate"]', '2024-01-15');
    await page.selectOption('select[name="applicationStage"]', 'Applied - Waiting Response');
    await page.click('button:has-text("Save Application")');
    await expect(page.locator('.toast:has-text("Job marked as applied")')).toBeVisible();
    await page.waitForTimeout(500);

    // Verify counts: Favorites should decrease, Applied should increase
    await expect(appliedTab).toContainText('1');
    // Favorites count should be 0 or not show badge
  });

  test('should filter jobs by status', async ({ page }) => {
    await page.goto('/');

    // Mark some jobs with different statuses
    // Job 1: Favorite
    await page.click('.job-card:nth-child(1)');
    await page.click('button:has-text("Add to Favorites")');
    await page.waitForTimeout(500);
    await page.press('body', 'Escape'); // Close sidebar

    // Job 2: Applied
    await page.click('.job-card:nth-child(2)');
    await page.click('button:has-text("Mark as Applied")');
    await page.fill('input[name="applicationDate"]', '2024-01-15');
    await page.selectOption('select[name="applicationStage"]', 'Applied - Waiting Response');
    await page.click('button:has-text("Save Application")');
    await page.waitForTimeout(500);
    await page.press('body', 'Escape');

    // Job 3: Archive
    await page.click('.job-card:nth-child(3)');
    await page.click('button:has-text("Archive Job")');
    await page.selectOption('select[name="archiveReason"]', 'Not Relevant');
    await page.click('button:has-text("Archive Job")');
    await page.waitForTimeout(500);
    await page.press('body', 'Escape');

    // Test filtering
    // 1. Click Favorites tab
    await page.click('[data-testid="status-tab-favorite"]');
    await page.waitForTimeout(500);
    // Should show only favorited jobs
    const favoriteCards = await page.locator('.job-card').count();
    expect(favoriteCards).toBeGreaterThanOrEqual(1);

    // 2. Click Applied tab
    await page.click('[data-testid="status-tab-applied"]');
    await page.waitForTimeout(500);
    const appliedCards = await page.locator('.job-card').count();
    expect(appliedCards).toBeGreaterThanOrEqual(1);

    // 3. Click Archive tab
    await page.click('[data-testid="status-tab-archive"]');
    await page.waitForTimeout(500);
    const archiveCards = await page.locator('.job-card').count();
    expect(archiveCards).toBeGreaterThanOrEqual(1);

    // 4. Click Opportunities tab (all)
    await page.click('[data-testid="status-tab-all"]');
    await page.waitForTimeout(500);
    const allCards = await page.locator('.job-card').count();
    expect(allCards).toBeGreaterThan(favoriteCards + appliedCards + archiveCards);
  });
});
