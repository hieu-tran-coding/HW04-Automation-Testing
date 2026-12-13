# HW04 – Automation Testing: Main Report

- **Student ID:** `23120044`
- **SUT:** EShop (`https://github.com/ttbhanh/eshop-sut`)
- **Public GitHub Repository:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing`
- **Unlisted YouTube Demo Video (Task 2):** `[TODO: Dán link YouTube video >= 5 phút]`
- **Agent Skill Demo Video:** `[TODO: Dán link YouTube video demo Agent Skill]`

---

## 1. Feature Selection

- **Pool A — FR-5:** Product listing and search (`frontend-web`, `Home.jsx`)
- **Pool B — FR-11:** Order history view (user) (`frontend-web`, `Profile.jsx`)
- **Pool C — FR-13:** Dashboard (`frontend-admin`, `App.jsx`)
- **Ghi chú lựa chọn:** Tự khai báo 3 web features từ Pools A–C (FR-5, FR-11, FR-13) phục vụ kiểm thử frontend web trên EShop SUT (không sử dụng Pool D - Mobile App theo quy định HW04).

---

## 2. Automation Strategy & Implementation

- **Framework & Reporter:** Playwright (`@playwright/test`) + Playwright HTML Reporter (`reports/playwright-html/index.html`, hiển thị `"Run by: 23120044"` + ISO timestamp).
- **Data-Driven Testing:** Toàn bộ dữ liệu test được tách ra file `.json` trong thư mục `test-data/`:
  - `test-data/fr05-product-search.json` (12 test cases)
  - `test-data/fr11-order-history.json` (12 test cases)
  - `test-data/fr13-admin-dashboard.json` (12 test cases)
- **Assertion Patterns đã sử dụng:**
  1. DOM Visibility & Text assertions (`toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveValue()`)
  2. Structural & Attribute assertions (`toHaveCount()`, `toHaveClass()`, `toBeEnabled()`)
  3. Value & Numeric/Regex assertions (`toBe()`, `toContain()`, `toBeGreaterThanOrEqual()`, `toMatch()`, `not.toContain()`)

---

## 3. Multi-Browser Execution Summary

- **Browsers:** Chromium, Firefox, WebKit (3 features × 3 browsers = **9 browser runs**).
- **Tổng số test cases:** 36 automated × 3 browsers = **108 executions**
- **Kết quả:** **84 passed**, **24 failed** (8 failed × 3 browsers — đồng nhất trên cả 3 trình duyệt, toàn bộ 8 case fail đều là lỗi thật của SUT).

| Feature | Total TCs | Chromium (Pass/Fail) | Firefox (Pass/Fail) | WebKit (Pass/Fail) |
| :--- | :---: | :---: | :---: | :---: |
| FR-5: Product listing & search | 12 | 8 / 4 | 8 / 4 | 8 / 4 |
| FR-11: Order history view | 12 | 11 / 1 | 11 / 1 | 11 / 1 |
| FR-13: Admin Dashboard | 12 | 9 / 3 | 9 / 3 | 9 / 3 |
| **Total** | **36** | **28 / 8** | **28 / 8** | **28 / 8** |

---

## 4. Human Review & Gap Analysis

### 4.1. Các lỗi trong script AI tạo & cách đã sửa
1. **Race condition chờ API ở `FR-5` và `FR-13`:**
   - *Vấn đề:* Script ban đầu chỉ chờ `h1` hiển thị hoặc dùng `waitForTimeout` cứng, dẫn đến trên WebKit đọc số liệu trước khi `/api/products` hoặc `/api/admin/orders` trả về (`FR05-TC01` fail, `FR05-TC11` pass giả, `FR13-TC06` nhận `0`).
   - *Cách sửa:* Chuyển sang `page.waitForResponse(...)` đồng bộ với response API và `expect.poll(...)` cho DOM render.
   - *Nguyên nhân AI bỏ sót:* AI sinh code dựa trên cấu trúc JSX tĩnh trước khi chạy thực tế trên nhiều engine trình duyệt khác nhau (WebKit có tốc độ hydration/network timing khác Chromium).
2. **Kiểm tra XSS ở `FR05-TC09`:**
   - *Vấn đề:* Lần chạy đầu chưa chờ dòng `"Kết quả tìm kiếm cho:"` render xong trước khi kiểm tra `#xss-test`.
   - *Cách sửa:* Thêm `await expect(page.getByText('Kết quả tìm kiếm cho:')).toBeVisible()` trước khi assert `toHaveCount(0)`.
   - *Nguyên nhân AI bỏ sót:* Prompt ban đầu chưa yêu cầu rõ điều kiện tiền đề DOM trước khi kiểm tra negative selector.
3. **Kiểm tra giữ trạng thái UI ở `FR-5` và guard doanh thu ở `FR-13`:**
   - *Vấn đề:* Script đầu của `FR-5` chưa xác nhận input giữ nguyên từ khóa và nút `Tìm` vẫn enabled sau khi submit; `FR-13` chưa có assertion chặn giá trị doanh thu âm (`>= 0`).
   - *Cách sửa:* Bổ sung `toHaveValue(tc.query)` + `toBeEnabled()` ở `fr05-product-search.spec.ts` và `expect(numericDisplayed).toBeGreaterThanOrEqual(0)` ở `fr13-admin-dashboard.spec.ts`.
4. **Tách helper & phát hiện điểm cần hoàn thiện thêm (Human Review):**
   - *Vấn đề:* Lặp lại logic gán token vào `localStorage` và reload trang ở `FR-11` và `FR-13`. Đã tách helper `openProfileWithToken` (`FR-11`) và `openAuthenticatedDashboard` (`FR-13`), nhưng qua rà soát lại code thực tế, `openAuthenticatedDashboard` mới áp dụng cho `revenueScenarios` (`TC04`–`TC06`), còn `openProfileWithToken` và một số dữ liệu trong `FR11-TC06`..`TC12` vẫn đang viết inline. Đây là điểm đã ghi nhận để tiếp tục chuẩn hóa.

### 4.2. Những điểm còn thiếu / Test cases chưa thể automate
- **Trạng thái `loading` ở FR-5:** SRS yêu cầu hiển thị trạng thái loading khi đang tải dữ liệu. Chưa automate trực tiếp trong suite hiện tại vì API local (`localhost:3000`) phản hồi quá nhanh; hướng khắc phục nếu mở rộng là dùng `page.route()` để giả lập độ trễ mạng (`delay`) trước khi trả response.
- **Một số test case phụ thuộc dữ liệu inline ở FR-11 (`FR11-TC06`..`TC12`):** Đã chạy pass/fail đúng chức năng qua Playwright, nhưng các chuỗi thông báo và số tiền mẫu (`750000`, `400000`, ...) vẫn nằm trong `.spec.ts` thay vì chuyển hết vào `fr11-order-history.json`.

---

## 5. Bug Report Summary

Xem chi tiết và screenshot tại [BUG_REPORT.md](./BUG_REPORT.md) và GitHub Issues:

1. **BUG-01 (FR-5):** Thiếu thông báo empty state khi tìm kiếm không có kết quả (`FR05-TC06`).
2. **BUG-02 (FR-5):** Lỗ hổng XSS ở hiển thị từ khóa tìm kiếm do dùng `dangerouslySetInnerHTML` (`FR05-TC09`).
3. **BUG-03 (FR-5):** Trang chủ có 2 thẻ `<h1>` thay vì duy nhất 1 thẻ `<h1>` (`FR05-TC11`).
4. **BUG-04 (FR-5):** Ảnh sản phẩm thiếu `alt` text (`alt=""`) và đơn vị giá dùng `VND` thay vì `₫` (`FR05-TC12`).
5. **BUG-05 (FR-11):** User vẫn thấy và bấm được nút `"Hủy đơn"` khi đơn hàng đang ở trạng thái `shipping` (`FR11-TC03`).
6. **BUG-06 (FR-13):** Dashboard tính sai tổng doanh thu do nhân đôi `total_amount * 2` (`FR13-TC04`, `FR13-TC05`, `FR13-TC06`).

---

## 6. Git History & Submission Artifacts

- **Git Commit History:** Tổng cộng **9 commits** trong repository, trong đó **8 commits** chỉnh sửa trực tiếp các file test script (`.spec.ts`), đáp ứng yêu cầu tối thiểu 8 commits (xem chi tiết tại [git-log.txt](./git-log.txt)).
- **HTML Report:** Đã xuất báo cáo đa trình duyệt tại `reports/playwright-html/index.html` với metadata `"Run by: 23120044"` và ISO timestamp.
- **Tài liệu đính kèm:** `MAIN_REPORT.md`, `BUG_REPORT.md`, `AI_AUDIT_REPORT.md`, `AI_CRITIQUE.md`, `git-log.txt`, và `README.md`.
