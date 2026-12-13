import { test, expect, APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const testData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../test-data/fr13-admin-dashboard.json'), 'utf-8')
);

async function getAdminToken(request: APIRequestContext) {
  const res = await request.post(`${testData.apiUrl}/login`, {
    data: testData.adminCredentials,
  });
  const body = await res.json();
  return body.token as string;
}

async function getUserToken(request: APIRequestContext) {
  const res = await request.post(`${testData.apiUrl}/login`, {
    data: testData.nonAdminCredentials,
  });
  const body = await res.json();
  return body.token as string;
}

async function openAuthenticatedDashboard(page: import('@playwright/test').Page, adminToken: string) {
  await page.goto(testData.adminUrl);
  await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
  const ordersLoaded = page.waitForResponse(
    (res) => res.url().includes('/api/admin/orders') && res.status() === 200
  );
  await page.reload();
  await ordersLoaded;
}

test.describe('FR-13: Admin Dashboard', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Run by', description: '23120044' });
  });
  for (const tc of testData.invalidLoginCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page }) => {
      await page.goto(testData.adminUrl);

      page.once('dialog', async (dialog) => {
        expect(dialog.message()).toContain(tc.expectedAlert);
        await dialog.accept();
      });

      await page.getByPlaceholder('Email').fill(tc.email);
      await page.getByPlaceholder('Password').fill(tc.password);
      await page.getByRole('button', { name: 'Login' }).click();

      await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
    });
  }

  test('FR13-TC07: Admin login succeeds and lands on Dashboard tab by default', async ({ page }) => {
    await page.goto(testData.adminUrl);
    await page.getByPlaceholder('Email').fill(testData.adminCredentials.email);
    await page.getByPlaceholder('Password').fill(testData.adminCredentials.password);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Tổng doanh thu (Delivered)')).toBeVisible();
    await expect(page.getByText('Tổng số đơn hàng')).toBeVisible();
  });

  test('FR13-TC08: Dashboard total order count matches actual orders from API', async ({ page, request }) => {
    const adminToken = await getAdminToken(request);
    const ordersRes = await request.get(`${testData.apiUrl}/admin/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const orders = await ordersRes.json();

    await page.goto(testData.adminUrl);
    await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
    const ordersLoaded = page.waitForResponse(
      (res) => res.url().includes('/api/admin/orders') && res.status() === 200
    );
    await page.reload();
    await ordersLoaded;

    const totalOrdersCard = page.locator('div.bg-white', { hasText: 'Tổng số đơn hàng' });
    await expect(totalOrdersCard.locator('p')).toHaveText(String(orders.length));
  });

  for (const scenario of testData.revenueScenarios) {
    test(`${scenario.id}: ${scenario.title}`, async ({ page, request }) => {
      const adminToken = await getAdminToken(request);
      const userToken = await getUserToken(request);

      // Create non-delivered orders
      for (const amt of scenario.nonDeliveredAmounts) {
        await request.post(`${testData.apiUrl}/checkout`, {
          headers: { Authorization: `Bearer ${userToken}` },
          data: { total_amount: amt, shipping_address: 'Dashboard Test Address' },
        });
      }

      // Create delivered orders
      for (const amt of scenario.deliveredAmounts) {
        const res = await request.post(`${testData.apiUrl}/checkout`, {
          headers: { Authorization: `Bearer ${userToken}` },
          data: { total_amount: amt, shipping_address: 'Dashboard Delivered Address' },
        });
        const { orderId } = await res.json();
        for (const st of ['confirmed', 'shipping', 'delivered']) {
          await request.put(`${testData.apiUrl}/admin/orders/${orderId}/status`, {
            headers: { Authorization: `Bearer ${adminToken}` },
            data: { status: st },
          });
        }
      }

      // Calculate expected total revenue from all delivered orders currently in DB
      const ordersRes = await request.get(`${testData.apiUrl}/admin/orders`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const allOrders: Array<{ status: string; total_amount: number }> = await ordersRes.json();
      const expectedRevenue = allOrders
        .filter((o) => o.status === 'delivered')
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

      await page.goto(testData.adminUrl);
      await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
      const ordersLoaded = page.waitForResponse(
        (res) => res.url().includes('/api/admin/orders') && res.status() === 200
      );
      await page.reload();
      await ordersLoaded;

      const revenueCard = page.locator('div.bg-white', { hasText: 'Tổng doanh thu (Delivered)' });
      await expect(revenueCard).toBeVisible();
      const displayedText = await revenueCard.locator('p').innerText();
      const numericDisplayed = Number(displayedText.replace(/[^\d]/g, ''));

      expect(numericDisplayed).toBe(expectedRevenue);
    });
  }

  test('FR13-TC09: Dashboard remains accessible after switching between sidebar tabs', async ({ page, request }) => {
    const adminToken = await getAdminToken(request);
    await page.goto(testData.adminUrl);
    await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
    await page.reload();

    await page.getByText('Danh mục', { exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Quản lý Danh mục' })).toBeVisible();

    await page.getByText('Dashboard', { exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('FR13-TC10: Dashboard revenue card displays formatted currency with ₫ symbol', async ({ page, request }) => {
    const adminToken = await getAdminToken(request);
    await page.goto(testData.adminUrl);
    await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
    await page.reload();

    const revenueCard = page.locator('div.bg-white', { hasText: 'Tổng doanh thu (Delivered)' });
    await expect(revenueCard.locator('p')).toContainText('₫');
  });

  test('FR13-TC11: Unauthenticated access to admin orders API returns 401/403', async ({ request }) => {
    const res = await request.get(`${testData.apiUrl}/admin/orders`);
    expect([401, 403]).toContain(res.status());
  });

  test('FR13-TC12: Admin logout clears session and returns to Admin Login', async ({ page, request }) => {
    const adminToken = await getAdminToken(request);
    await page.goto(testData.adminUrl);
    await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
    await page.reload();

    await page.getByText('Đăng xuất').click();
    await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();

    const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
    expect(storedToken).toBeNull();
  });
});
