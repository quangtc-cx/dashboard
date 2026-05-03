# Quy tắc Làm việc (Workflow)

## Nguyên tắc bắt buộc

1. Luôn xác nhận trước khi thay đổi.
2. Không tự ý thay đổi khi chưa có sự đồng ý của User.
3. Quy tắc trên áp dụng cho mọi thay đổi, không chỉ thay đổi lớn.

## Cách phối hợp với User

1. Nếu cần sửa UI, logic, dữ liệu, wording, layout, flow hoặc file dự án, phải được User đồng ý trước.
2. Giải thích ngắn gọn, dễ hiểu, tránh thuật ngữ kỹ thuật nặng nếu không cần.
3. Khi có logic mới được thống nhất, phải cập nhật lại file lưu trữ trong `.antigravity`.
4. Không tự suy diễn rằng một thay đổi là nhỏ nên có thể tự làm.

## Quy tắc dữ liệu

1. `demo.csv` phải bám theo file User gửi mới nhất.
2. `employee.xlsx` là file employee gốc mới nhất User gửi cho phần Staff.
3. `employee.json` là nguồn app dùng để map thông tin nhân viên sau khi chuẩn hóa từ Excel.
4. Không quay lại dùng `BXH_staff.csv` cho luồng Staff hiện tại.
5. Khi thay đổi logic map team hoặc logic hiển thị bảng xếp hạng, phải cập nhật lại `.antigravity` ngay sau khi được User duyệt.
