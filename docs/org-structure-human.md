# Sơ Đồ Tổ Chức Theo Mô Tả Con Người

## Bản cây cấp bậc (đầy đủ đến LV4)

```text
LV1
- Nguyễn Hoài Anh
- Nguyễn Thanh Tú Anh
- Trần Chí Quảng

LV2
- C2C: Hoàng Giang, Đỗ Đình Thương, Lê Thái Dương
- B2C: Phạm Hữu Thiện
- Big Clients: Mai Hiệu

LV3 (nhóm quản lý trực tiếp)
- LV3.1 CS / CSKH
  - C2C (3 bạn ngoại lệ)
    - Lâm Thái Hiệp (Vùng 2)
    - Phạm Lê Minh Trang (Vùng 3)
    - Đỗ Quỳnh Như (Vùng 1)
  - B2C - Vùng (3 Leader của Vùng)
    - Từ Thị Ngọc Trâm (B2C - Vùng 1)
    - Trần Ngọc Quang Thơm (B2C - Vùng 2)
    - Trần Lâm Thị Tiểu My (B2C - Vùng 3)
  - B2C - BD (B2C - HCM/HN 1..n)
    - Nguyễn Thị Minh Đan (B2C - HN 4)
    - Bùi Thị Lan Anh (B2C - HN 3)
    - Nguyễn Bùi Minh Ngọc (B2C - HN 1)
    - Vũ Lê Duy (B2C - HN 2)
    - Nguyễn Sơn Lâm (B2C - HN 7)
    - Nguyễn Hữu Nghĩa (B2C - HN 6)
    - Hồ Thị Ngọc Kiều (B2C - HCM 1)
    - Thái Hoàng Đạt (B2C - HCM 3)
    - Đỗ Xuân Thân (B2C - HCM 6)
    - Bùi Công Huân (B2C - HCM 4)
- LV3.2 Claim
  - C2C: Đào Thị Minh Trang
  - Big Clients: Nguyễn Thị Bích Hồng
  - B2C: Huỳnh Thị Quỳnh Như
- LV3.3 (CC)
  - Phan Đoàn Phương Anh

LV4
- Dưới LV3.1 (CS / CSKH)
  - Staff C2C theo từng Vùng (Vùng 1 / Vùng 2 / Vùng 3)
  - Staff B2C theo từng Vùng (B2C - Vùng 1 / 2 / 3)
  - Staff B2C - BD theo từng nhóm (B2C - HN 1..n, B2C - HCM 1..n)
- Dưới LV3.2 (Claim)
  - Staff Claim C2C
  - Staff Claim B2C
  - Staff Claim Big Clients
- Dưới LV3.3 (CC)
  - Staff CC
```

## Ghi chú
- Đã bỏ phần Mermaid theo yêu cầu.
- Danh sách B2C - BD map từ `group_name` trong file `sqllab_employee_sme_20260416T193504.csv` theo quy tắc:
  - `Field Sales North Team n` -> `B2C - HN n`
  - `Field Sales South Team n` -> `B2C - HCM n`
- Nhận biết staff under từng nhánh:
  - C2C Vùng 1/2/3: lấy từ file `nhân sự C2C - DS_NV.csv` theo cột `Team` (`C2C_Vung_1/2/3`).
  - B2C Vùng, B2C-BD, Claim: lấy từ `sqllab_employee_sme_20260416T193504.csv` theo `group_name`.

## Mapping View Dashboard Theo Level
- `Staff View`: dùng cho `LV4`.
- `Leader View`: dùng cho `LV3`.
- `Manager/Director View`: dùng cho `LV2` và `LV1`.
