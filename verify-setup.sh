#!/bin/bash

# Testing Suite Setup Verification Script
# This script verifies that the testing environment is correctly configured

echo "🔍 Verifying Testing Suite Setup..."
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
passed=0
failed=0

# Check function
check() {
  local name="$1"
  local command="$2"

  if eval "$command" > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} $name"
    ((passed++))
  else
    echo -e "${RED}✗${NC} $name"
    ((failed++))
  fi
}

echo "📦 Checking Dependencies..."
check "Node.js installed" "node --version"
check "npm installed" "npm --version"
check "npx available" "npx --version"
echo ""

echo "📁 Checking Directory Structure..."
check "testing/ directory exists" "[ -d . ]"
check "integration/ directory exists" "[ -d integration ]"
check "e2e/ directory exists" "[ -d e2e ]"
check "node_modules/ installed" "[ -d node_modules ]"
echo ""

echo "📄 Checking Configuration Files..."
check "package.json exists" "[ -f package.json ]"
check "tsconfig.json exists" "[ -f tsconfig.json ]"
check "playwright.config.ts exists" "[ -f playwright.config.ts ]"
check ".env exists" "[ -f .env ]"
check ".env.example exists" "[ -f .env.example ]"
echo ""

echo "🧪 Checking Test Files..."
check "Integration tests exist" "[ -f integration/job-status-api.test.ts ]"
check "File persistence tests exist" "[ -f integration/file-persistence.test.ts ]"
check "Status transition tests exist" "[ -f integration/status-transitions.test.ts ]"
check "E2E favorite workflow exists" "[ -f e2e/favorite-workflow.spec.ts ]"
check "E2E apply workflow exists" "[ -f e2e/apply-workflow.spec.ts ]"
check "E2E archive workflow exists" "[ -f e2e/archive-workflow.spec.ts ]"
check "E2E status transitions exists" "[ -f e2e/status-transitions.spec.ts ]"
echo ""

echo "🛠️ Checking Test Helpers..."
check "API client exists" "[ -f integration/helpers/api-client.ts ]"
check "File helpers exist" "[ -f integration/helpers/file-helpers.ts ]"
check "Test data exists" "[ -f integration/helpers/test-data.ts ]"
check "E2E fixtures exist" "[ -f e2e/fixtures/auth.json ]"
echo ""

echo "🌐 Checking Servers..."
if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
  echo -e "${GREEN}✓${NC} Backend server running (http://localhost:5000)"
  ((passed++))
else
  echo -e "${RED}✗${NC} Backend server NOT running (http://localhost:5000)"
  echo -e "  ${YELLOW}→${NC} Start with: cd backend && python api.py"
  ((failed++))
fi

if curl -s http://localhost:5173/ > /dev/null 2>&1; then
  echo -e "${GREEN}✓${NC} Frontend server running (http://localhost:5173)"
  ((passed++))
else
  echo -e "${RED}✗${NC} Frontend server NOT running (http://localhost:5173)"
  echo -e "  ${YELLOW}→${NC} Start with: cd frontend && npm run dev"
  ((failed++))
fi
echo ""

echo "🎭 Checking Playwright..."
if command -v playwright > /dev/null 2>&1 || [ -f node_modules/.bin/playwright ]; then
  echo -e "${GREEN}✓${NC} Playwright CLI available"
  ((passed++))

  # Check if browsers are installed
  if npx playwright --version > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Playwright version: $(npx playwright --version)"
    ((passed++))
  fi
else
  echo -e "${RED}✗${NC} Playwright CLI not found"
  echo -e "  ${YELLOW}→${NC} Install with: npm install"
  ((failed++))
fi
echo ""

echo "📊 Checking Backend Output Directory..."
if [ -d ../backend/output ]; then
  echo -e "${GREEN}✓${NC} backend/output/ directory exists"
  ((passed++))

  if [ -f ../backend/output/job_tracking.json ]; then
    echo -e "${GREEN}✓${NC} job_tracking.json exists"
    ((passed++))
  else
    echo -e "${YELLOW}⚠${NC} job_tracking.json not found (will be created on first test)"
  fi

  if [ -f ../backend/output/job_applications.csv ]; then
    echo -e "${GREEN}✓${NC} job_applications.csv exists"
    ((passed++))
  else
    echo -e "${YELLOW}⚠${NC} job_applications.csv not found (will be created on first test)"
  fi
else
  echo -e "${RED}✗${NC} backend/output/ directory not found"
  echo -e "  ${YELLOW}→${NC} Create with: mkdir -p ../backend/output"
  ((failed++))
fi
echo ""

echo "================================================"
echo ""
echo "📈 Summary:"
echo -e "  ${GREEN}Passed:${NC} $passed checks"
echo -e "  ${RED}Failed:${NC} $failed checks"
echo ""

if [ $failed -eq 0 ]; then
  echo -e "${GREEN}✅ Setup verification PASSED!${NC}"
  echo ""
  echo "🚀 Ready to run tests:"
  echo "  npm run test:integration  # Integration tests"
  echo "  npm run test:e2e          # E2E tests"
  echo "  npm run test:all          # All tests"
  echo ""
  exit 0
else
  echo -e "${RED}❌ Setup verification FAILED!${NC}"
  echo ""
  echo "⚠️  Please fix the failed checks above before running tests."
  echo ""
  echo "Common fixes:"
  echo "  1. Install dependencies: npm install"
  echo "  2. Install Playwright browsers: npx playwright install"
  echo "  3. Start backend: cd backend && python api.py"
  echo "  4. Start frontend: cd frontend && npm run dev"
  echo "  5. Create output directory: mkdir -p ../backend/output"
  echo ""
  exit 1
fi
