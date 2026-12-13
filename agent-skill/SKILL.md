---
name: eshop-playwright-automation
description: Reusable workflow for generating, reviewing, and maintaining data-driven, multi-browser Playwright automation suites on web applications (applied to EShop SUT).
---

# EShop Playwright Automation Skill

This skill standardizes the end-to-end workflow for creating and maintaining **data-driven, multi-browser Playwright test suites** with human review and defect triage.

## Prerequisites
- Node.js >= 18 and `@playwright/test` installed with `chromium`, `firefox`, and `webkit`.
- SUT backend and frontend servers running locally (or reachable via `baseUrl`).
- `STUDENT_ID` configured in `playwright.config.ts` metadata (`Run by: {StudentID}` + ISO timestamp).

## Step-by-Step Workflow

### Step 1: Analyze Feature Specification & SUT Implementation
1. Read the feature's functional requirements (SRS) and list all acceptance criteria, validation rules, error states, and security constraints (e.g., XSS, authz).
2. Inspect the target frontend component(s) and backend API endpoints to identify:
   - Stable locators (`getByRole`, `getByPlaceholder`, `getByText`, CSS/table selectors).
   - Asynchronous network requests (e.g., `GET /api/products`, `GET /api/orders/my-orders`, `GET /api/admin/orders`) that must complete before assertions run.

### Step 2: Design External Data-Driven Test Cases
1. Create `test-data/<feature-slug>.json` (or `.csv`). **Never hardcode test case arrays inline in `.spec.ts`.**
2. Include **at least 12 test cases** covering:
   - **Positive cases:** core happy paths, formatting, sorting, filtering.
   - **Negative cases:** invalid inputs, unauthorized access, disallowed state transitions, security payloads (XSS/SQLi).
   - **Edge cases:** empty state, whitespace, special characters, boundary values.

### Step 3: Generate Playwright Spec Using Deterministic Patterns
1. Use `templates/spec-template.ts` as the base structure for `tests/<feature-slug>.spec.ts`.
2. Attach attribution annotation in `test.beforeEach`:
   ```ts
   testInfo.annotations.push({ type: 'Run by', description: studentId });
   ```
3. Enforce **at least 3 distinct assertion patterns**:
   - **Visibility & Text:** `toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveValue()`
   - **Structure & Attributes:** `toHaveCount()`, `toHaveClass()`, `toBeEnabled()`
   - **Value & Numeric/Regex:** `toBe()`, `toContain()`, `toBeGreaterThanOrEqual()`, `toMatch()`, `not.toContain()`
4. **Avoid flaky `waitForTimeout` calls:** Synchronize on API responses with `page.waitForResponse(...)` and use `expect.poll(...)` for async DOM updates across Chromium, Firefox, and WebKit.

### Step 4: Execute Multi-Browser Suite & Perform Human Review
1. Run the suite across all 3 browsers:
   ```powershell
   npx.cmd playwright test tests/<feature-slug>.spec.ts
   ```
2. Inspect failures carefully to classify:
   - **Script defect** (race condition, weak selector, missing precondition wait) -> fix the script and commit the fix.
   - **Genuine SUT defect** (consistent failure across all 3 browsers matching an SRS violation) -> document in `docs/BUG_REPORT.md` and log a GitHub Issue with the failure screenshot from `test-results/`.

### Step 5: Verify HTML Report & Git History
1. Open the generated HTML report (`npx.cmd playwright show-report reports/playwright-html`) and confirm `"Run by: {StudentID}"` and ISO timestamp are present.
2. Commit test-script changes incrementally so Git history documents both initial generation and human-review fixes.
