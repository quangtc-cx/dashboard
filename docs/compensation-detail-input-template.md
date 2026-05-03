# Compensation Detail Input Template

Mục tiêu: dữ liệu chi tiết cho tab `Đền bù` (2 chart + 1 bảng chi tiết).

## 1) File mẫu đã tạo
- `src/data/raw/compensation_eform_detail_sample.csv`

## 2) Cột hiển thị trên bảng
- `ngay_tao` -> Ngày tạo
- `ma_phieu_eform` -> Mã phiếu Eform (hyperlink)
- `trang_thai_phieu` -> Trạng thái phiếu
- `group` -> Group
- `hinh_thuc_den` -> Hình thức đền
- `ma_don` -> Mã đơn
- `id_khach_hang` -> ID Khách Hàng
- `gia_tri_den_bu` -> Giá trị đền bù
- `ty_le_hu_hong` -> Tỷ lệ hư hỏng
- `loai_khieu_nai` -> Loại khiếu nại
- `nguyen_nhan` -> Nguyên Nhân
- `chinh_sach_den_bu` -> Chính sách đền bù

## 3) Cột kỹ thuật để phân quyền/scope
- `agent_id`: dùng tách staff cá nhân và leader quản lý nhân viên
- `agent_name`: hiển thị/phục vụ đối soát
- `team`: dùng cho manager scope theo nhóm quản lý
- `link_eform`: URL mở phiếu eForm

## 4) Rule scope
- Staff view: lấy `agent_id` đúng user đang đăng nhập.
- Leader view: lấy danh sách `agent_id` thuộc nhân viên leader quản lý.
- Manager view: lấy theo `team/group` manager phụ trách.

## 5) Định dạng khuyến nghị
- `ngay_tao`: `YYYY-MM-DD`
- `gia_tri_den_bu`: số nguyên (VND), không chứa text
- `ty_le_hu_hong`: chuỗi percent (`12%`) hoặc số (`12`)
- UTF-8, header cố định đúng tên cột.
