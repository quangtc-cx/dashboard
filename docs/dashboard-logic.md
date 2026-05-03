# Dashboard Logic

## 1. Mục đích

Dashboard này là hệ thống:
- theo dõi hiệu suất
- tổng hợp KPI
- định hướng ưu tiên cải thiện

Dashboard này **không phải** hệ thống xử lý ticket trực tiếp.

Luồng đúng là:

```text
Dashboard KPI
-> nhìn ra chỉ số / nhóm việc cần ưu tiên
-> quay sang hệ thống ticket chính để xử lý
```

## 2. Nhóm người dùng

### Staff
- Xem hiệu suất cá nhân
- Biết mình đang ở đâu
- Biết chỉ số nào đang kéo KPI xuống
- Biết nên ưu tiên nhóm việc nào trước

### Leader
- Dùng shell giống Staff
- Có thêm `BXH KPI Leader` trước `BXH KPI Nhân Viên`
- Xem team/phạm vi mình quản lý
- So sánh nhân viên trong phạm vi quản lý

### Manager / Director
- Chưa phải scope hiện tại
- Sẽ làm sau

### Claim
- Tạm thời chưa làm
- Sẽ có view riêng sau

## 3. Các page hiện tại

### Staff
- `Tổng quan`
- `Ticket`
- `Doanh Thu`

`Doanh Thu` chỉ hiện với:
- `B2C`
- `Big Clients`

`C2C` không có page `Doanh Thu`

### Leader
- `Tổng quan`
- `Ticket`
- `Doanh Thu` nếu thuộc nhóm có doanh thu

Leader đang dùng cùng shell với Staff để dễ mở rộng thêm tính năng sau này.

## 4. Logic KPI

KPI dùng chung cho các nhóm:

```text
KPI = %SLA xử lý x 40% + %SLA 1st x 30% + %Backlog trong ngày x 30%
```

### Ý nghĩa các thành phần

#### %SLA xử lý
- Đo tỷ lệ ticket xử lý hoàn tất trong thời gian SLA cam kết
- Target chung: `90%`
- Có layer 2:
  - `GLT`
  - `KN`
  - `TĐTT`
  - `TV`

#### %SLA 1st
- Đo tỷ lệ phản hồi đầu tiên đúng SLA
- Target: `90%`
- Tỷ trọng KPI: `30%`

#### %Backlog trong ngày
- Đo tỷ lệ ticket chưa xử lý xong trong ngày / tổng ticket tạo trong ngày
- Tỷ trọng KPI: `30%`
- Số càng thấp càng tốt
- Layer 2:
  - `GLT`: target `20%`
  - `KN`: target `30%`
  - `TĐTT`: target `0%`
  - `TV`: target `0%`

## 5. Logic lương / doanh thu

### B2C / Big Clients

```text
Lương tạm tính = Doanh thu LTC x %KPI x 0.7%
```

Các nhóm này có:
- page `Doanh Thu`
- chart doanh thu
- bảng Client ID

### C2C
- Trọng tâm là KPI
- Không có page `Doanh Thu`

## 6. Logic dữ liệu hiện tại

### Staff overview
Nguồn chính:
- `src/data/raw/tmp_mapped_staff_monthly_from_demo2.csv`

Dùng cho:
- KPI
- chart KPI theo tháng
- `%SLA xử lý`
- `%SLA 1st`
- `%Backlog trong ngày`
- lương tạm tính
- doanh thu LTC
- runrate
- eForm / tiền đền bù

### Staff revenue
Nguồn chính:
- `src/data/raw/tmp_mapped_client_mtd_from_cso.csv`

Dùng cho:
- bảng `Danh sách Client ID hiện tại`
- chart doanh thu và Client ID

### Staff ticket
Nguồn chính:
- `src/data/raw/demo - backlog.csv`

Dùng cho:
- trạng thái SLA xử lý
- backlog aging
- bảng chi tiết ticket

### Leader overview
Nguồn chính:
- `src/data/raw/BXH_Leader.csv`
- dữ liệu tháng 1, 2, 3 hiện đang là số demo suy ra từ tháng 4

### Leader revenue
Nguồn chính:
- `src/data/raw/revenue_Leader.csv`
- dữ liệu hiện mới chắc chắn có tháng 4

## 7. Mapping dữ liệu

### Staff
- map từ `demo 2.csv` với `sqllab_employee...csv`
- chỉ lấy người có `status = 1`
- các dòng không map được vào `sqllab_employee` thì bỏ qua

### Revenue staff
- map từ `CSO.csv`
- dùng:
  - `agent_id_cso_1`
  - `agent_id_cso_2`
- bổ sung `rank` từ `revenue.csv` theo `client_id`

### Leader
- map theo:
  - diagrams
  - hierarchy
  - performance/team đã chốt

Rule hiện tại:
- `Vùng 1/2/3` -> `B2C Vùng 1/2/3`
- `BD NORTH/SOUTH` -> `B2C HN/HCM`
- `B2C BD` = tổng B2C HN/HCM
- `B2C Vùng` = tổng Vùng 1/2/3
- `SME` = tổng toàn bộ team

## 8. Login demo

Login demo hiện có 2 role:
- `Staff`
- `Leader`

### Staff demo
- lấy 10 staff demo
- loại các trường hợp Claim

### Leader demo
- lấy leader thật dùng cho view leader
- loại Claim leader trong luồng hiện tại

## 9. Các bảng dữ liệu chi tiết

Các bảng chi tiết hiện dùng chung rule:
- mặc định hiển thị `20`
- có chọn:
  - `20`
  - `50`
  - `100`
  - `Toàn bộ`
- khung chỉ thấy khoảng `10 dòng`
- xem dòng tiếp theo phải cuộn
- có nút `Tải dữ liệu`

Rule export:
- tải toàn bộ dữ liệu theo filter/sort hiện tại
- không chỉ tải số dòng đang thấy trong bảng

## 10. Cách app hoạt động

Luồng tổng quát:

```text
raw csv
-> parseCsv / parseCsvRows
-> normalize / mapping trong dashboardData.js
-> page view
-> chart / table / ranking
```

### Các file chính đang dùng

#### App shell
- `src/App.jsx`

#### Login
- `src/pages/StaffLoginClean.jsx`

#### Staff
- `src/pages/StaffViewRestored.jsx`

#### Leader
- `src/pages/LeaderViewClean.jsx`

#### Data layer
- `src/data/dashboardData.js`
- `src/data/backlogDataClean.js`

#### CSV parser
- `src/utils/csv.js`

## 11. Lưu ý kỹ thuật quan trọng

### UTF-8 BOM
Các file csv UTF-8 BOM phải được bóc BOM khi parse.

Parser hiện tại đã xử lý việc này trong:
- `src/utils/csv.js`

### Những gì chưa làm xong
- Manager / Director view
- Claim view
- Chuẩn hóa long-term data model với DA
- Dữ liệu trend thật nhiều tháng cho Leader

## 12. Hướng làm tiếp

Ưu tiên hiện tại:
1. Ổn định Staff view với data thật
2. Ổn định Leader view với data thật tháng 4
3. Chuẩn hóa mapping leader/employee theo hierarchy
4. Chốt data contract dài hạn với DA



## Team-Group Common Rule

- Team is higher level: B2C / C2C / Big Clients.
- Group is detailed under Team:
  - B2C groups: B2C - Vung 1/2/3, B2C - HN 1..n, B2C - HCM 1..n
  - C2C groups: C2C - Vung 1/2/3
  - Big Clients: Group = Team = Big Clients
- Hierarchy: Team > Group > Employee.
