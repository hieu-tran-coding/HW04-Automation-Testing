# AI Audit Report (Mandatory Appendix)

- **Student ID:** `23120044`
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Declaration:** *"I use AI tools for the following tasks: tóm tắt yêu cầu đề bài, lập kế hoạch và cấu trúc repository, thiết kế dữ liệu test data-driven, viết và tinh chỉnh Playwright automation scripts cho FR-5, FR-11, FR-13, hỗ trợ hoàn thiện tài liệu báo cáo, xây dựng Agent Skill, và chuyển đổi tài liệu sang PDF."*

---

## Interaction Log (Lịch sử tương tác thực tế)

### Interaction 1 — Đọc hiểu đề bài
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:02`
- **Prompt:**
  > *"Hãy xem qua file @[2026.HW04.Automation Testing_En.pdf] và tóm tắt lại nội dung của bài tập này. Các FR tôi chọn là FR-5 FR-11 và FR-13"*
- **AI Output:**
  > Đọc PDF đề bài HW04, tóm tắt các yêu cầu chính cho 3 tính năng đã chọn (FR-5, FR-11, FR-13): >= 12 test cases/feature, data-driven (`.csv`/`.json`), >= 3 assertion patterns, chạy >= 3 trình duyệt với `"Run by: {StudentID}"` + ISO timestamp, >= 8 commits sửa test script, AI Audit Report, AI Critique (200–300 từ), Bug Report/GitHub Issues, Video Demo (>= 5 phút), và Agent Skill.

---

### Interaction 2 — Lập checklist và khởi tạo cấu trúc repository
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:13 – 12:15`
- **Prompts:**
  1. *"Thư mục @[Submission] sẽ được sử dụng cho nộp bài, bây giờ hãy tạo một file md checklist những gì cần nộp và kế hoạch thực hiện bài tập."*
  2. *"Bây giờ hãy tạo repo structure bài nộp ở @[Submission] , tôi đã git init cho thư mục này"*
- **AI Output:**
  > Tạo `Submission/CHECKLIST_AND_PLAN.md`, `.gitignore`, `README.md` (kèm bảng Test Summary Report và Self-Assessment Table), cùng các thư mục `tests/`, `test-data/`, `reports/`, `docs/`, `agent-skill/`.

---

### Interaction 3 — Thực hiện Task 1 (Cài đặt SUT, viết scripts, review và chạy đa trình duyệt)
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 12:17 – 12:34`
- **Prompts:**
  1. *"Bây giờ, hãy bắt đầu thực hiện task 1"*
  2. *"Student ID của tôi là 23120044"*
- **AI Output:**
  > Clone `eshop-sut`, cài đặt dependencies cho `backend`, `frontend-web`, `frontend-admin` và seed SQLite database. Cài đặt Playwright (Chromium, Firefox, WebKit), cấu hình `playwright.config.ts` với `"Run by: 23120044"` và ISO timestamp. Tạo 3 file dữ liệu (`test-data/fr05-product-search.json`, `fr11-order-history.json`, `fr13-admin-dashboard.json`) và 3 file test (`tests/fr05-product-search.spec.ts`, `fr11-order-history.spec.ts`, `fr13-admin-dashboard.spec.ts`, mỗi file 12 test cases). Chạy thử phát hiện race condition trên WebKit, sửa bằng `page.waitForResponse(...)` và `expect.poll(...)`, tạo 8 commits sửa `.spec.ts` (tổng 9 commits), chạy lại đạt 84/108 passed và 24/108 failed đồng nhất trên 3 trình duyệt (bắt 6 lỗi thật của SUT), xuất HTML report và `docs/git-log.txt`.

---

### Interaction 4 — Tạo khung và hoàn thiện tài liệu báo cáo
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 13:00 – 15:11`
- **Prompts:**
  1. *"Việc đánh giá AI output của bạn là việc của tôi phải không ?"*
  2. *"Hãy tạo ra các khung cho các file đó để tôi có thể điền vào để hoàn thành"*
  3. *"Hãy đọc qua các file báo cáo hiện tại, tôi đã thêm một số thông tin từ phía tôi, hãy bổ sung để hoàn thiện các tài liệu này"*
- **AI Output:**
  > Xác nhận trách nhiệm Human Review và AI Critique thuộc về sinh viên; tạo khung cho `MAIN_REPORT.md`, `BUG_REPORT.md`, `AI_AUDIT_REPORT.md`, `AI_CRITIQUE.md`; sau khi sinh viên điền nội dung, AI kiểm tra độ dài `AI_CRITIQUE.md` (236 từ), xác nhận 6 đường dẫn screenshot trong `test-results/`, và hoàn thiện bố cục các tài liệu.

---

### Interaction 5 — Tạo GitHub Issues & rà soát checklist
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-13 22:28 – 23:02`
- **Prompts:**
  1. *"Đây là link repo của tôi \"https://github.com/hieu-tran-coding/HW04-Automation-Testing\" hãy tạo issues giúp tôi"*
  2. *"Tôi đã tạo issue, bây giờ còn gì thiếu trong checklist không"*
- **AI Output:**
  > Thông báo máy chưa cài `gh` CLI nên cung cấp danh sách 6 tiêu đề Issue kèm 6 đường dẫn ảnh chụp màn hình để sinh viên tự tạo trên GitHub; cập nhật link repo vào `MAIN_REPORT.md` và `BUG_REPORT.md`; rà soát và liệt kê các mục còn thiếu (xuất PDF, video demo, link issues, Agent Skill).

---

### Interaction 6 — Chuẩn bị kịch bản quay Video, Agent Skill, Push GitHub và xuất PDF
- **AI Tool:** `Antigravity CLI (Gemini 4 Hydrogen)`
- **Date & Time:** `2026-12-14 01:31 – 02:26`
- **Prompts:**
  1. *"Hãy hướng dẫn tôi thực hiện các video youtube cần thiết (đảm bảo đúng yêu cầu)"*
  2. *"Hãy tạo ra một file kịch bản hướng dẫn thực hiện video 1 nằm ngoài thư mục submission này"*
  3. *"Kiểm tra file hiện tại và commit tạm thời"*
  4. *"Hãy bật 3 terminal từ 1->3 theo kịch bản"*
  5. *"Đây là link video của tôi \"https://youtu.be/z6GSbJH6jTY\" tôi sẽ không thực hiện demo AI skill, đoạn này chúng ta sẽ bỏ 5 điểm tổng kết, hãy bổ sung thông tin này"*
  6. *"Tại sao self assessed grade chỉ có 84"*
  7. *"Hãy giúp tôi build agent skill, tôi sẽ chỉ không quay demo (trừ 5 điểm để tổng kết còn 95 - đã sửa trong readme)"*
  8. *"Đây là link một issues thứ 5 \"https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/5\" hãy thêm vào các link từ 1->6 vào báo cáo bằng cách thay số cuối cùng vào link đó"*
  9. *"Bây giờ hãy đảy lên repo thật của tôi ở \"https://github.com/hieu-tran-coding/HW04-Automation-Testing\""*
  10. *"Hãy giúp tôi chuyển đổi 3 file sang pdf"*
  11. *"Hãy dùng lịch sử thật sự của session này giữa tôi và bạn để viết AI audit, sau đó xuất lại file pdf"*
- **AI Output:**
  > Tạo `VIDEO1_SCRIPT.md`, kiểm tra 3 server SUT đang chạy (`3000`, `5173`, `5174`), cập nhật link YouTube và Self-Assessment (`95/100`) vào `README.md` và `MAIN_REPORT.md`, xây dựng `agent-skill/SKILL.md` và `agent-skill/templates/spec-template.ts`, điền 6 link GitHub Issues vào `BUG_REPORT.md`, push toàn bộ lên nhánh `main` của GitHub repo, chuyển đổi 3 báo cáo sang PDF bằng Playwright Chromium, và cập nhật `AI_AUDIT_REPORT.md` + `AI_AUDIT_REPORT.pdf` theo lịch sử phiên làm việc thực tế.
