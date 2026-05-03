# Dashboard Review Notes

Tài liệu này ghi lại các ý review đã chốt, phần còn đang mở, và checklist công việc để theo dõi việc triển khai giao diện/dashboard.

---

## 1. Rule hiển thị doanh thu

### Đã chốt
- Doanh thu LTC MTD
- Doanh thu runrate
- Rule hiển thị:
  - `x.xxB`
  - `x.xxM`

### Áp dụng
- Card doanh thu
- Chart doanh thu
- Bảng doanh thu
- Tooltip doanh thu

### Trạng thái
- Đã chốt rule
- Đã áp dụng formatter chung trong code

---

## 2. Rule hiển thị lương tạm tính

### Đã chốt
- Rule hiển thị: `x.xxxk`

### Áp dụng
- Card lương
- Mini trend lương
- Tooltip lương

### Trạng thái
- Đã chốt rule
- Đã áp dụng formatter chung trong code

---

## 3. Rule hiển thị phần trăm

### Đã chốt
- Số tròn: `x%`
- Số lẻ: `x.xx%`

### Áp dụng
- Card
- Chart label
- Tooltip
- Bảng dữ liệu

### Trạng thái
- Đã chốt rule
- Đã áp dụng formatter chung trong code

---

## 4. Khối ưu tiên cải thiện

### Đã chốt
- Backlog là chỉ số càng thấp càng tốt
- Khi backlog cao hơn target không dùng từ `vượt ngưỡng`
- Khối này cần nêu 3 yếu tố quan trọng cần cải thiện
- Sắp theo thứ tự tác động mạnh nhất đến KPI

### Logic nghiệp vụ
- Không chỉ nhìn 3 chỉ số tổng:
  - `%SLA xử lý`
  - `%SLA 1st`
  - `%Backlog trong ngày`
- Khi cần, phải nhìn sâu xuống layer loại ticket:
  - Hối Giao Lấy Trả
  - Khiếu Nại
  - Thay Đổi Thông Tin
  - Tư Vấn

### Cách xác định ưu tiên
- Dựa trên công thức KPI
- Dựa trên tỷ trọng từng thành phần
- Dựa trên loại ticket nào đang kéo chỉ số xuống nhiều nhất
- Có thể ưu tiên theo 1 trong 2 cách:
  - Chỉ số cải thiện ít nhưng tác động vào KPI nhiều nhất
  - Chỉ số đang đỏ nhất và ảnh hưởng mạnh nhất tới KPI

### Wording nên dùng
- `cần cải thiện`
- `đang cao hơn mức mục tiêu`
- `đang thấp hơn target`
- `nên ưu tiên xử lý trước`

### Wording không nên dùng
- `vượt ngưỡng`
- `fail`

### Trạng thái
- Đã chốt hướng logic
- Chưa chốt công thức chấm điểm ưu tiên tự động trong code

---

## 5. View Ticket

### Đã chốt
- Page `Ticket` áp dụng cho:
  - Staff
  - Leader
  - Manager / Director
- Nội dung vẫn giữ trong tài liệu/page spec
- Giao diện thực tế hiện tại tạm ẩn tab này

### Trạng thái
- Đã chốt hướng
- Chưa ẩn hoàn toàn khỏi UI thật

---

## 6. Backlog tồn đọng (Aging)

### Đã chốt
- Chuyển sang `Tổng quan`
- Tạm giữ ở dạng biểu đồ

### Phần còn mở
- Sau khi dùng một vòng sẽ review tiếp:
  - Giữ biểu đồ
  - Hay bổ sung bảng phụ

### Trạng thái
- Đã chốt tạm ở dạng biểu đồ
- Chưa refactor xong sang overview thật

---

## 7. Leader cần filter nhân viên cho chart

### Đã chốt
Leader cần filter `Nhân viên` để xem:
- Biểu đồ KPI
- Biểu đồ `%SLA xử lý`, `%SLA 1st`, `%Backlog trong ngày`

### Đề xuất vị trí filter
- Nằm ngay phía trên 2 chart
- Cùng hàng với chọn tháng

### Trạng thái
- Đã chốt hướng
- Chưa làm trên giao diện thật

---

## 8. Bảng danh sách NV của Leader quản lý

### Đã chốt
Sau `BXH KPI Nhân Viên`, thêm 1 bảng gồm:
- ID NV
- Họ và tên
- Ưu tiên 1
- Ưu tiên 2
- Ưu tiên 3

### Rule
- Hiển thị khung 10 dòng
- Các cột được sort
- Mỗi dòng là ưu tiên cải thiện của từng nhân viên

### Bổ sung cho Manager / Director
- Manager:
  - filter theo Group
  - filter theo nhân viên trong Group mình quản lý
- Director:
  - filter theo Team
  - filter theo Group
  - filter theo nhân viên

### Trạng thái
- Đã chốt requirement
- Chưa làm trên giao diện thật

---

## 9. Bảng doanh thu theo nhân viên

### Đã chốt
- Sẽ có thêm 1 bảng doanh thu theo NV
- Dữ liệu sẽ bổ sung sau

### Rule phạm vi hiển thị
- Leader: chỉ xem nhân viên mình quản lý
- Manager: xem theo Group / nhân viên trong phạm vi quản lý
- Director: xem theo Team / Group / nhân viên

### Trạng thái
- Chờ dữ liệu

---

## 10. Bảng danh sách Client ID hiện tại

### Đã chốt
- Staff: chỉ hiển thị Client ID mà nhân viên đó đang chăm sóc
- Leader: hiển thị toàn bộ Client ID của các NV thuộc leader đó
- Manager: hiển thị các dòng thuộc NV trong Group mình quản lý

### Rule Manager
- Có bộ lọc:
  - Group
  - Nhân viên

### Trạng thái
- Đã chốt rule
- Staff đã có
- Leader / Manager cần làm tiếp theo quyền xem

---

## 11. Đền bù là tab riêng

### Đã chốt
- `Đền bù` là một tab riêng
- Không đặt trong `Tổng quan`

### Trạng thái
- Đã chốt hướng
- Chưa tách tab thật trong UI

---

## 12. Claim có shell riêng

### Đã chốt
- Có shell riêng cho:
  - Staff Claim
  - Leader Claim
- Làm sau cùng

### Trạng thái
- Đã chốt hướng
- Chưa làm

---

## 13. Thiếu dữ liệu thì dùng số demo

### Đã chốt
- Ưu tiên dùng số thật
- Phần nào thiếu mới dùng số demo
- DA sẽ bổ sung sau

### Trạng thái
- Đã chốt rule

---

## 14. File chi tiết eForm / đền bù chính thức

### Hiện trạng
- Chưa chốt
- Cần ngồi với DA để xác nhận mức dữ liệu chi tiết có thể cấp

### Trạng thái
- Chưa rõ
- Chờ DA

---

## 15. Long-term cấu trúc dữ liệu

### Đã chốt
Long-term đi theo mô hình `4 file`:
- `dim_employee`
- `fact_staff_monthly`
- `fact_ticket_detail`
- `fact_client_mtd`

### Tự động hóa long-term
- BigQuery
- GitHub
- Docker
- Job chạy hàng ngày

### Giai đoạn hiện tại
- Vẫn dùng file tạm / file map để lên UI trước

### Trạng thái
- Đã chốt hướng long-term
- Chưa làm phần tự động hóa

---

## Tổng hợp trạng thái

### Đã chốt
1. Rule format doanh thu
2. Rule format lương
3. Rule format phần trăm
4. Logic khối ưu tiên cải thiện
5. Ticket giữ trong tài liệu nhưng tạm ẩn trên UI
6. Aging sẽ sang Tổng quan, tạm là biểu đồ
7. Leader cần filter nhân viên cho chart
8. Thêm bảng ưu tiên nhân viên cho Leader
9. Sẽ có bảng doanh thu theo NV khi có data
10. Rule hiển thị Client ID cho Staff / Leader / Manager
11. Đền bù là tab riêng
12. Claim làm sau cùng
13. Thiếu dữ liệu thì dùng số demo
14. Long-term dữ liệu đi theo 4 file dim/fact

### Chưa chốt cuối
1. File chi tiết eForm / đền bù sẽ lấy từ nguồn nào, mức chi tiết nào
2. Công thức tự động chấm điểm `Ưu tiên cải thiện`

---

## Roadmap / Checklist

### Phase 1: Chuẩn hóa formatter và rule hiển thị
- [x] Chuẩn hóa formatter doanh thu `x.xxB / x.xxM`
- [x] Chuẩn hóa formatter lương `x.xxxk`
- [x] Chuẩn hóa formatter `%`
- [x] Áp formatter chung vào card / chart / bảng / tooltip

### Phase 2: Hoàn thiện Staff
- [x] Hoàn thiện wording khối `Ưu tiên cải thiện`
- [x] Bổ sung logic xét layer ticket trong khối `Ưu tiên cải thiện`
- [x] Giữ page `Ticket` trong logic nhưng ẩn trên giao diện
- [x] Chuyển `Aging` sang `Tổng quan`
- [x] Giữ `Aging` ở dạng biểu đồ
- [x] Tách `Đền bù` thành tab riêng
- [ ] Khi có file chi tiết, dựng page `Đền bù` cho Staff

### Phase 3: Hoàn thiện Leader
- [ ] Thêm filter `Nhân viên` cho chart KPI và chart 3 chỉ số
- [ ] Thêm bảng `Danh sách NV của Leader quản lý`
- [ ] Thêm bảng doanh thu theo NV khi có dữ liệu
- [ ] Áp rule Client ID theo tập nhân viên của Leader
- [ ] Dùng số demo cho dữ liệu thiếu ở tháng 1-3 nếu chưa có số thật

### Phase 4: Hoàn thiện Manager / Director
- [ ] Chốt Manager và Director dùng chung shell hay tách riêng
- [ ] Bảng ưu tiên cải thiện:
  - [ ] Filter Group / Nhân viên cho Manager
  - [ ] Filter Team / Group / Nhân viên cho Director
- [ ] Bảng doanh thu theo NV:
  - [ ] Manager chỉ xem dữ liệu thuộc phạm vi quản lý
  - [ ] Director xem theo Team / Group / Nhân viên
- [ ] Bảng Client ID:
  - [ ] Manager chỉ xem dòng thuộc NV trong Group mình quản lý
  - [ ] Manager có filter Group / Nhân viên

### Phase 5: Claim
- [ ] Thiết kế shell `Staff Claim`
- [ ] Thiết kế shell `Leader Claim`
- [ ] Tách Claim khỏi luồng Staff / Leader thường

### Phase 6: Đền bù
- [ ] Làm việc với DA để chốt mức dữ liệu chi tiết có thể cấp
- [ ] Chốt file nguồn chính thức cho tab `Đền bù`
- [ ] Nếu có file chi tiết:
  - [ ] Dựng bảng chi tiết eForm / đền bù
- [ ] Nếu chỉ có monthly:
  - [ ] Giữ tab `Đền bù` ở mức chart tổng hợp

### Phase 7: Dữ liệu dài hạn
- [ ] Duy trì short-term bằng file tạm hiện tại
- [ ] Thiết kế schema 4 file long-term
- [ ] Chuẩn bị luồng input tự động:
  - [ ] BigQuery
  - [ ] GitHub
  - [ ] Docker
  - [ ] Chạy hàng ngày



## Team-Group Common Rule

- Team is higher level: B2C / C2C / Big Clients.
- Group is detailed under Team:
  - B2C groups: B2C - Vung 1/2/3, B2C - HN 1..n, B2C - HCM 1..n
  - C2C groups: C2C - Vung 1/2/3
  - Big Clients: Group = Team = Big Clients
- Hierarchy: Team > Group > Employee.
