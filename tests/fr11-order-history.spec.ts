import { test, expect, APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const testData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../test-data/fr11-order-history.json'), 'utf-8')
);

async function registerAndLoginUser(request: APIRequestContext, prefix: string) {
  const unique = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const email = `${prefix}_${unique}@eshop.com`;
  const password = 'User1234!';

  await request.post(`${testData.apiUrl}/register`, {
    data: { name: `User ${unique}`, email, password },
  });

  const loginRes = await request.post(`${testData.apiUrl}/login`, {
    data: { email, password },
  });
  const loginBody = await loginRes.json();
  return { email, password, token: loginBody.token as string };
}

async function loginAdmin(request: APIRequestContext) {
  const res = await request.post(`${testData.apiUrl}/login`, {
    data: { email: 'admin@eshop.com', password: 'Admin123!' },
  });
  const body = await res.json();
  return body.token as string;
}

async function createOrderWithStatus(
  request: APIRequestContext,
  userToken: string,
  adminToken: string,
  targetStatus: string,
  amount = 500000
) {
  const checkoutRes = await request.post(`${testData.apiUrl}/checkout`, {
    headers: { Authorization: `Bearer ${userToken}` },
    data: { total_amount: amount, shipping_address: '123 Test Street, HCM' },
  });
  const { orderId } = await checkoutRes.json();

  const transitions: Record<string, string[]> = {
    pending: [],
    confirmed: ['confirmed'],
    shipping: ['confirmed', 'shipping'],
    delivered: ['confirmed', 'shipping', 'delivered'],
    canceled: ['canceled'],
  };

  for (const nextStatus of transitions[targetStatus] || []) {
    await request.put(`${testData.apiUrl}/admin/orders/${orderId}/status`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { status: nextStatus },
    });
  }

  return orderId as number;
}

async function openProfileWithToken(page: import('@playwright/test').Page, token: string) {
  await page.goto(testData.webUrl);
  await page.evaluate((t) => localStorage.setItem('token', t), token);
  const ordersLoaded = page.waitForResponse(
    (res) => res.url().includes('/api/orders/my-orders') && res.status() === 200
  );
  await page.goto(`${testData.webUrl}/profile`);
  await ordersLoaded;
}

test.describe('FR-11: Order History View (User)', () => {
  test.beforeEach(async ({}, testInfo) => {
    testInfo.annotations.push({ type: 'Run by', description: '23120044' });
  });
  test('FR11-TC06: Unauthenticated user cannot view order history', async ({ page }) => {
    await page.goto(`${testData.webUrl}/profile`);
    await expect(page.getByText(testData.unauthMessage)).toBeVisible();
    await expect(page.locator('table')).toHaveCount(0);
  });

  test('FR11-TC07: User with no orders sees empty order history message', async ({ page, request }) => {
    const user = await registerAndLoginUser(request, 'fr11_empty');
    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), user.token);
    await page.goto(`${testData.webUrl}/profile`);

    await expect(page.getByRole('heading', { name: 'Lịch sử đơn hàng' })).toBeVisible();
    await expect(page.getByText(testData.emptyMessage)).toBeVisible();
  });

  test('FR11-TC08: Order history table displays all required columns and formatted fields', async ({ page, request }) => {
    const user = await registerAndLoginUser(request, 'fr11_cols');
    const adminToken = await loginAdmin(request);
    const orderId = await createOrderWithStatus(request, user.token, adminToken, 'pending', 750000);

    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), user.token);
    await page.goto(`${testData.webUrl}/profile`);

    const headers = page.locator('table thead th');
    await expect(headers).toHaveCount(testData.tableHeaders.length);
    for (let i = 0; i < testData.tableHeaders.length; i++) {
      await expect(headers.nth(i)).toHaveText(testData.tableHeaders[i]);
    }

    const row = page.locator('table tbody tr').first();
    await expect(row).toContainText(`#${orderId}`);
    await expect(row).toContainText('₫');
  });

  for (const tc of testData.statusCases) {
    test(`${tc.id}: Status "${tc.status}" displays "${tc.expectedLabel}" with correct badge and cancel permission`, async ({
      page,
      request,
    }) => {
      const user = await registerAndLoginUser(request, `fr11_${tc.status}`);
      const adminToken = await loginAdmin(request);
      const orderId = await createOrderWithStatus(request, user.token, adminToken, tc.status, 300000);

      await page.goto(testData.webUrl);
      await page.evaluate((t) => localStorage.setItem('token', t), user.token);
      await page.goto(`${testData.webUrl}/profile`);

      const row = page.locator('table tbody tr', { hasText: `#${orderId}` });
      await expect(row).toBeVisible();

      const statusBadge = row.locator('span').first();
      await expect(statusBadge).toHaveText(tc.expectedLabel);
      await expect(statusBadge).toHaveClass(new RegExp(tc.expectedBadgeClass));

      const cancelButton = row.getByRole('button', { name: 'Hủy đơn' });
      if (tc.userCanCancel) {
        await expect(cancelButton).toBeVisible();
      } else {
        await expect(cancelButton).toHaveCount(0);
      }
    });
  }

  test('FR11-TC09: User can cancel a pending order and status updates to Đã hủy', async ({ page, request }) => {
    const user = await registerAndLoginUser(request, 'fr11_cancel');
    const adminToken = await loginAdmin(request);
    const orderId = await createOrderWithStatus(request, user.token, adminToken, 'pending', 400000);

    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), user.token);
    await page.goto(`${testData.webUrl}/profile`);

    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Hủy đơn thành công');
      await dialog.accept();
    });

    const row = page.locator('table tbody tr', { hasText: `#${orderId}` });
    await row.getByRole('button', { name: 'Hủy đơn' }).click();

    await expect(row.locator('span').first()).toHaveText('Đã hủy');
    await expect(row.getByRole('button', { name: 'Hủy đơn' })).toHaveCount(0);
  });

  test('FR11-TC10: User isolation - User A cannot see User B orders', async ({ page, request }) => {
    const userA = await registerAndLoginUser(request, 'fr11_userA');
    const userB = await registerAndLoginUser(request, 'fr11_userB');
    const adminToken = await loginAdmin(request);

    const orderB = await createOrderWithStatus(request, userB.token, adminToken, 'pending', 900000);
    await createOrderWithStatus(request, userA.token, adminToken, 'pending', 100000);

    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), userA.token);
    await page.goto(`${testData.webUrl}/profile`);

    const tableText = await page.locator('table tbody').innerText();
    expect(tableText).not.toContain(`#${orderB}`);
  });

  test('FR11-TC11: Multiple orders are listed in descending order by ID', async ({ page, request }) => {
    const user = await registerAndLoginUser(request, 'fr11_multi');
    const adminToken = await loginAdmin(request);

    const id1 = await createOrderWithStatus(request, user.token, adminToken, 'pending', 100000);
    const id2 = await createOrderWithStatus(request, user.token, adminToken, 'confirmed', 200000);

    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), user.token);
    await page.goto(`${testData.webUrl}/profile`);

    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText(`#${id2}`);
    await expect(rows.nth(1)).toContainText(`#${id1}`);
  });

  test('FR11-TC12: Order date is displayed in valid readable format', async ({ page, request }) => {
    const user = await registerAndLoginUser(request, 'fr11_date');
    const adminToken = await loginAdmin(request);
    const orderId = await createOrderWithStatus(request, user.token, adminToken, 'pending', 250000);

    await page.goto(testData.webUrl);
    await page.evaluate((t) => localStorage.setItem('token', t), user.token);
    await page.goto(`${testData.webUrl}/profile`);

    const dateCell = page.locator('table tbody tr', { hasText: `#${orderId}` }).locator('td').nth(1);
    const dateText = await dateCell.innerText();
    expect(dateText.trim().length).toBeGreaterThan(4);
    expect(dateText).not.toContain('Invalid Date');
  });
});
