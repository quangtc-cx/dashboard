Tài liệu này định nghĩa hệ thống phân cấp nội bộ dùng để phân quyền trên Dashboard.

## 1. Quy tắc Trạng thái (Status Rule)
- Hệ thống chỉ xử lý và hiển thị nhân sự có **Status = 1** (Đang làm việc).
- Status = 0 (Đã nghỉ) và Status = -1 (Thai sản) sẽ bị loại bỏ khỏi các sơ đồ và bộ lọc.

## 2. Hệ thống Cấp độ Dashboard (3-Level Model)

| Cấp | Thuật ngữ | Quyền hạn (Data Scope) |
| :--- | :--- | :--- |
| **LV1** | **Director / Manager** | - **Director (CX Team)**: Xem toàn bộ B2C, C2C, Big Clients. <br/> - **Manager**: Xem toàn bộ bộ phận mình phụ trách. |
| **LV2** | **Supervisor / Lead** | Xem dữ liệu của Team/Vùng/Nhóm phụ trách. |
| **LV3** | **Staff** | Chỉ xem dữ liệu cá nhân (Agent ID). |

## 3. Danh sách Đặc quyền & Ngoại lệ

### Nhóm CX (Hệ thống & Chiến lược)
- **Nguyễn Thanh Tú Anh (2039971)**: Quyền **LV1** (Director scope).
- **Trần Chí Quảng (1709386)**: **Super Admin** (Quyền cao nhất, người thiết kế hệ thống).
- **Lưu Nguyễn Phú An (2041791)**: **Super Admin** (Quyền cao nhất, người thiết kế hệ thống).
- **Trần Hoài Linh (3135462)**: Quyền **LV1** (Director scope).

### Nhóm Quản lý LV1 (Theo Bộ phận)
- **C2C**: Lê Thái Dương (1874359), Đỗ Đình Thương (1714852), Hoàng Giang (3036302).
- **B2C**: Phạm Hữu Thiện (1714512).
- **Big Clients**: **Mai Hiệu (2202420)**.

### Nhóm Quản lý LV2 (Team/Vùng)
- **B2C**: Các Supervisor (Ngọc Trâm - Team 01), Team Leader (Thơm - Team 02, My - Team 03), BDM.
- **C2C**: 4 Lead ngoại lệ (Như, Hiệp, P.Trang, D.Trang).
- **Big Clients**: Nguyễn Lê Bích Hồng (Claim Leader BC).

### Nhóm Quản lý LV3 (Hỗ trợ/Staff đặc thù)
- **Big Clients**: Ngô Minh Hiệu (3153056) - Trực thuộc Bích Hồng.

## 4. Quy tắc "Acting" & "BD"
- Chức danh có `Acting` được coi như Quản lý thực thụ.
- BDM thuộc bộ phận B2C. Mỗi BDM quản lý một nhóm nhỏ cấp dưới.
