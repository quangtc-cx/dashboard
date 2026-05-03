# Nguyên tắc Thiết kế & Giao diện (Design Principles)

Tài liệu này định hình các tiêu chuẩn giao diện phải được áp dụng đồng nhất trên toàn bộ dự án Dashboard. Mọi thay đổi UI do AI thực hiện bắt buộc phải chiếu theo bộ quy tắc sống này.

## 1. Trải nghiệm Thị giác (UI/UX Core)
- **Tương thích Dark/Light Mode 100%:** Bất kì màu nền, viền hay màu chữ nào được lập trình trên giao diện cũng phải định nghĩa đủ 2 trạng thái (`class-...` và `dark:class-...`). Các màu sắc phải được điều phối hài hoà, tương phản dịu mắt, tuyệt đối không được để tình trạng chói gắt hoặc lệch tông giữa màn hình Sáng và Tối.
- **Hiệu ứng Kính mờ (Glassmorphism):** Áp dụng hiệu ứng trong suốt (khoảng `bg-…/20` đến `/40`) kết hợp với `backdrop-blur` cho các khối nổi (Header, Navigation, Panel lơ lửng) để giao diện thanh thoát và tạo ra chiều sâu cho nội dung cuộn bên dưới.
- **Tương tác Chuột (Hover & Pointer):** Tất cả các cụm nội dung có tác vụ Click được (Nút bấm, Tiêu đề cột cần Sort, Widget thẻ) bắt buộc phải tích hợp:
  1. Con trỏ hình bàn tay (`cursor-pointer`).
  2. Hiệu ứng Hover để báo hiệu trạng thái (Chuyển màu nhẹ hoặc nổi shadow).

## 2. Tiêu chuẩn Formatting (Formats & Tables)
- **Cơ chế sắp xếp 3 nhịp (3-State Sorting):** Toàn bộ các bảng dữ liệu (StaffPerformanceRanking, CaseTable, BacklogAgingTable, TicketDetailTable,...) đều chạy chung 1 trục Logic:
  1. Click 1: Sắp xếp Z -> A (Từ cao xuống thấp), hiện mũi tên nổi màu `↓`.
  2. Click 2: Sắp xếp A -> Z (Từ thấp lên cao), hiện mũi tên nổi màu `↑`.
  3. Click 3: Xoá bỏ sắp xếp (Trả về Data thô mặc định), xoá mũi tên màu.
  - *Lưu ý:* Khi di chuột nhưng chưa bấm, hệ thống hiển thị mũi tên mờ `↕` gợi ý cho người dùng.
- **Định dạng Phần trăm (% Format Rule):** Áp dụng tuyệt đối cho mọi báo cáo KPI, SLA, Backlog xuyên suốt Dashboard:
  - Nếu bản thân số là số chẵn nguyên vẹn (ví dụ: `80%`, `100%`, `0%`), **gỡ bỏ** phần bù thập phân `.00` thừa thãi.
  - Nếu bản thân số là số lẻ, bắt buộc làm tròn và neo cứng ở **2 số sau dấu phẩy** dạng `xx.xx%` (ví dụ: `88.40%`). 

## 3. Quản lý Thành phần (Component Rules)
- **Nhất quán Thương hiệu:** Logo GiaoHangNhanh (GHN) và Tagline cốt lõi ("Giao Siêu Nhanh, Giá Siêu Tốt") được xem là hệ tư tưởng cố định, không tự động điều chỉnh câu chữ, chỉ được phép căn chỉnh cho thẩm mỹ.
- **Đồng nhất Giao diện:** Sử dụng Tiếng Việt 100% ở TẤT CẢ các View (Staff, Leader, Manager).
- **Tái sử dụng Mã nguồn:** Các Hooks dùng chung (như `useSortableTable`) phải đảm nhiệm toàn bộ trạng thái Logic thay vì nhồi nhét xử lý vào từng trang. Tránh "hardcode" chuỗi tĩnh khi có thể format nội dung bằng script tiện ích.
