# Dashboard

## Rule nhập file

Mỗi lần thay file trong `src/data/raw`, luôn chạy:

```bash
npm run check:inputs
```

Nếu có lỗi, dừng ngay và export/import lại file nguồn. Không vá tiếp trong UI hay thêm mock mới để che lỗi dữ liệu.

## Tiêu chí kiểm tra

- File phải đọc được dưới UTF-8.
- File không được có dấu hiệu mojibake như `NhÃ¢n viÃªn`, `TÃªn NV`, `chÆ°a`.
- File phải có đủ header bắt buộc.
- `demo - backlog.csv` và `nhân sự C2C - DS_NV.csv` được phép có dòng mở đầu thừa, nhưng vẫn phải chứa header thật bên trong file.

## Hành vi bắt buộc trong code

- Khi import file raw vào app, luôn validate trước khi parse.
- Nếu file lỗi, app phải báo rõ tên file để kiểm tra và input lại.
- Ưu tiên sửa file nguồn đúng ngay từ đầu, không tạo thêm nhiều file/code để vá dữ liệu hỏng.

## Rule hiển thị phần trăm

- Tất cả giá trị `%` trong UI phải dùng chung formatter.
- Nếu giá trị là số chẵn, hiển thị theo dạng `xx%`.
- Nếu giá trị có phần thập phân, hiển thị theo dạng `xx.xx%`.
- Không dùng `toFixed(1)` trực tiếp trong component đang chạy.

## Bộ file hiện tại

- `src/data/raw/demo - demo.csv`
- `src/data/raw/demo - backlog.csv`
- `src/data/raw/sqllab_employee_sme_20260416T193504.csv`
- `src/data/raw/nhân sự C2C - DS_NV.csv`
