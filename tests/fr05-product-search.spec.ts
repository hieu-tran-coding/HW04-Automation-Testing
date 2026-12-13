import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const testData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../test-data/fr05-product-search.json'), 'utf-8')
);

test.describe('FR-5: Product Listing and Search', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.annotations.push({ type: 'Run by', description: '23120044' });
    const productsLoaded = page.waitForResponse(
      (res) => res.url().includes('/api/products') && res.status() === 200
    );
    await page.goto(testData.baseUrl);
    await productsLoaded;
    await expect(page.locator('h1').first()).toBeVisible();
  });

  for (const tc of testData.searchCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page }) => {
      const searchInput = page.getByPlaceholder('Tìm kiếm...');
      const searchButton = page.getByRole('button', { name: 'Tìm' });

      if (tc.preQuery) {
        await searchInput.fill(tc.preQuery);
        await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/products')),
          searchButton.click(),
        ]);
      }

      if (tc.query !== '' || tc.preQuery !== undefined) {
        await searchInput.fill(tc.query);
        await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/products')),
          searchButton.click(),
        ]);
        await expect(searchInput).toHaveValue(tc.query);
        await expect(searchButton).toBeEnabled();
      }

      const productCards = page.locator('.grid > div');

      if (tc.expectedMinCount !== undefined && tc.expectedMinCount > 0) {
        await expect
          .poll(async () => await productCards.count(), { timeout: 5000 })
          .toBeGreaterThanOrEqual(tc.expectedMinCount);
      }

      if (tc.expectedProductNames) {
        const gridText = await page.locator('.grid').innerText();
        for (const name of tc.expectedProductNames) {
          expect(gridText).toContain(name);
        }
      }

      if (tc.expectEmptyState) {
        await expect(productCards).toHaveCount(0);
        // SRS: Empty search results must display an appropriate empty state message
        const bodyText = await page.locator('main').innerText();
        expect(bodyText.toLowerCase()).toMatch(/không tìm thấy|không có sản phẩm|trống/);
      }

      if (tc.expectNoCrash) {
        await expect(searchInput).toBeVisible();
        await expect(searchButton).toBeEnabled();
      }

      if (tc.expectSafeRender && tc.forbiddenSelector) {
        // SRS: Search keyword must be displayed safely (not rendered as HTML)
        await expect(page.getByText('Kết quả tìm kiếm cho:')).toBeVisible();
        await expect(page.locator(tc.forbiddenSelector)).toHaveCount(0);
      }

      if (tc.expectNoServerErrorHtml) {
        const errorBox = page.locator('.bg-red-100');
        await expect(errorBox).toHaveCount(0);
      }
    });
  }

  test(`${testData.srsComplianceCases[0].id}: ${testData.srsComplianceCases[0].title}`, async ({ page }) => {
    const h1Tags = page.locator('h1');
    await expect(h1Tags).toHaveCount(testData.srsComplianceCases[0].expectedH1Count);
  });

  test(`${testData.srsComplianceCases[1].id}: ${testData.srsComplianceCases[1].title}`, async ({ page }) => {
    const firstCard = page.locator('.grid > div').first();
    await expect(firstCard).toBeVisible();

    const img = firstCard.locator('img');
    const altText = await img.getAttribute('alt');
    expect(altText?.trim().length).toBeGreaterThan(0);

    const priceText = await firstCard.locator('p').innerText();
    expect(priceText).toContain(testData.srsComplianceCases[1].expectedCurrencySymbol);
  });
});
