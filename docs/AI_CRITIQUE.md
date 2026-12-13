# AI Critique (200–300 words, Mandatory)

- **Student ID:** `23120044`
- **Word Count:** 236 words

---

Trong quá trình dùng AI để sinh bộ kịch bản kiểm thử Playwright cho FR-5, FR-11 và FR-13 trên EShop, AI giúp tăng tốc thiết kế test case và dữ liệu JSON, nhưng vẫn bộc lộ nhiều sai sót rõ rệt. Ở các phiên bản đầu, AI chỉ chờ phần tử tĩnh như thẻ `<h1>` hoặc dùng thời gian chờ cứng thay vì đồng bộ theo API, gây race condition trên WebKit khi `/api/products` hoặc `/api/admin/orders` chưa kịp phản hồi. Ở kịch bản XSS (`FR05-TC09`), AI kiểm tra selector độc hại trước khi xác nhận vùng kết quả tìm kiếm render xong, bỏ qua mô phỏng trạng thái `loading` của FR-5, và chưa dùng triệt để các helper vừa tách (`openProfileWithToken` bị bỏ trống, còn `openAuthenticatedDashboard` chưa áp dụng cho mọi test case). Nguyên nhân là AI sinh mã từ phân tích tĩnh JSX/API mà chưa qua thực thi thực tế trên nhiều engine trình duyệt, đồng thời prompt ban đầu chưa ràng buộc chặt việc đồng bộ bất đồng bộ và loại bỏ trùng lặp. Qua bài tập này, nguyên tắc tôi rút ra khi hợp tác với AI là không tin tưởng tuyệt đối kết quả AI tạo ở lần đầu: người kiểm thử phải dẫn dắt từng bước, chạy kiểm chứng đa trình duyệt, đối chiếu log để phân biệt lỗi script với lỗi SUT và chủ động tái cấu trúc mã nguồn.
