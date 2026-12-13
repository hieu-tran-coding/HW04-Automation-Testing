# AI Audit Report (Mandatory Appendix)

- **Student ID:** `23120044`
- **Declaration:** *"I use AI tools for the following tasks: thiết kế bộ test case data-driven, viết và tinh chỉnh Playwright automation scripts cho FR-5, FR-11, FR-13, và phân tích lỗi trong quá trình chạy đa trình duyệt."*

---

## Interaction Log

### Interaction 1
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:02`
- **Prompt:**
  > *"Hãy đọc file 2026.HW04.Automation Testing_En.pdf, tóm tắt các yêu cầu bắt buộc và lập kế hoạch thực hiện cho 3 tính năng đã chọn: FR-5 (Product listing & search), FR-11 (Order history view), và FR-13 (Admin Dashboard)."*
- **AI Output (Summary):**
  > AI phân tích đầy đủ 17 mục trong đề bài HW04, trích xuất các tiêu chí chấm điểm (75đ Task 1, 15đ Task 2, 10đ Agent Skill), quy định chống gian lận (`Run by: {StudentID}` + ISO timestamp, `whoami`/`hostname`), và tạo file `CHECKLIST_AND_PLAN.md`.

---

### Interaction 2
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:15`
- **Prompt:**
  > *"Khởi tạo cấu trúc thư mục Submission/, cài đặt Playwright với 3 trình duyệt (Chromium, Firefox, WebKit), cấu hình HTML Reporter hiển thị metadata Run by: 23120044 + timestamp, và thiết kế bộ dữ liệu data-driven JSON cho FR-5, FR-11, FR-13 (mỗi feature 12 test cases)."*
- **AI Output (Summary):**
  > AI khởi tạo `package.json`, `playwright.config.ts` (3 projects: chromium, firefox, webkit; metadata `runBy` và `timestamp`), `README.md`, và 3 file dữ liệu chuẩn hóa: `test-data/fr05-product-search.json`, `test-data/fr11-order-history.json`, `test-data/fr13-admin-dashboard.json` (tổng 36 test cases gồm positive, negative, edge cases).

---

### Interaction 3
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:17 – 12:34`
- **Prompt:**
  > *"Viết lần lượt 3 file test script Playwright (.spec.ts) đọc dữ liệu từ JSON cho FR-5, FR-11, FR-13 với tối thiểu 3 assertion patterns; sau đó chạy trên cả 3 trình duyệt, sửa các lỗi flaky/race condition phát sinh và tổng hợp kết quả."*
- **AI Output (Summary):**
  > AI sinh 3 file `tests/fr05-product-search.spec.ts`, `tests/fr11-order-history.spec.ts`, `tests/fr13-admin-dashboard.spec.ts` và thực hiện 8 commit sửa test script. Khi chạy trên 3 trình duyệt, AI phát hiện và sửa lỗi race condition bằng `page.waitForResponse(...)` và `expect.poll(...)`, thu được kết quả 108 lượt chạy (84 passed, 24 failed đồng nhất do 6 lỗi thật của SUT) cùng HTML report tại `reports/playwright-html/index.html`.

---

### Interaction 4
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 14:39 – 15:04`
- **Prompt:**
  > *"Đánh giá output hiện tại đối chiếu với 2026.HW04.Automation Testing_En.pdf, chỉ ra các lỗ hổng trong script/báo cáo, và điền hoàn thiện nội dung các file báo cáo dựa trên kết quả thực tế."*
- **AI Output (Summary):**
  > AI rà soát toàn bộ `Submission/`, phát hiện các điểm chưa đồng bộ (helper `openProfileWithToken` chưa được gọi trong `FR-11`, dữ liệu inline còn sót ở `FR11-TC06..TC12`, các mục `[TODO]` trong tài liệu, thiếu PDF/video/Agent Skill), và cập nhật nội dung chi tiết cho `MAIN_REPORT.md`, `BUG_REPORT.md`, `AI_AUDIT_REPORT.md`, `AI_CRITIQUE.md`, và `README.md`.
