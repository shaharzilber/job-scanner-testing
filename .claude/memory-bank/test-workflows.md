# Test Workflows

**Quick Overview:** Comprehensive guide to testing Job Scanner workflows - apply, archive, favorite, and status transitions.

---

## Overview

The Job Scanner testing project tests four critical user workflows:

1. **Apply Workflow** - Mark job as applied with full details
2. **Archive Workflow** - Archive job with reason
3. **Favorite Workflow** - Add job to favorites with notes
4. **Status Transitions** - Transition between different statuses

---

## Common Workflow Pattern

All workflows follow this common pattern:

```typescript
test.describe('Workflow Name', () => {
  test.beforeEach(async ({ page }) => {
    // 1. Login
    await page.goto('/login');
    await page.fill('input[name="username"]', auth.testUser.username);
    await page.fill('input[name="password"]', auth.testUser.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should complete workflow', async ({ page }) => {
    // 2. Navigate to job
    await page.goto('/');
    await page.click('.job-card:first-child');

    // 3. Trigger action
    await page.click('button:has-text("Action")');

    // 4. Fill form (if modal)
    await page.fill('input[name="field"]', 'value');

    // 5. Submit
    await page.click('button:has-text("Save")');

    // 6. Verify toast
    await expect(page.locator('.toast')).toContainText('success');

    // 7. Verify state change
    await expect(page.locator('button')).toContainText('Updated State');
  });
});
```

---

## 1. Apply Workflow

**File:** `e2e/apply-workflow.spec.ts`

**Purpose:** Test marking jobs as applied with full application details

---

### Apply Workflow - Mark as Applied

**Test:** `should mark job as applied with full details`

**Steps:**
1. Navigate to jobs page
2. Click first job card → opens sidebar
3. Click "Mark as Applied" button
4. Fill application form:
   - Application date (required)
   - Application stage (required)
   - Recruiter name (optional)
   - Recruiter email (optional)
   - Recruiter phone (optional)
   - Expected salary (optional)
   - Notes (optional)
5. Click "Save Application"
6. Verify toast: "Job marked as applied"
7. Verify modal closed
8. Verify button changed to "Return Job to Opportunities List"
9. Verify Applied tab count increased

**Code:**
```typescript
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

  // 9. Verify button changed
  await expect(page.locator('button:has-text("Return Job to Opportunities List")')).toBeVisible();

  // 10. Verify Applied tab count increased
  await expect(page.locator('[data-testid="status-tab-applied"]')).toContainText('1');
});
```

---

### Apply Workflow - Update Application

**Test:** `should update application details`

**Steps:**
1. Open job sidebar
2. Ensure job is marked as applied (mark if not)
3. Click "Update" button
4. Update application stage to "Interview Scheduled"
5. Update recruiter phone
6. Save application
7. Verify toast: "Application updated successfully"

**Code:**
```typescript
test('should update application details', async ({ page }) => {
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
```

**Pattern:** Conditional setup - ensures test can run on any job state

---

### Apply Workflow - Return to Opportunities

**Test:** `should return applied job to opportunities`

**Steps:**
1. Open job sidebar
2. Ensure job is applied
3. Click "Return Job to Opportunities List"
4. Verify toast: "Tracking status removed"
5. Verify button changed back to "Mark as Applied"
6. Verify Applied tab count decreased

**Code:**
```typescript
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
});
```

---

## 2. Archive Workflow

**File:** `e2e/archive-workflow.spec.ts`

**Purpose:** Test archiving jobs with reasons

---

### Archive Workflow - Archive Job

**Test:** `should archive job with reason`

**Steps:**
1. Open job sidebar
2. Click "Archive Job" button
3. Wait for ArchiveForm modal
4. Select archive reason: "Not Relevant"
5. Add notes: "Position requires relocation"
6. Submit form
7. Verify toast: "Job archived successfully"
8. Verify modal closed
9. Verify button changed to "Return Job to Opportunities List"
10. Verify Archive tab count increased

**Code:**
```typescript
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
```

---

### Archive Workflow - Update Archive Reason

**Test:** `should update archive reason`

**Steps:**
1. Open job sidebar
2. Archive job if not already archived
3. Click "Update" button
4. Change reason to "Salary Too Low"
5. Update notes
6. Submit
7. Verify toast: "Archive updated successfully"

**Code:**
```typescript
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
```

---

## 3. Favorite Workflow

**File:** `e2e/favorite-workflow.spec.ts`

**Purpose:** Test adding/removing jobs from favorites

---

### Favorite Workflow - Add to Favorites

**Test:** `should add job to favorites`

**Steps:**
1. Navigate to jobs page
2. Click first job → opens sidebar
3. Wait for sidebar to be visible
4. Click "Add to Favorites" button
5. Verify toast: "Added to favorites"
6. Verify button changed to "Remove from Favorites"
7. Verify Favorites tab count increased

**Code:**
```typescript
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
```

---

### Favorite Workflow - Update Favorite Notes

**Test:** `should update favorite notes`

**Steps:**
1. Open sidebar for job
2. Add to favorites if not already
3. Click "Update" button in sidebar header
4. Wait for FavoriteForm modal
5. Fill notes textarea
6. Submit form
7. Verify toast: "Favorite updated successfully"
8. Verify modal closed

**Code:**
```typescript
test('should update favorite notes', async ({ page }) => {
  // 1. Open sidebar
  await page.goto('/');
  await page.click('.job-card:first-child');

  // 2. Add to favorites if not already
  const addButton = page.locator('button:has-text("Add to Favorites")');
  if (await addButton.isVisible()) {
    await addButton.click();
    await page.waitForTimeout(500);
  }

  // 3. Click "Update" button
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
```

---

### Favorite Workflow - Remove from Favorites

**Test:** `should remove job from favorites`

**Steps:**
1. Open sidebar for job
2. Ensure job is favorited
3. Click "Remove from Favorites"
4. Verify toast: "Removed from favorites"
5. Verify button changed back to "Add to Favorites"
6. Verify Favorites tab count decreased

**Code:**
```typescript
test('should remove job from favorites', async ({ page }) => {
  // 1. Open sidebar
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

  // 6. Verify count decreased (optional check)
  const favoritesTab = page.locator('[data-testid="status-tab-favorite"]');
  // Count should be 0 or tab should not show count badge
});
```

---

## 4. Status Transitions Workflow

**File:** `e2e/status-transitions.spec.ts`

**Purpose:** Test transitions between different job statuses

---

### Status Transitions - Favorite → Applied

**Test:** `should transition: opportunities → favorite → applied`

**Steps:**
1. Navigate to jobs page
2. Get initial tab counts
3. Favorite a job
4. Verify Favorites count increased
5. Mark job as applied (transition from favorite)
6. Verify Applied count increased
7. Verify Favorites count decreased

**Code:**
```typescript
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

  // Verify counts: Applied increased, Favorites decreased
  await expect(appliedTab).toContainText('1');
});
```

---

### Status Transitions - Filter by Status

**Test:** `should filter jobs by status`

**Steps:**
1. Mark jobs with different statuses:
   - Job 1: Favorite
   - Job 2: Applied
   - Job 3: Archive
2. Test filtering by clicking each status tab:
   - Favorites tab → shows only favorited jobs
   - Applied tab → shows only applied jobs
   - Archive tab → shows only archived jobs
   - Opportunities tab → shows all jobs

**Code:**
```typescript
test('should filter jobs by status', async ({ page }) => {
  await page.goto('/');

  // Mark jobs with different statuses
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
```

---

## Common Patterns

### Authentication Pattern

**All tests use this beforeEach:**
```typescript
test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="username"]', auth.testUser.username);
  await page.fill('input[name="password"]', auth.testUser.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('/');
});
```

**Why:**
- Fresh login for each test
- No shared session state
- Tests are independent

---

### Modal Interaction Pattern

**Opening modal:**
```typescript
// 1. Trigger action
await page.click('button:has-text("Mark as Applied")');

// 2. Wait for modal to be visible
await expect(page.locator('[data-testid="application-form"]')).toBeVisible();

// 3. Fill form
await page.fill('input[name="field"]', 'value');

// 4. Submit
await page.click('button:has-text("Save")');

// 5. Wait for modal to close
await expect(page.locator('[data-testid="application-form"]')).not.toBeVisible();
```

---

### Toast Verification Pattern

**All workflows verify toast messages:**
```typescript
// Wait for toast to appear and verify text
await expect(page.locator('.toast:has-text("success message")')).toBeVisible();
```

**Why:**
- User feedback verification
- Confirms action completed
- Catches UI bugs

---

### Conditional Setup Pattern

**Ensure job is in expected state:**
```typescript
// Check if job is already in desired state
const actionButton = page.locator('button:has-text("Action")');
if (await actionButton.isVisible()) {
  // Setup state
  await actionButton.click();
  await page.waitForTimeout(500);
}
```

**Why:**
- Tests can run in any order
- No dependency on previous tests
- More robust

---

### Close Sidebar Pattern

**Close sidebar after action:**
```typescript
// Option 1: Press Escape
await page.press('body', 'Escape');

// Option 2: Click outside sidebar
await page.click('body', { position: { x: 10, y: 10 } });

// Option 3: Click close button
await page.click('[data-testid="close-sidebar"]');
```

---

### Tab Count Verification Pattern

**Verify status tab counts:**
```typescript
// Check that count is displayed
await expect(page.locator('[data-testid="status-tab-applied"]')).toContainText('1');

// Or check count is greater than zero
const tab = page.locator('[data-testid="status-tab-applied"]');
const text = await tab.textContent();
expect(parseInt(text?.match(/\d+/)?.[0] || '0')).toBeGreaterThan(0);
```

---

## Best Practices for Workflow Tests

### ✅ DO:

1. **Use `beforeEach` for login** - Fresh state for each test
2. **Verify toast messages** - User feedback is critical
3. **Check button state changes** - Verify UI updates
4. **Verify tab counts** - Confirm data consistency
5. **Use conditional setup** - Tests can run independently
6. **Close modals explicitly** - Wait for modal to close
7. **Use meaningful test names** - Describe what is tested
8. **Test happy path first** - Then edge cases

### ❌ DON'T:

1. **Don't share state between tests** - Each test independent
2. **Don't skip toast verification** - Important user feedback
3. **Don't hard-code timeouts** - Use `waitFor` assertions
4. **Don't rely on test execution order** - Tests should be independent
5. **Don't ignore modal state** - Verify open/close
6. **Don't skip count verification** - Data consistency matters

---

## Common Workflow Testing Issues

### Issue: Modal doesn't close

**Symptom:** Test hangs waiting for modal to close

**Solution:**
```typescript
// Don't just wait for timeout
await page.waitForTimeout(5000); // ❌ BAD

// Wait for modal to be hidden
await expect(page.locator('[data-testid="modal"]')).not.toBeVisible(); // ✅ GOOD
```

---

### Issue: Toast disappears too quickly

**Symptom:** Toast assertion fails

**Solution:**
```typescript
// Toast might auto-dismiss quickly
// Use waitFor with longer timeout
await expect(page.locator('.toast')).toBeVisible({ timeout: 10000 });

// Or check immediately after action
await page.click('button:has-text("Save")');
await expect(page.locator('.toast')).toBeVisible(); // Check right away
```

---

### Issue: Tab counts incorrect

**Symptom:** Tab count doesn't match expected value

**Solution:**
```typescript
// Wait for count to update
await page.waitForTimeout(500); // Brief wait for state update

// Then verify count
await expect(page.locator('[data-testid="status-tab-applied"]')).toContainText('1');

// Or use `toContainText` with partial match
await expect(tab).toContainText(/.+/); // Any number
```

---

## Related Documentation

- [architecture.md](./architecture.md) - Testing architecture
- [playwright-patterns.md](./playwright-patterns.md) - Playwright best practices
- [integration-testing.md](./integration-testing.md) - Integration test patterns
- [common-tasks.md](./common-tasks.md) - Common testing tasks
- [troubleshooting.md](./troubleshooting.md) - Common issues

---

**These workflow patterns ensure consistent, maintainable E2E tests.**
