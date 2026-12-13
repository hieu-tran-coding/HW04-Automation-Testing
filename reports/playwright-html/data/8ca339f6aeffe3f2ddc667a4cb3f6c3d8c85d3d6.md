# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr13-admin-dashboard.spec.ts >> FR-13: Admin Dashboard >> FR13-TC06: Revenue equals exact sum of multiple delivered orders
- Location: tests\fr13-admin-dashboard.spec.ts:87:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 8050000
Received: 16100000
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]:
    - heading "EShop Admin" [level=1] [ref=f1e5]
    - list [ref=f1e6]:
      - listitem [ref=f1e7] [cursor=pointer]: Dashboard
      - listitem [ref=f1e8] [cursor=pointer]: Danh mục
      - listitem [ref=f1e9] [cursor=pointer]: Sản phẩm
      - listitem [ref=f1e10] [cursor=pointer]: Mã Giảm Giá
      - listitem [ref=f1e11] [cursor=pointer]: Đơn hàng
      - listitem [ref=f1e12] [cursor=pointer]: Người dùng
      - listitem [ref=f1e13] [cursor=pointer]: Đăng xuất
  - generic [ref=f1e15]:
    - heading "Dashboard" [level=2] [ref=f1e16]
    - generic [ref=f1e17]:
      - generic [ref=f1e18]:
        - heading "Tổng doanh thu (Delivered)" [level=3] [ref=f1e19]
        - paragraph [ref=f1e20]: 16,100,000 ₫
      - generic [ref=f1e21]:
        - heading "Tổng số đơn hàng" [level=3] [ref=f1e22]
        - paragraph [ref=f1e23]: "126"
```

# Test source

```ts
  31  |   await page.reload();
  32  |   await ordersLoaded;
  33  | }
  34  | 
  35  | test.describe('FR-13: Admin Dashboard', () => {
  36  |   test.beforeEach(async ({}, testInfo) => {
  37  |     testInfo.annotations.push({ type: 'Run by', description: '23120044' });
  38  |   });
  39  |   for (const tc of testData.invalidLoginCases) {
  40  |     test(`${tc.id}: ${tc.title}`, async ({ page }) => {
  41  |       await page.goto(testData.adminUrl);
  42  | 
  43  |       page.once('dialog', async (dialog) => {
  44  |         expect(dialog.message()).toContain(tc.expectedAlert);
  45  |         await dialog.accept();
  46  |       });
  47  | 
  48  |       await page.getByPlaceholder('Email').fill(tc.email);
  49  |       await page.getByPlaceholder('Password').fill(tc.password);
  50  |       await page.getByRole('button', { name: 'Login' }).click();
  51  | 
  52  |       await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
  53  |     });
  54  |   }
  55  | 
  56  |   test('FR13-TC07: Admin login succeeds and lands on Dashboard tab by default', async ({ page }) => {
  57  |     await page.goto(testData.adminUrl);
  58  |     await page.getByPlaceholder('Email').fill(testData.adminCredentials.email);
  59  |     await page.getByPlaceholder('Password').fill(testData.adminCredentials.password);
  60  |     await page.getByRole('button', { name: 'Login' }).click();
  61  | 
  62  |     await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  63  |     await expect(page.getByText('Tổng doanh thu (Delivered)')).toBeVisible();
  64  |     await expect(page.getByText('Tổng số đơn hàng')).toBeVisible();
  65  |   });
  66  | 
  67  |   test('FR13-TC08: Dashboard total order count matches actual orders from API', async ({ page, request }) => {
  68  |     const adminToken = await getAdminToken(request);
  69  |     const ordersRes = await request.get(`${testData.apiUrl}/admin/orders`, {
  70  |       headers: { Authorization: `Bearer ${adminToken}` },
  71  |     });
  72  |     const orders = await ordersRes.json();
  73  | 
  74  |     await page.goto(testData.adminUrl);
  75  |     await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
  76  |     const ordersLoaded = page.waitForResponse(
  77  |       (res) => res.url().includes('/api/admin/orders') && res.status() === 200
  78  |     );
  79  |     await page.reload();
  80  |     await ordersLoaded;
  81  | 
  82  |     const totalOrdersCard = page.locator('div.bg-white', { hasText: 'Tổng số đơn hàng' });
  83  |     await expect(totalOrdersCard.locator('p')).toHaveText(String(orders.length));
  84  |   });
  85  | 
  86  |   for (const scenario of testData.revenueScenarios) {
  87  |     test(`${scenario.id}: ${scenario.title}`, async ({ page, request }) => {
  88  |       const adminToken = await getAdminToken(request);
  89  |       const userToken = await getUserToken(request);
  90  | 
  91  |       // Create non-delivered orders
  92  |       for (const amt of scenario.nonDeliveredAmounts) {
  93  |         await request.post(`${testData.apiUrl}/checkout`, {
  94  |           headers: { Authorization: `Bearer ${userToken}` },
  95  |           data: { total_amount: amt, shipping_address: 'Dashboard Test Address' },
  96  |         });
  97  |       }
  98  | 
  99  |       // Create delivered orders
  100 |       for (const amt of scenario.deliveredAmounts) {
  101 |         const res = await request.post(`${testData.apiUrl}/checkout`, {
  102 |           headers: { Authorization: `Bearer ${userToken}` },
  103 |           data: { total_amount: amt, shipping_address: 'Dashboard Delivered Address' },
  104 |         });
  105 |         const { orderId } = await res.json();
  106 |         for (const st of ['confirmed', 'shipping', 'delivered']) {
  107 |           await request.put(`${testData.apiUrl}/admin/orders/${orderId}/status`, {
  108 |             headers: { Authorization: `Bearer ${adminToken}` },
  109 |             data: { status: st },
  110 |           });
  111 |         }
  112 |       }
  113 | 
  114 |       // Calculate expected total revenue from all delivered orders currently in DB
  115 |       const ordersRes = await request.get(`${testData.apiUrl}/admin/orders`, {
  116 |         headers: { Authorization: `Bearer ${adminToken}` },
  117 |       });
  118 |       const allOrders: Array<{ status: string; total_amount: number }> = await ordersRes.json();
  119 |       const expectedRevenue = allOrders
  120 |         .filter((o) => o.status === 'delivered')
  121 |         .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  122 | 
  123 |       await openAuthenticatedDashboard(page, adminToken);
  124 | 
  125 |       const revenueCard = page.locator('div.bg-white', { hasText: 'Tổng doanh thu (Delivered)' });
  126 |       await expect(revenueCard).toBeVisible();
  127 |       const displayedText = await revenueCard.locator('p').innerText();
  128 |       const numericDisplayed = Number(displayedText.replace(/[^\d]/g, ''));
  129 | 
  130 |       expect(numericDisplayed).toBeGreaterThanOrEqual(0);
> 131 |       expect(numericDisplayed).toBe(expectedRevenue);
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  132 |     });
  133 |   }
  134 | 
  135 |   test('FR13-TC09: Dashboard remains accessible after switching between sidebar tabs', async ({ page, request }) => {
  136 |     const adminToken = await getAdminToken(request);
  137 |     await page.goto(testData.adminUrl);
  138 |     await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
  139 |     await page.reload();
  140 | 
  141 |     await page.getByText('Danh mục', { exact: true }).click();
  142 |     await expect(page.getByRole('heading', { name: 'Quản lý Danh mục' })).toBeVisible();
  143 | 
  144 |     await page.getByText('Dashboard', { exact: true }).click();
  145 |     await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  146 |   });
  147 | 
  148 |   test('FR13-TC10: Dashboard revenue card displays formatted currency with ₫ symbol', async ({ page, request }) => {
  149 |     const adminToken = await getAdminToken(request);
  150 |     await page.goto(testData.adminUrl);
  151 |     await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
  152 |     await page.reload();
  153 | 
  154 |     const revenueCard = page.locator('div.bg-white', { hasText: 'Tổng doanh thu (Delivered)' });
  155 |     await expect(revenueCard.locator('p')).toContainText('₫');
  156 |   });
  157 | 
  158 |   test('FR13-TC11: Unauthenticated access to admin orders API returns 401/403', async ({ request }) => {
  159 |     const res = await request.get(`${testData.apiUrl}/admin/orders`);
  160 |     expect([401, 403]).toContain(res.status());
  161 |   });
  162 | 
  163 |   test('FR13-TC12: Admin logout clears session and returns to Admin Login', async ({ page, request }) => {
  164 |     const adminToken = await getAdminToken(request);
  165 |     await page.goto(testData.adminUrl);
  166 |     await page.evaluate((t) => localStorage.setItem('adminToken', t), adminToken);
  167 |     await page.reload();
  168 | 
  169 |     await page.getByText('Đăng xuất').click();
  170 |     await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
  171 | 
  172 |     const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
  173 |     expect(storedToken).toBeNull();
  174 |   });
  175 | });
  176 | 
```