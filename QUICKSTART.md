# Quick Start Guide

## 🚀 Get Started in 3 Minutes

### Step 1: Start Servers (Required!)

**Terminal 1 - Backend**:
```bash
cd backend
python api.py
# Wait for: "Running on http://localhost:5000"
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
# Wait for: "Local: http://localhost:5173"
```

### Step 2: Run Tests

**Terminal 3 - Tests**:
```bash
cd testing

# Option A: Run integration tests (fast, ~30 seconds)
npm run test:integration

# Option B: Run E2E tests (slower, ~2 minutes)
npm run test:e2e

# Option C: Run all tests
npm run test:all
```

### Step 3: View Results

**For E2E tests**:
```bash
npm run report
# Opens HTML report with screenshots, videos, traces
```

---

## ✅ What You'll See

### Integration Tests
```
✔ Job Status API Integration Tests
  ✔ Update Status to Favorite
    ✔ should mark job as favorite (542ms)
    ✔ should update favorite with notes (234ms)
  ✔ Update Status to Applied
    ✔ should mark job as applied with details (412ms)
  ...

✔ File Persistence Integration Tests
  ✔ job_tracking.json Updates
    ✔ should create entry in job_tracking.json when favoriting (634ms)
  ...

✔ Status Transitions Integration Tests
  ✔ should transition: all → favorite → applied (1.2s)
  ...

Total: 15 tests | 15 passed | 0 failed
```

### E2E Tests
```
Running 10 tests using 3 workers

✓ [chromium] › favorite-workflow.spec.ts:11:3 › Favorite Job Workflow › should add job to favorites (3.2s)
✓ [chromium] › favorite-workflow.spec.ts:34:3 › Favorite Job Workflow › should update favorite notes (2.8s)
✓ [chromium] › apply-workflow.spec.ts:11:3 › Apply to Job Workflow › should mark job as applied with full details (4.1s)
...

10 passed (42.3s)
```

---

## 🎯 Test What You Want

### Run Specific Tests

```bash
# Single integration test file
npm run test:integration integration/job-status-api.test.ts

# Single E2E test file
npx playwright test e2e/favorite-workflow.spec.ts

# Single test by name
npx playwright test -g "should add job to favorites"
```

### Debug Mode

```bash
# E2E debug (opens Playwright Inspector)
npm run test:e2e:debug

# E2E with visible browser
npm run test:headed

# E2E with UI mode (interactive)
npm run test:e2e:ui
```

---

## 📊 Test Coverage

### What's Tested?

✅ **API Endpoints**
- PUT /api/jobs/{job_key}/status (all status updates)
- GET /api/jobs/status/counts

✅ **File Operations**
- job_tracking.json (create, read, update, delete)
- job_applications.csv (export on applied/archive)

✅ **User Workflows**
- Add/update/remove favorites
- Mark as applied with details
- Archive with reason
- Status transitions (favorite → applied, etc.)

✅ **UI Components**
- Job tracking buttons
- Form modals (Favorite, Application, Archive)
- Toast notifications
- Status filtering tabs

---

## ❌ Troubleshooting

### Tests Fail Immediately?

**Check servers are running**:
```bash
# Backend health check
curl http://localhost:5000/api/health
# Should return: {"status": "ok"}

# Frontend check
curl http://localhost:5173/
# Should return HTML
```

### Port Already in Use?

```bash
# Find what's using the port
lsof -i :5000   # Backend
lsof -i :5173   # Frontend

# Kill process
kill -9 <PID>
```

### Authentication Errors?

**Default test credentials**:
- Username: `admin`
- Password: `admin123`

Make sure these exist in your backend!

### File Not Found Errors?

```bash
# Ensure output directory exists
ls -la backend/output/

# If missing, create it
mkdir -p backend/output
```

---

## 🎓 Learn More

- Full documentation: `README.md`
- Integration test helpers: `integration/helpers/`
- E2E test examples: `e2e/*.spec.ts`
- Playwright docs: https://playwright.dev/

---

## 🎉 Success Criteria

**All tests passing means**:
✅ Backend API endpoints working correctly
✅ File persistence (JSON, CSV) functioning
✅ Frontend UI components rendering
✅ Forms submitting successfully
✅ Status transitions working end-to-end
✅ Toast notifications appearing
✅ Tab filtering working

**You're ready to ship!** 🚀
