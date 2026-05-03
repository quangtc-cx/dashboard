# Dashboard Specification

Tài liệu này là bản đặc tả chính thức cho dashboard hiện tại để đọc, review và chỉnh sửa.

Phạm vi:
- View Staff
- View Leader
- View Manager / Director

Mục tiêu:
- mô tả rõ từng view có page gì
- mỗi page có khối gì
- chỉ số nào hiển thị ở đâu
- chart / bảng / filter / rule hiển thị
- dữ liệu đầu vào đang dùng là file nào
- các điểm đã chốt và các điểm còn mở

---

## 1. Định vị sản phẩm

Dashboard này là hệ thống theo dõi hiệu suất và định hướng hành động.

Dashboard này không phải là hệ thống xử lý ticket trực tiếp.

Dữ liệu:
- cập nhật theo lô
- hiện tại là 1 lần/ngày
- xem theo tháng
- tháng hiện tại là MTD

Mục tiêu chung:
- Staff biết mình đang ở đâu và nên ưu tiên cải thiện gì
- Leader biết nhóm mình đang ở đâu và nhân viên nào cần theo sát
- Manager / Director biết team nào, nhóm nào cần ưu tiên xử lý

---

## 2. Cấu trúc view

### 2.1 Staff

Route:
- `/staff`

Page hiện có trên giao diện:
- Tổng quan
- Doanh Thu

Page có trong logic/tài liệu nhưng tạm ẩn trên giao diện:
- Ticket

Page đề xuất thêm:
- Đền bù

### 2.2 Leader

Route:
- `/leader`

Nguyên tắc:
- dùng shell giống Staff
- có thêm `BXH KPI Leader` đứng trước `BXH KPI Nhân Viên`

Page hiện có trên giao diện:
- Tổng quan
- Doanh Thu

Page có trong logic/tài liệu nhưng tạm ẩn trên giao diện:
- Ticket

Page đề xuất thêm:
- Đền bù

### 2.3 Manager / Director

Route hiện tại:
- `/manager`

Trạng thái:
- chưa chốt giao diện cuối
- có thể dùng chung 1 shell cho Manager và Director
- khác nhau chủ yếu ở scope dữ liệu, bộ lọc và quyền drill-down

---

## 3. Rule format hiển thị

### 3.1 Rule hiển thị số phần trăm

- số tròn: `xx%`
- số lẻ: `xx.xx%`

Áp dụng cho:
- card
- chart label
- tooltip
- bảng

### 3.2 Rule hiển thị doanh thu / tiền

- nếu giá trị từ `1,000,000,000` trở lên: hiển thị `x.xxB`
- nếu giá trị dưới `1,000,000,000`: hiển thị `x.xxM`

Áp dụng cho:
- doanh thu LTC MTD
- doanh thu runrate
- số tiền đền bù
- tooltip và chart tiền

### 3.3 Rule hiển thị lương tạm tính

- luôn hiển thị theo `x.xxxk`

Ví dụ:
- `3917` -> `3.917k`

### 3.4 Rule màu khi so sánh cùng kỳ

- dương: xanh
- âm: đỏ

Áp dụng cho:
- doanh thu
- lương tạm tính
- các cột tỷ lệ so sánh doanh thu

---

## 4. Chỉ số chuẩn

### 4.1 KPI

- Ý nghĩa: điểm hiệu suất tổng hợp
- Công thức:
  - `%SLA xử lý x 40% + %SLA 1st x 30% + %Backlog trong ngày x 30%`
- Đơn vị hiển thị: `%`
- Target: `90%`
- Rule màu:
  - dưới `90%`: đỏ
  - từ `90%` trở lên: xanh
- Vai trò áp dụng:
  - Staff
  - Leader
  - Manager
  - Director

### 4.2 %SLA xử lý

- Ý nghĩa: tỷ lệ phiếu xử lý hoàn tất trong SLA deadline
- Công thức:
  - `Phiếu đạt / Tổng phiếu`
- Đơn vị hiển thị: `%`
- Target: `90%`
- Rule màu:
  - dưới `90%`: đỏ
  - từ `90%` trở lên: xanh
- Layer chi tiết:
  - Hối Giao Lấy Trả
  - Khiếu Nại
  - Thay Đổi Thông Tin
  - Tư Vấn
- Công thức layer chi tiết:
  - giống công thức tổng, tính trên từng loại ticket

### 4.3 %SLA 1st

- Ý nghĩa: tỷ lệ phản hồi đầu tiên trong SLA 1 giờ
- Công thức:
  - `Phiếu đạt SLA phản hồi đầu tiên / Tổng phiếu`
- Đơn vị hiển thị: `%`
- Target: `90%`
- Rule màu:
  - dưới `90%`: đỏ
  - từ `90%` trở lên: xanh

### 4.4 %Backlog trong ngày

- Ý nghĩa: tỷ lệ phiếu chưa xử lý xong trong ngày / tổng phiếu tạo trong ngày
- Công thức:
  - `Phiếu chưa xử lý xong trong ngày / Tổng phiếu tạo trong ngày`
- Đơn vị hiển thị: `%`
- Rule màu:
  - càng thấp càng tốt
  - cao hơn target: đỏ
  - thấp hơn target: xanh
- Layer chi tiết:
  - GLT: target `20%`
  - KN: target `30%`
  - TĐTT: target `0%`
  - TV: target `0%`

### 4.5 Backlog tồn đọng

- Ý nghĩa: số lượng ticket còn tồn theo tuổi backlog
- Đơn vị hiển thị: số lượng
- Bucket:
  - `0 đến 3 ngày`
  - `4 đến 7 ngày`
  - `8 đến 15 ngày`
  - `16 đến 30 ngày`
- Trạng thái:
  - sẽ được mang sang `Tổng quan`
  - cần review tiếp là giữ dạng biểu đồ hay thêm bảng phụ

### 4.6 Doanh thu LTC MTD

- Ý nghĩa: doanh thu LTC trong tháng hiện tại đến thời điểm MTD
- Đơn vị hiển thị: tiền
- Rule màu khi so sánh cùng kỳ:
  - dương: xanh
  - âm: đỏ

### 4.7 Doanh thu runrate

- Ý nghĩa: doanh thu ước tính cả tháng theo tiến độ hiện tại
- Đơn vị hiển thị: tiền

### 4.8 Lương tạm tính

- Ý nghĩa: giá trị lương tạm tính trong tháng
- Công thức:
  - `Doanh thu LTC x %KPI x 0.7%`
- Đơn vị hiển thị: `x.xxxk`
- Rule màu khi so sánh cùng kỳ:
  - dương: xanh
  - âm: đỏ

### 4.9 eForm đền bù

- Ý nghĩa: số lượng eForm theo trạng thái duyệt
- Đơn vị hiển thị: số lượng
- Trạng thái:
  - Đã duyệt
  - Đợi duyệt
  - Từ chối

### 4.10 Tiền đền bù

- Ý nghĩa: giá trị tiền đền bù theo trạng thái duyệt
- Đơn vị hiển thị: tiền
- Trạng thái:
  - Đã duyệt
  - Đợi duyệt
  - Từ chối

---

## 5. View Staff

## 5.1 Staff > Tổng quan

### Mục tiêu

- biết KPI hiện tại
- biết xu hướng theo tháng
- biết 3 chỉ số chính đang ảnh hưởng tới KPI
- biết nên ưu tiên cải thiện gì trước

### Bố cục

1. Biểu đồ KPI
2. Biểu đồ `%SLA xử lý`, `%SLA 1st`, `%Backlog trong ngày`
3. Khối `Bạn ưu tiên cải thiện gì trước`
4. Bảng xếp hạng KPI Nhân Viên

### Chart 1: Biểu đồ KPI

- Loại chart:
  - line chart 2 trục
- Trục X:
  - tháng `01 -> MTD`
- Trục Y trái:
  - `% KPI`
- Trục Y phải:
  - `Xếp hạng`
- Series:
  - `KPI`
  - `Xếp hạng`
- Tooltip:
  - tháng
  - KPI
  - xếp hạng
- Rule label:
  - hiển thị số đủ ở các tháng
  - không bị cắt ở đầu và cuối line
- Màu:
  - KPI: xanh dương
  - Xếp hạng: cam
- Dữ liệu:
  - `tmp_mapped_staff_monthly_from_demo2.csv`

### Chart 2: Biểu đồ %SLA xử lý, %SLA 1st, %Backlog trong ngày

- Loại chart:
  - combo chart
- Trục X:
  - tháng `01 -> MTD`
- Trục Y:
  - `%`
- Series:
  - `%SLA xử lý` = line
  - `%SLA 1st` = line
  - `%Backlog trong ngày` = bar
- Bộ lọc:
  - Tổng
  - Hối Giao Lấy Trả
  - Khiếu Nại
  - Thay Đổi Thông Tin
  - Tư Vấn
- Tooltip:
  - tháng
  - 3 chỉ số tương ứng theo bộ lọc đang chọn
- Rule label:
  - line hiển thị số
  - label của bar nằm trong bar, sát đáy
- Màu:
  - `%SLA xử lý`: cam
  - `%SLA 1st`: xanh ngọc
  - `%Backlog trong ngày`: đỏ
- Dữ liệu:
  - `tmp_mapped_staff_monthly_from_demo2.csv`

### Khối ưu tiên cải thiện

- Loại hiển thị:
  - 3 card ngang
- Mục tiêu:
  - nêu 3 yếu tố quan trọng cần cải thiện
  - sắp theo thứ tự tác động mạnh đến KPI
- Wording:
  - không dùng từ `vượt ngưỡng` cho backlog
  - backlog là chỉ số càng thấp càng tốt
- Thứ tự ưu tiên chuẩn:
  1. `%SLA xử lý` vì chiếm `40%`
  2. `%Backlog trong ngày` vì chiếm `30%`
  3. `%SLA 1st` vì chiếm `30%`

### Bảng: Bảng xếp hạng KPI Nhân Viên

- Cột:
  - Hạng
  - Mã NV
  - Tên nhân viên
  - Team
  - Số lượng ticket
  - Tổng KPI
  - % SLA
  - % SLA 1st
  - % Backlog
- Filter:
  - Tháng
  - Team
  - Tên hoặc mã NV
  - Hiển thị `20 / 50 / 100 / toàn bộ`
- Rule:
  - khung chỉ xem được `10 dòng`
  - từ dòng `11` phải cuộn
  - có nút `Tải dữ liệu`
  - export = toàn bộ dữ liệu theo filter + sort hiện tại
- Dữ liệu:
  - `tmp_mapped_staff_monthly_from_demo2.csv`

---

## 5.2 Staff > Ticket

### Trạng thái

Page này vẫn tồn tại trong logic và tài liệu nhưng hiện tại sẽ ẩn khỏi giao diện.

### Mục tiêu

- theo dõi ticket chưa xử lý hoàn tất
- biết trạng thái SLA hiện tại
- biết backlog tồn đọng theo tuổi tồn

### Bố cục

1. Trạng thái SLA xử lý
2. Biểu đồ Backlog tồn đọng (Aging)
3. Bảng chi tiết ticket

### Chart: Trạng thái SLA xử lý

- Loại chart:
  - donut chart
- Thành phần:
  - Còn hạn
  - Trễ hạn
- Tooltip:
  - trạng thái
  - số ticket
  - tỷ lệ
- Rule text:
  - subtitle in nghiêng
  - nội dung:
    - `Click vào từng phần để lọc nhanh danh sách ticket chưa xử lý`
- Màu:
  - Còn hạn: xanh
  - Trễ hạn: đỏ
- Dữ liệu:
  - `demo - backlog.csv`

### Chart: Biểu đồ Backlog tồn đọng (Aging)

- Loại chart:
  - stacked horizontal bar chart
- Series:
  - Từ 0 đến 3 ngày
  - Từ 4 đến 7 ngày
  - Từ 8 đến 15 ngày
  - Từ 16 đến 30 ngày
- Tooltip:
  - loại ticket
  - bucket tuổi tồn
  - số lượng
- Rule text:
  - subtitle in nghiêng
  - nội dung:
    - `Click vào từng phần của biểu đồ để lọc danh sách ticket tồn đọng`
- Màu:
  - 0-3 ngày: xanh
  - 4-7 ngày: vàng
  - 8-15 ngày: cam
  - 16-30 ngày: đỏ
- Dữ liệu:
  - `demo - backlog.csv`

### Bảng: Bảng chi tiết ticket

- Cột:
  - STT
  - Thời gian tạo
  - Agent ID
  - Ticket ID
  - Nguồn
  - Mã đơn
  - Loại ticket
  - Lý do
  - Backlog ngày
  - Trạng thái
- Filter:
  - theo chart SLA xử lý
  - theo chart backlog
  - Hiển thị `20 / 50 / 100 / toàn bộ`
- Rule:
  - khung chỉ xem được `10 dòng`
  - từ dòng `11` phải cuộn
  - có dòng footer:
    - `Đang hiển thị x/y ticket...`
  - có nút `Tải dữ liệu`
- Dữ liệu:
  - `demo - backlog.csv`

---

## 5.3 Staff > Doanh Thu

### Mục tiêu

- theo dõi doanh thu LTC MTD
- theo dõi Client ID đang chăm sóc
- theo dõi lương tạm tính

### Điều kiện hiển thị

- chỉ hiện với:
  - `B2C`
  - `Big Clients`

### Bố cục

1. Card Doanh thu
2. Card Client ID đang chăm sóc
3. Card Lương tạm tính + mini trend
4. Biểu đồ doanh thu và Client ID đang chăm sóc
5. Bảng danh sách Client ID hiện tại

### Card Doanh thu

- Nội dung:
  - giá trị Doanh thu
  - so sánh cùng kỳ tháng trước
- Rule màu:
  - dương: xanh
  - âm: đỏ

### Card Client ID đang chăm sóc

- Nội dung:
  - số lượng Client ID hiện tại

### Card Lương tạm tính

- Nội dung:
  - giá trị lương tạm tính
  - so sánh cùng kỳ tháng trước
  - mini trend theo tháng
  - công thức ở bottom:
    - `Công thức lương = Doanh thu LTC x %KPI x 0.7%`
- Rule màu:
  - dương: xanh
  - âm: đỏ

### Chart: Biểu đồ doanh thu và Client ID đang chăm sóc

- Loại chart:
  - line chart 2 trục
- Trục X:
  - tháng `01 -> MTD`
- Trục Y trái:
  - doanh thu LTC
- Trục Y phải:
  - số Client ID
- Series:
  - Doanh thu LTC
  - Client ID đang chăm sóc
- Tooltip:
  - tháng
  - doanh thu LTC
  - số Client ID
- Rule label:
  - không bị cắt ở đầu/cuối
  - trục được nới để nhìn thấy label max
- Dữ liệu:
  - `tmp_mapped_staff_monthly_from_demo2.csv`
  - `tmp_mapped_client_mtd_from_cso.csv`

### Bảng: Bảng danh sách Client ID hiện tại

- Cột:
  - STT
  - ID Khách Hàng
  - Tên Khách Hàng
  - Phân hạng
  - Ngày lấy thành công
  - Sales Owner
  - Doanh thu LTC MTD
  - Doanh thu LTC runrate
  - DT MTD cùng kỳ N-1
  - DT MTD cùng kỳ N-2
  - Tỷ lệ DT MTD/MTD N-1
  - Tỷ lệ DT MTD/MTD N-2
- Header xuống tối đa 2 dòng để tránh kéo ngang quá nhiều
- Filter:
  - Hiển thị `20 / 50 / 100 / toàn bộ`
- Sort:
  - cho phép sort các cột chính
- Rule:
  - Staff chỉ nhìn thấy các Client ID mà ID NV đó đang chăm sóc
  - khung chỉ xem được `10 dòng`
  - từ dòng `11` phải cuộn
  - cột `Ngày lấy thành công` nếu chậm hơn hôm nay `7 ngày` thì tô đỏ
  - có footer `Đang hiển thị x/y khách hàng...`
  - có nút `Tải dữ liệu`
- Dữ liệu:
  - `tmp_mapped_client_mtd_from_cso.csv`

---

## 5.4 Staff > Đền bù

### Trạng thái

Đền bù sẽ là tab riêng, không nằm trong Tổng quan.

### Mục tiêu

- theo dõi eForm đền bù
- theo dõi số tiền đền bù theo trạng thái

### Bố cục đề xuất

1. Biểu đồ eForm đền bù
2. Biểu đồ tiền đền bù
3. Bảng danh sách eForm đền bù

### Chart: Biểu đồ eForm đền bù

- Loại chart:
  - stacked column chart
- Series:
  - Đã duyệt
  - Đợi duyệt
  - Từ chối
- Rule màu:
  - Đã duyệt xanh
  - Đợi duyệt vàng
  - Từ chối đỏ

### Chart: Biểu đồ tiền đền bù

- Loại chart:
  - stacked horizontal bar chart
- Series:
  - Đã duyệt
  - Đợi duyệt
  - Từ chối
- Rule label:
  - format `x.xxM` hoặc `x.xxB`
  - không bị cắt bên phải

### Bảng: Bảng danh sách eForm đền bù

- Cột đề xuất:
  - STT
  - Mã eForm
  - Agent ID
  - Tên nhân viên
  - Team
  - Trạng thái
  - Ngày tạo
  - Ngày duyệt
  - Lý do từ chối
  - Giá trị đền bù

---

## 6. View Leader

## 6.1 Leader > Tổng quan

### Mục tiêu

- theo dõi KPI nhóm leader quản lý
- so sánh leader với nhau
- so sánh nhân viên trong phạm vi leader

### Nguyên tắc

- view leader dùng shell giống staff
- có thêm `BXH KPI Leader` đứng trước `BXH KPI Nhân Viên`

### Bố cục

1. Biểu đồ KPI
2. Biểu đồ `%SLA xử lý`, `%SLA 1st`, `%Backlog trong ngày`
3. Khối `Bạn ưu tiên cải thiện gì trước`
4. Bảng xếp hạng KPI Leader
5. Bảng xếp hạng KPI Nhân Viên
6. Bảng danh sách NV leader quản lý

### Bộ lọc cần thêm cho Leader

Leader cần thêm bộ lọc nhân viên để xem:
- Biểu đồ KPI
- Biểu đồ `%SLA xử lý`, `%SLA 1st`, `%Backlog trong ngày`

Đề xuất vị trí:
- đặt ngay phía trên 2 chart
- cùng hàng với chọn tháng

Logic:
- mặc định: xem toàn bộ nhóm leader
- khi chọn 1 nhân viên: chart đổi sang dữ liệu của nhân viên đó

### Bảng: Bảng xếp hạng KPI Leader

- Cột:
  - Hạng
  - Leader ID
  - Tên Leader
  - SL NV
  - Group
  - Tổng KPI
  - % SLA xử lý
  - % SLA 1st
  - % Backlog
- Filter:
  - Tháng
  - tìm theo leader hoặc group
  - Hiển thị `20 / 50 / 100 / toàn bộ`
- Rule:
  - khung chỉ xem được `10 dòng`
  - từ dòng `11` phải cuộn
  - có nút `Tải dữ liệu`
- Dữ liệu:
  - `BXH_Leader.csv`

### Bảng: Bảng xếp hạng KPI Nhân Viên

- dùng cùng logic và cùng bố cục với view staff
- hiện tại phải hiển thị giống staff

### Bảng: Bảng danh sách NV của Leader quản lý

- Cột:
  - ID NV
  - Họ và tên
  - Ưu tiên 1
  - Ưu tiên 2
  - Ưu tiên 3
- Mục tiêu:
  - cho leader nhìn trực tiếp từng nhân viên đang cần cải thiện gì
- Rule:
  - khung chỉ xem được `10 dòng`
  - các cột được sort
  - có thể thêm tải dữ liệu sau

---

## 6.2 Leader > Ticket

### Trạng thái

Page này vẫn tồn tại trong logic và tài liệu nhưng hiện tại sẽ ẩn khỏi giao diện.

### Mục tiêu

- theo dõi ticket trong phạm vi leader
- theo dõi SLA và backlog của nhóm

### Ghi chú

- giao diện nên giữ cùng shell với staff
- nếu chưa có dữ liệu team-level thật, có thể reuse logic staff theo phạm vi leader quản lý

---

## 6.3 Leader > Doanh Thu

### Mục tiêu

- theo dõi doanh thu của nhóm leader quản lý
- theo dõi Client ID của nhóm

### Điều kiện hiển thị

- chỉ với nhóm có doanh thu

### Trạng thái dữ liệu hiện tại

- `BXH_Leader.csv`:
  - đủ cho KPI/snapshot leader
- `revenue_Leader.csv`:
  - hiện mới có số thật tháng `4`
- tháng `1-3`:
  - có thể dùng số demo để hiển thị trend

### Mapping nhóm

- `Vùng 1/2/3` -> `B2C Vùng 1/2/3`
- `BD NORTH / SOUTH` -> `B2C HN/HCM`
- `B2C BD` = tổng `B2C HN/HCM`
- `B2C Vùng` = tổng `B2C Vùng 1/2/3`
- `SME` = tổng toàn bộ team

### Rule bảng client

- Leader hiển thị toàn bộ Client ID có ID NV chăm sóc thuộc phạm vi leader quản lý

### Mở rộng sau

- sẽ có thêm `Bảng doanh thu theo NV`
- dữ liệu sẽ bổ sung sau

---

## 6.4 Leader > Đền bù

### Trạng thái

Đền bù sẽ là tab riêng, không nằm trong Tổng quan.

### Mục tiêu

- theo dõi đền bù trong phạm vi leader
- biết team nào / nhân viên nào có đền bù nhiều

---

## 7. View Manager / Director

## 7.1 Manager / Director > Tổng quan

### Mục tiêu

- nhìn toàn cảnh nhiều team / nhiều leader
- biết khu vực nào, team nào cần ưu tiên
- follow team hoặc leader có vấn đề

### Trạng thái

- chưa chốt giao diện cuối
- có thể dùng chung 1 shell
- khác nhau ở:
  - scope dữ liệu
  - bộ lọc
  - quyền drill-down

### Khối đề xuất

1. Snapshot toàn cảnh
2. Trend KPI / SLA / Backlog theo tháng
3. So sánh team / leader
4. Top team cần ưu tiên
5. Top nhân sự dưới chuẩn

### Ghi chú

- hiện tại làm Staff và Leader trước
- Manager / Director làm sau

---

## 8. Rule hiển thị chung

- `%` hiển thị:
  - số tròn: `xx%`
  - số lẻ: `xx.xx%`
- doanh thu / tiền:
  - từ `1,000,000,000` trở lên: `x.xxB`
  - dưới `1,000,000,000`: `x.xxM`
- lương tạm tính:
  - `x.xxxk`
- bảng mặc định hiển thị `20` dòng
- có chọn:
  - `20`
  - `50`
  - `100`
  - `toàn bộ`
- các bảng dữ liệu chi tiết chỉ xem được `10 dòng`
- từ dòng `11` phải cuộn
- `Tải dữ liệu` = tải toàn bộ dữ liệu theo filter + sort hiện tại
- Team / Group / title section phải là UTF-8 sạch
- `Doanh Thu` chỉ hiện với `B2C / Big Clients`
- `Ticket` hiện tại tạm ẩn khỏi UI nhưng vẫn giữ trong logic/tài liệu
- `Đền bù` là tab riêng, không nằm trong `Tổng quan`
- Staff và Leader dùng chung `BXH KPI Nhân Viên`
- Leader có thêm `BXH KPI Leader` đứng trước
- dữ liệu update `1 lần/ngày`
- dữ liệu Staff / Leader nào thiếu sẽ tạm dùng số demo, DA bổ sung sau

---

## 9. Nguồn dữ liệu hiện tại

### 9.1 Staff

- `tmp_mapped_staff_monthly_from_demo2.csv`
  - nguồn monthly đã map với `sqllab_employee`
  - chỉ lấy `status = 1`

- `tmp_mapped_client_mtd_from_cso.csv`
  - nguồn client MTD đã map từ `CSO`
  - map theo `agent_id_cso_1`, `agent_id_cso_2`
  - có bổ sung `rank` từ file revenue theo `Client ID`

### 9.2 Leader

- `BXH_Leader.csv`
  - dữ liệu KPI leader

- `revenue_Leader.csv`
  - dữ liệu doanh thu leader

### 9.3 Ticket

- `demo - backlog.csv`
  - hiện dùng cho page Ticket

### 9.4 Đền bù

Hiện chưa chốt file chi tiết chính thức.

Hiện tại mới có số monthly tổng hợp.  
Nếu chỉ có monthly tổng hợp:
- làm được chart
- không đủ để làm bảng chi tiết đầy đủ

---

## 10. Claim

Claim sẽ có shell riêng cho:
- Staff Claim
- Leader Claim

Trạng thái:
- làm sau cùng
- hiện chưa trộn vào Staff / Leader thường

---

## 11. Các điểm còn mở

1. Manager và Director sẽ dùng chung shell hay tách 2 route riêng?
2. Aging trong Tổng quan sẽ giữ dạng biểu đồ hay thêm bảng phụ?
3. Dữ liệu leader tháng `1/2/3` sẽ do DA cung cấp hay tiếp tục dùng số demo?
4. DA sẽ cấp file chi tiết eForm / đền bù riêng hay chỉ số monthly tổng hợp?
5. Long-term cấu trúc dữ liệu sẽ dùng mô hình 3 file tạm hay 4 file dim/fact chuẩn?

### Giải thích thêm cho 2 điểm cuối

#### File eForm / đền bù chi tiết dùng chính thức là gì?

Ý của câu hỏi này là:
- tab `Đền bù` nếu muốn có bảng chi tiết đầy đủ
- cần biết DA sẽ cấp file nào làm nguồn chính thức

Nếu chỉ có số monthly:
- làm được chart
- không làm được bảng chi tiết chuẩn

#### Long-term 3 file hay 4 file dim/fact là gì?

Ngắn hạn:
- có thể dùng `3 file` để chạy nhanh

Dài hạn:
- mô hình bền hơn là `4 file`:
  - `dim_employee`
  - `fact_staff_monthly`
  - `fact_ticket_detail`
  - `fact_client_mtd`

Lợi ích:
- dễ bảo trì
- dễ map role / hierarchy
- dễ mở rộng cho Manager / Director / Claim




## Team-Group Common Rule

- Team is higher level: B2C / C2C / Big Clients.
- Group is detailed under Team:
  - B2C groups: B2C - Vung 1/2/3, B2C - HN 1..n, B2C - HCM 1..n
  - C2C groups: C2C - Vung 1/2/3
  - Big Clients: Group = Team = Big Clients
- Hierarchy: Team > Group > Employee.
