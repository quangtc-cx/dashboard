# Dashboard Handbook

## 1. Muc dich tai lieu

Day la tai lieu trung tam duy nhat cua du an.

Tu nay:

- Chi cap nhat tai lieu o file nay.
- Khong tao them file `.md` song song cho cung mot noi dung.
- File `docs/org-structure-human.md` va thu muc `.antigravity/rules` chi giu vai tro tai nguyen tham chieu.

## 2. Dinh vi san pham

San pham nay la:

- dashboard theo doi hieu suat
- he thong tinh toan va hien thi KPI
- cong cu dinh huong uu tien hanh dong

San pham nay khong phai:

- he thong xu ly ticket chinh
- agent workspace de thao tac truc tiep tren ticket
- ticket console realtime

Logic su dung:

```text
Dashboard KPI
-> nhin ra van de
-> xac dinh uu tien
-> quay lai he thong ticket chinh de xu ly
```

## 3. Nhom nguoi xem

### LV1 - Manager

- xem nhieu team / nhieu scope minh phu trach
- biet team nao dang yeu
- biet chi so nao keo hieu suat xuong
- biet thu tu uu tien xu ly theo team, leader, nhan su

### Nhom Executive - Director / CX

- cung thuoc nhom goc nhin cap cao nhu Manager
- xem toan canh rong hon Manager
- co the dung chung khung view voi Manager
- khac nhau chu yeu o:
  - pham vi du lieu
  - bo loc
  - muc do drill-down

### LV2 - Leader

- xem team minh va tung nhan vien trong team
- biet ai dang thap
- biet chi so nao thap
- dung de coaching va theo doi cai thien

### LV3 - Staff

- xem ban than minh
- biet KPI hien tai
- biet chi so nao keo KPI xuong
- biet nen uu tien cai thien gi truoc

## 4. Nhom team chinh

- `B2C`
- `Big Clients`
- `C2C`

Rule:

- `B2C / Big Clients` co tab `Doanh Thu`
- `C2C` khong co tab `Doanh Thu`

## 5. Logic KPI

Cong thuc KPI dung chung cho `B2C`, `Big Clients`, `C2C`:

```text
KPI = %SLA xu ly x 40% + %SLA 1st x 30% + %Backlog trong ngay x 30%
```

### Target

#### %SLA xu ly

- Target tong: `90%`
- Layer 2:
  - `Hoi Giao Lay Tra`: `90%`
  - `Khieu Nai`: `90%`
  - `Thay Doi Thong Tin`: `90%`
  - `Tu Van`: `90%`

#### %SLA 1st

- Target tong: `90%`

#### %Backlog trong ngay

- cang thap cang tot
- Layer 2:
  - `Hoi Giao Lay Tra`: `20%`
  - `Khieu Nai`: `30%`
  - `Thay Doi Thong Tin`: `0%`
  - `Tu Van`: `0%`

## 6. Logic ticket

### Nhom ticket chinh

- `GLT` = Hoi Giao Lay Tra
- `TV` = Tu Van
- `TĐTT` = Thay Doi Thong Tin
- `KN` = Khieu Nai

### Quy tac xu ly hoan tat

- `TV`, `TĐTT`: dong ticket
- `GLT`: theo trang thai don hang hoac dong ticket, tuy `lv2`
- `KN`: dong ticket hoac thoi gian duoc duyet den bu

### Backlog ton dong

Theo doi theo so tuyet doi, chia bucket:

- `0 den 3 ngay`
- `4 den 7 ngay`
- `8 den 15 ngay`
- `16 den 30 ngay`

## 7. Logic luong

### B2C / Big Clients

Trong tam la doanh thu.

Trong UI staff dang dung:

```text
Cong thuc luong = Doanh thu LTC x %KPI x 0.7%
```

### C2C

Trong tam la KPI, khong co tab doanh thu.

## 8. Rule hien thi

### Phan tram

- so tron: `xx%`
- so le: `xx.xx%`

Khong hien thi gia tri raw kieu `0.98`.

### Bang dai

Ap dung cho:

- bang xep hang nhan vien
- bang chi tiet ticket
- bang danh sach khach hang

Rule:

- co khung cuon doc
- sticky header
- co muc hien thi:
  - `20`
  - `50`
  - `100`

### Chart phan tram

Ap dung cho:

- KPI
- %SLA xu ly
- %SLA 1st
- %Backlog trong ngay

Rule:

- dung truc phan tram
- chart can du cho cho label khong bi cat
- khong ap logic noi truc kieu doanh thu

### Chart doanh thu / tien

Ap dung cho:

- Doanh thu LTC
- Luong tam tinh
- Tien den bu

Rule:

- dung truc tien rieng
- co the noi domain de chua cho cho label
- label tien uu tien format `xx.xM` hoac `xx.xB`

## 9. Rule uu tien staff

Khoi `Ban uu tien cai thien gi truoc` phai bam theo 3 driver:

1. `%SLA xu ly`
2. `%Backlog trong ngay`
3. `%SLA 1st`

Nguyen tac:

- khong bia so luong ticket neu du lieu do khong co
- khong bia so ticket qua SLA neu du lieu do khong co
- duoc neu:
  - gia tri hien tai
  - target
  - trong so trong KPI
  - layer 2 lien quan

### Cach dien dat

- `%SLA xu ly`: nhan manh day la driver lon nhat cua KPI
- `%Backlog trong ngay`: dung cach noi `dang cao hon muc mong muon`, `can keo xuong`, `cang thap cang tot`
- `%SLA 1st`: nhan manh van chiem `30%` cong thuc KPI

## 10. Du lieu va input

### Mo hinh du lieu de xuat cho long term

Khong nen gom tat ca vao 3 file lon neu du an can cap nhat thuong xuyen.

Mau du lieu ben vung hon nen tach theo kieu:

- `master` = du lieu it doi
- `fact monthly` = du lieu tong hop theo thang
- `fact detail` = du lieu chi tiet

So do de xuat:

```text
dim_employee.csv
|-- PK: agent_id
|-- 1 dong / 1 nhan vien
|-- luu thong tin master, team, group, manager
|
|----< fact_staff_monthly.csv
|      |-- PK goi y: month_key + agent_id
|      |-- 1 dong / 1 nhan vien / 1 thang
|      |-- KPI, SLA, Backlog, doanh thu, luong, eForm, den bu
|
|----< fact_ticket_detail.csv
|      |-- PK goi y: ticket_id
|      |-- nhieu dong / 1 nhan vien / 1 thang
|      |-- du lieu ticket chi tiet de lam bang ticket, pie, aging, SLA
|
|----< fact_client_mtd.csv
       |-- PK goi y: month_key + agent_id + client_id
       |-- nhieu dong / 1 nhan vien / 1 thang
       |-- du lieu client cho page Doanh Thu
```

Quan he:

- `dim_employee.agent_id` noi voi:
  - `fact_staff_monthly.agent_id`
  - `fact_ticket_detail.agent_id`
  - `fact_client_mtd.agent_id`
- `dim_employee.manager_id` co the tro nguoc ve `dim_employee.agent_id`
  - de dung cho view `leader` va `manager`

Ket luan:

- `3 file` la tam on de demo
- `4 file` la muc hop ly de dung lau dai
- neu sau nay can mo rong, moi tinh den:
  - `dim_client.csv`
  - `fact_compensation_detail.csv`

### Template toi uu de cap nhat thuong xuyen

Bo file de xuat dung lau dai:

1. `dim_employee.csv`
2. `fact_staff_monthly.csv`
3. `fact_ticket_detail.csv`
4. `fact_client_mtd.csv`

Ly do:

- `dim_employee.csv`
  - chi doi khi nhan su thay doi
  - khong can gui lai moi thang neu khong doi

- `fact_staff_monthly.csv`
  - la file tong hop thang
  - nuoi `Tong quan`, `Bang xep hang`, `Doanh Thu`

- `fact_ticket_detail.csv`
  - la file detail lon nhat
  - nuoi `Bang chi tiet ticket`, `Trang thai SLA xu ly`, `Backlog Aging`

- `fact_client_mtd.csv`
  - la file detail cap client
  - nuoi bang client o page `Doanh Thu`

### Template 3 file chi nen dung khi

- du lieu chua lon
- chua tach duoc master va fact
- doi ky vong la import thu cong nhanh

Neu van can bo 3 file trong giai doan tam thoi, thi nen coi nhu:

```text
staff_monthly_summary.csv   <- ban tam thay cho fact_staff_monthly + mot phan dim_employee
ticket_detail_open.csv      <- ban tam thay cho fact_ticket_detail
client_mtd_list.csv         <- ban tam thay cho fact_client_mtd
```

Nhung muc tieu cuoi cung van nen la bo 4 file o tren.

Bo file raw dang dung trong repo:

- `src/data/raw/demo - demo.csv`
- `src/data/raw/demo - backlog.csv`
- `src/data/raw/sqllab_employee_sme_20260416T193504.csv`
- `src/data/raw/nhan su C2C - DS_NV.csv`

Rule input:

- File raw phai pass validation truoc khi parse.
- Neu file co dau hieu sai UTF-8, header sai hoac schema sai thi phai bao ngay.
- Lenh kiem tra:

```text
npm run check:inputs
```

## 11. Trang thai implementation hien tai

### Route chinh

- `/staff`

File chinh:

- `src/pages/StaffViewRestored.jsx`

### Component dang chay that

- `src/components/StaffOverviewDashboard.jsx`
- `src/components/PieCardClean.jsx`
- `src/components/TicketDetailTableClean.jsx`
- `src/components/StaffPerformanceRanking.jsx`
- `src/components/StaffRevenueDashboard.jsx`

## 12. Staff view hien tai

### Tab Tong quan

- Bieu do KPI
- Bieu do `%SLA xu ly, %SLA 1st, %Backlog trong ngay`
- 3 card uu tien cai thien
- Bieu do eForm den bu
- Bieu do tien den bu
- Bang xep hang KPI nhan vien

### Tab Ticket

- donut `Trang thai SLA xu ly`
- chart `Backlog aging`
- bo loc backlog
- bang `Chi tiet ticket`

### Tab Doanh Thu

Chi hien voi `B2C / Big Clients`.

Dang co:

- 3 card ben trai:
  - Doanh thu
  - Client ID dang cham soc
  - Luong tam tinh
- 1 chart lon:
  - Doanh thu LTC
  - Client ID dang cham soc
- 1 bang cuoi:
  - Danh Sach Client ID MTD

## 13. RBAC va ghi nho nghiep vu

### Model 3 cap

- `LV1`: Manager
- `Executive / CX / Director`: dung chung nhom view cap cao voi Manager, scope rong hon
- `LV2`: Leader / Supervisor / BDM / Claim Leader
- `LV3`: Staff

### Khuyen nghi view cap cao

- Khong nen tach som thanh 2 man rieng `Manager` va `Director`
- Nen dung chung 1 khung `Executive view`
- Khac nhau theo:
  - role
  - scope du lieu
  - filter
  - drill-down

Ly do:

- KPI va logic ra quyet dinh gan nhu cung mot loai
- neu tach qua som se de duplicate code va duplicate layout
- co the giu 2 route khac nhau:
  - `/manager`
  - `/director`
- nhung ca hai cung tro vao 1 component shell cap cao, chi khac props / permission

### C2C management ghi nho

- Head of C2C: `Hoang Giang`
- Acting CS C2C Manager: `Do Dinh Thuong`
- Acting CS C2C Supervisor: `Le Thai Duong`

### Ghi nho data / ky thuat

- Uu tien file employee dang `.xlsx` neu co file goc de tranh loi font.
- Cam dung hardcode `replaceAll(...)` de va tieng Viet.
- Moi thay doi UI, wording, layout, data mapping can bam theo user da duyet.

## 14. Cach cap nhat tai lieu

Moi khi thay doi:

- logic KPI
- logic ticket
- rule hien thi
- role / phan quyen
- tab staff
- input file / validation
- roadmap con lai

=> cap nhat ngay file nay.

Khong tao them file markdown moi neu noi dung da co the dat vao day.

## 15. Roadmap

### 15.1 Da lam

- Da chot `staff view` chinh thuc va dua vao man that.
- Da chot 3 tab staff hien tai:
  - `Tong quan`
  - `Ticket`
  - `Doanh Thu` cho `B2C / Big Clients`
- Da bo tab `Doanh Thu` voi `C2C`.
- Da chot bo chart staff:
  - KPI
  - `%SLA xu ly, %SLA 1st, %Backlog trong ngay`
  - eForm den bu
  - tien den bu
- Da chot khoi `Ban uu tien cai thien gi truoc`.
- Da them `20 / 50 / 100` + khung cuon cho:
  - bang xep hang nhan vien
  - bang chi tiet ticket
  - bang danh sach khach hang
- Da them filter `Team` cho bang xep hang nhan vien.
- Da them filter `Thang` cho bang xep hang nhan vien.
- Da chot page `Doanh Thu` cho staff:
  - 3 card ben trai
  - 1 chart lon doanh thu + client ID
  - bang `Danh Sach Client ID MTD`
- Da chinh light / dark mode cho cac chart chinh.
- Da chot rule input file va script kiem tra `npm run check:inputs`.
- Da don tai lieu ve 1 noi duy nhat: file nay.

### 15.2 Dang co / dang su dung

- Route chinh dang demo / van hanh la `/staff`.
- `StaffViewRestored.jsx` la page staff chinh dang chay that.
- `StaffOverviewProposal.jsx` van con de tham chieu va demo y tuong, khong phai man staff chinh.
- `docs/org-structure-human.md` va `.antigravity/rules` dang la nguon tham khao nghiep vu / to chuc.

### 15.3 Can lam tiep

1. Tiep tuc polish UI dark mode, dac biet legend, label, contrast chart.
2. Them search / sort cho bang `Danh Sach Client ID MTD`.
3. Refactor structure chinh thuc theo mapping moi:
   - `Leader = LV2`
   - `Manager + Director/CX = chung mot executive shell`
   - chi khac scope, filter, permission.
4. Noi du lieu khach hang that neu co schema cuoi cung.
5. Ra soat lai toan bo chuoi tieng Viet con mojibake trong data / code cu.
6. Tiep tuc don code chuyen tiep neu co file nao khong con dung that.

## 16. Overview folder / file quan trong

Phan nay dong vai tro nhu `OVERVIEW.md` cu: nhin nhanh la hieu repo dang duoc to chuc nhu the nao, file nao la trung tam, file nao la tham chieu.

### 16.1 Tong quan repo

```text
dashboard/
|-- docs/                         <- tai lieu trung tam cua du an
|   `-- dashboard-summary.md      <- file tai lieu duy nhat can cap nhat
|-- .antigravity/                 <- tai nguyen tham chieu nghiep vu
|   `-- rules/                    <- glossary, workflow, hierarchy, design
|-- docs/org-structure-human.md   <- so do to chuc theo nguoi va level
|-- scripts/                      <- script ho tro van hanh
|   `-- check-input-files.mjs     <- kiem tra input file raw
`-- src/                          <- toan bo ma nguon React dang chay
```

Rule hien tai:

- `docs/` la noi cap nhat tai lieu
- `.antigravity/` la noi luu tham chieu
- `src/` la noi chua code dang chay that

### 16.2 Overview chi tiet trong `src/`

```text
src/
|-- App.jsx                       <- shell tong va route cua app
|-- main.jsx                      <- entry cua React
|-- App.css / index.css           <- css global
|-- assets/                       <- anh / tai nguyen tinh
|-- pages/                        <- cac page lon
|-- components/                   <- cac khoi UI tai su dung
|-- data/                         <- business data, mapping, mock, raw
|-- hooks/                        <- hook dung chung
`-- utils/                        <- formatter, parse CSV, validation
```

### 16.3 Pages quan trong va y nghia

```text
src/pages/
|-- StaffViewRestored.jsx         <- page staff chinh dang chay that
|-- StaffLoginClean.jsx           <- man login / chon nhan vien staff
|-- LeaderViewClean.jsx           <- page leader hien co
|-- ManagerViewClean.jsx          <- page manager hien co
`-- StaffOverviewProposal.jsx     <- page demo / proposal, khong phai man chinh
```

### 16.4 Components staff dang dung that

```text
src/components/
|-- StaffOverviewDashboard.jsx    <- phan Tong quan cua staff
|-- PieCardClean.jsx              <- donut card trong tab Ticket
|-- BacklogAgingChartClean.jsx    <- chart backlog aging
|-- BacklogFiltersClean.jsx       <- bo loc tab Ticket
|-- TicketDetailTableClean.jsx    <- bang chi tiet ticket
|-- StaffPerformanceRanking.jsx   <- bang xep hang KPI nhan vien
|-- StaffRevenueDashboard.jsx     <- page Doanh Thu staff
|-- StaffHeaderClean.jsx          <- header staff sau login
`-- TabBarClean.jsx               <- thanh tab staff
```

### 16.5 Data va business logic

```text
src/data/
|-- staffData.js                  <- map data staff, ranking, revenue
|-- backlogDataClean.js           <- parse va chuan hoa data backlog
|-- settings.js                   <- target / setting nghiep vu chung
|-- dashboardMockDataClean.js     <- du lieu mock ho tro view hien tai
`-- raw/
    |-- demo - demo.csv           <- data tong quan staff
    |-- demo - backlog.csv        <- data tab Ticket
    |-- sqllab_employee_....csv   <- data nhan su / employee
    `-- nhan su C2C - DS_NV.csv   <- mapping nhan su C2C
```

### 16.6 Utils / hooks / script

```text
src/utils/csv.js                  <- parse CSV
src/utils/formatters.js           <- format %, tien, so hien thi
src/utils/inputValidation.js      <- validate input raw file
src/hooks/useSortableTable.jsx    <- logic sort cho cac bang
scripts/check-input-files.mjs     <- script check input file
```

### 16.7 Cach doc nhanh repo

Neu can nam nhanh repo, doc theo thu tu:

1. `docs/dashboard-summary.md`
2. `src/App.jsx`
3. `src/pages/StaffViewRestored.jsx`
4. `src/components/StaffOverviewDashboard.jsx`
5. `src/components/TicketDetailTableClean.jsx`
6. `src/components/StaffPerformanceRanking.jsx`
7. `src/components/StaffRevenueDashboard.jsx`
8. `src/data/staffData.js`
9. `src/data/backlogDataClean.js`
