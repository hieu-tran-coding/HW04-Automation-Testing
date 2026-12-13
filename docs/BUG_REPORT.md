# Bug Report — EShop SUT (FR-5, FR-11, FR-13)

- **Student ID:** `23120044`
- **GitHub Issues Page:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues`

> Lưu ý: Theo yêu cầu HW04, hãy tạo **GitHub Issue** cho từng lỗi bên dưới, đính kèm **ảnh chụp màn hình** (có thể lấy từ `test-results/.../test-failed-1.png` hoặc chụp trực tiếp), rồi dán link Issue và ảnh vào đây.

---

## BUG-01: [FR-5] Thiếu thông báo Empty State khi tìm kiếm không có kết quả
- **Test Case phát hiện:** `FR05-TC06` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/1`
- **Mức độ (Severity):** Medium
- **Các bước tái hiện:**
  1. Mở trang chủ `http://localhost:5173`.
  2. Nhập từ khóa không tồn tại (VD: `NonExistentProductXYZ999`) vào ô tìm kiếm và bấm `Tìm`.
- **Kết quả thực tế:** Danh sách sản phẩm trống trơn, không có thông báo nào cho người dùng.
- **Kết quả mong đợi (SRS):** Hiển thị thông báo empty state phù hợp (VD: *"Không tìm thấy sản phẩm nào"*).
- **Screenshot:** `test-results/fr05-product-search-FR-5-P-d9c8b-isplays-empty-state-message-chromium/test-failed-1.png`

  ![BUG-01 Screenshot](../test-results/fr05-product-search-FR-5-P-d9c8b-isplays-empty-state-message-chromium/test-failed-1.png)

---

## BUG-02: [FR-5] Lỗ hổng XSS khi hiển thị từ khóa tìm kiếm
- **Test Case phát hiện:** `FR05-TC09` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/2`
- **Mức độ (Severity):** High (Security)
- **Các bước tái hiện:**
  1. Mở trang chủ `http://localhost:5173`.
  2. Nhập payload HTML `<b id='xss-test'>XSS_PAYLOAD</b>` vào ô tìm kiếm và bấm `Tìm`.
- **Kết quả thực tế:** Trình duyệt render thẻ HTML `<b id="xss-test">` do `Home.jsx` dùng `dangerouslySetInnerHTML={{ __html: search }}`.
- **Kết quả mong đợi (SRS):** Từ khóa tìm kiếm phải được hiển thị an toàn dưới dạng plain text, không render HTML.
- **Screenshot:** `test-results/fr05-product-search-FR-5-P-8572d-S-payload-is-escaped-safely-chromium/test-failed-1.png`

  ![BUG-02 Screenshot](../test-results/fr05-product-search-FR-5-P-8572d-S-payload-is-escaped-safely-chromium/test-failed-1.png)

---

## BUG-03: [FR-5] Trang chủ có 2 thẻ `<h1>` thay vì đúng 1 thẻ `<h1>`
- **Test Case phát hiện:** `FR05-TC11` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/3`
- **Mức độ (Severity):** Low (Accessibility / SRS Compliance)
- **Các bước tái hiện:**
  1. Mở trang chủ `http://localhost:5173`.
  2. Kiểm tra số lượng thẻ `<h1>` trong DOM.
- **Kết quả thực tế:** Có 2 thẻ `<h1>`: `"Danh sách sản phẩm"` và `"Hiển thị 5 sản phẩm"`.
- **Kết quả mong đợi (SRS):** Trang chủ chỉ có đúng 1 thẻ `<h1>`.
- **Screenshot:** `test-results/fr05-product-search-FR-5-P-e5431-ust-have-exactly-one-h1-tag-chromium/test-failed-1.png`

  ![BUG-03 Screenshot](../test-results/fr05-product-search-FR-5-P-e5431-ust-have-exactly-one-h1-tag-chromium/test-failed-1.png)

---

## BUG-04: [FR-5] Ảnh sản phẩm thiếu `alt` text và giá hiển thị `VND` thay vì `₫`
- **Test Case phát hiện:** `FR05-TC12` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/4`
- **Mức độ (Severity):** Low (UI / Accessibility)
- **Các bước tái hiện:**
  1. Mở trang chủ `http://localhost:5173`.
  2. Kiểm tra thuộc tính `alt` của thẻ `<img>` và đơn vị tiền tệ trên thẻ sản phẩm.
- **Kết quả thực tế:** `alt=""` (rỗng) và giá hiển thị dạng `30,000,000 VND`.
- **Kết quả mong đợi (SRS):** Ảnh có `alt` text mô tả và giá hiển thị đơn vị `₫`.
- **Screenshot:** `test-results/fr05-product-search-FR-5-P-608dd--alt-text-and-currency-in-₫-chromium/test-failed-1.png`

  ![BUG-04 Screenshot](../test-results/fr05-product-search-FR-5-P-608dd--alt-text-and-currency-in-₫-chromium/test-failed-1.png)

---

## BUG-05: [FR-11] User vẫn có thể hủy đơn hàng ở trạng thái `shipping` (Đang giao)
- **Test Case phát hiện:** `FR11-TC03` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/5`
- **Mức độ (Severity):** High (Business Logic)
- **Các bước tái hiện:**
  1. Tạo đơn hàng và chuyển trạng thái sang `shipping` (`Đang giao`).
  2. Đăng nhập bằng tài khoản user và vào `http://localhost:5173/profile`.
- **Kết quả thực tế:** Nút `"Hủy đơn"` vẫn hiển thị và API `PUT /api/orders/:id/cancel` cho phép hủy.
- **Kết quả mong đợi (SRS):** Khi đơn hàng đang ở trạng thái `shipping`, User không được phép tự hủy.
- **Screenshot:** `test-results/fr11-order-history-FR-11-O-bf295-badge-and-cancel-permission-chromium/test-failed-1.png`

  ![BUG-05 Screenshot](../test-results/fr11-order-history-FR-11-O-bf295-badge-and-cancel-permission-chromium/test-failed-1.png)

---

## BUG-06: [FR-13] Admin Dashboard nhân đôi tổng doanh thu (`total_amount * 2`)
- **Test Case phát hiện:** `FR13-TC04`, `FR13-TC05`, `FR13-TC06` (Fail trên Chromium, Firefox, WebKit)
- **GitHub Issue:** `https://github.com/hieu-tran-coding/HW04-Automation-Testing/issues/6`
- **Mức độ (Severity):** High (Business Logic)
- **Các bước tái hiện:**
  1. Có ít nhất 1 đơn hàng ở trạng thái `delivered` với `total_amount = 350000`.
  2. Đăng nhập Admin (`http://localhost:5174`) và xem thẻ `"Tổng doanh thu (Delivered)"` trên Dashboard.
- **Kết quả thực tế:** Hiển thị `700,000 ₫` (gấp đôi giá trị thực tế do code `sum + o.total_amount * 2`).
- **Kết quả mong đợi (SRS):** Tổng doanh thu bằng đúng tổng `total_amount` của các đơn hàng có `status = 'delivered'`.
- **Screenshot:**
  - `test-results/fr13-admin-dashboard-FR-13-0fc25-onfirmed-shipping-canceled--chromium/test-failed-1.png` (`FR13-TC04`)
  - `test-results/fr13-admin-dashboard-FR-13-44c6d-m-of-single-delivered-order-chromium/test-failed-1.png` (`FR13-TC05`)
  - `test-results/fr13-admin-dashboard-FR-13-8ac73-f-multiple-delivered-orders-chromium/test-failed-1.png` (`FR13-TC06`)

  ![BUG-06 Screenshot](../test-results/fr13-admin-dashboard-FR-13-44c6d-m-of-single-delivered-order-chromium/test-failed-1.png)
