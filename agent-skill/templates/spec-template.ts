import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// Replace with the feature's external JSON data file
const DATA_FILE = '../test-data/<feature-slug>.json';
const testData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, DATA_FILE), 'utf-8')
);

const STUDENT_ID = process.env.STUDENT_ID || '23120044';

async function waitForApiAndLoad(page: Page, url: string, apiSubstring: string) {
  const apiResponse = page.waitForResponse(
    (res) => res.url().includes(apiSubstring) && res.status() === 200
  );
  await page.goto(url);
  await apiResponse;
}

test.describe('<Feature Name>', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Run by', description: STUDENT_ID });
    await waitForApiAndLoad(page, testData.baseUrl, '/api/');
  });

  for (const tc of testData.cases ?? []) {
    test(`${tc.id}: ${tc.title}`, async ({ page }) => {
      // 1. Arrange & Act using tc inputs from external JSON
      // 2. Assert using >= 3 distinct assertion patterns (Visibility/Text, Structure, Value)
      await expect(page.locator('body')).toBeVisible();
    });
  }
});
