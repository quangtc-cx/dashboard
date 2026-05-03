import { formatPercentDisplay } from "../utils/formatters";

export const leaderMonthOptions = [
  { value: "2026-04", label: "Tháng 04/2026 (MTD)" },
  { value: "2026-03", label: "Tháng 03/2026" },
  { value: "2026-02", label: "Tháng 02/2026" },
];

export const leaderPerformanceScopes = [
  { scope: "C2C - Vùng 1", leaderId: "L001", leaderName: "Đỗ Quỳnh Như", members: 8, kpi: 94.6, sla: 92.1, sla1st: 96.4, backlog: 12.4, underTarget: 1 },
  { scope: "C2C - Vùng 2", leaderId: "L002", leaderName: "Lâm Thái Hiệp", members: 7, kpi: 91.3, sla: 90.8, sla1st: 95.2, backlog: 16.8, underTarget: 2 },
  { scope: "C2C - Vùng 3", leaderId: "L003", leaderName: "Phạm Lê Minh Trang", members: 8, kpi: 88.4, sla: 87.9, sla1st: 91.6, backlog: 21.2, underTarget: 3 },
  { scope: "B2C - Vùng 1", leaderId: "L004", leaderName: "Nguyễn Văn Đông", members: 10, kpi: 93.2, sla: 91.7, sla1st: 95.8, backlog: 13.9, underTarget: 2 },
  { scope: "B2C - Vùng 2", leaderId: "L005", leaderName: "Lê Hoài Nam", members: 9, kpi: 90.7, sla: 89.8, sla1st: 94.1, backlog: 18.6, underTarget: 3 },
  { scope: "B2C - Vùng 3", leaderId: "L006", leaderName: "Trần Thảo Vy", members: 9, kpi: 87.9, sla: 86.5, sla1st: 92.4, backlog: 24.5, underTarget: 4 },
  { scope: "B2C - HN", leaderId: "L007", leaderName: "Nguyễn Hữu Tâm", members: 11, kpi: 92.5, sla: 90.9, sla1st: 95.6, backlog: 14.7, underTarget: 2 },
  { scope: "B2C - HCM", leaderId: "L008", leaderName: "Võ Thanh Hằng", members: 12, kpi: 89.6, sla: 88.2, sla1st: 93.1, backlog: 19.8, underTarget: 4 },
  { scope: "Big Clients", leaderId: "L009", leaderName: "Phan Gia Bảo", members: 6, kpi: 95.1, sla: 93.4, sla1st: 97.2, backlog: 11.5, underTarget: 1 },
];

export const leaderPriorityItems = [
  {
    title: "C2C - Vùng 3 cần ưu tiên trước",
    detail:
      "KPI đang dưới 90% và backlog cao nhất nhóm C2C. Nên rà Khiếu nại và ticket tồn 8-15 ngày trước.",
    tone: "red",
  },
  {
    title: "B2C - Vùng 3 kéo chỉ số chung xuống",
    detail:
      "SLA xử lý và backlog đều dưới target. Cần leader bám sát 3-5 nhân sự thấp nhất trong tháng.",
    tone: "amber",
  },
  {
    title: "B2C - HCM cần giảm backlog Khiếu nại",
    detail:
      "Nhóm này chưa thấp KPI quá sâu nhưng backlog đang tăng đều. Nếu xử lý sớm sẽ giữ KPI tháng ổn định hơn.",
    tone: "amber",
  },
];

export const leaderRankingRows = leaderPerformanceScopes
  .slice()
  .sort((a, b) => b.kpi - a.kpi)
  .map((row, index) => ({
    rank: index + 1,
    ...row,
    kpiDisplay: formatPercentDisplay(row.kpi),
    slaDisplay: formatPercentDisplay(row.sla),
    sla1stDisplay: formatPercentDisplay(row.sla1st),
    backlogDisplay: formatPercentDisplay(row.backlog),
  }));

export const leaderEmployeeRankingRows = [
  { id: "3149785", name: "Trần Thị Thùy Dương", team: "C2C - Vùng 1", volume: 523, kpi: 96.82, slaXuLy: 96.42, slaFirst: 100, backlogInDay: 12.43 },
  { id: "3024599", name: "Tôn Thất Thanh Liêm", team: "B2C - Vùng 1", volume: 377, kpi: 96.82, slaXuLy: 96.82, slaFirst: 99.66, backlogInDay: 13.85 },
  { id: "3025888", name: "Nguyễn Thị Diễm Xuân", team: "C2C - Vùng 2", volume: 506, kpi: 95.08, slaXuLy: 90.71, slaFirst: 100, backlogInDay: 13.99 },
  { id: "3005947", name: "Phan Thị Thanh Mai", team: "B2C - Vùng 1", volume: 431, kpi: 91.46, slaXuLy: 91.42, slaFirst: 100, backlogInDay: 2.35 },
  { id: "3041144", name: "Trần Long Hiếu Nhân", team: "C2C - Vùng 1", volume: 560, kpi: 90.54, slaXuLy: 95.04, slaFirst: 92.04, backlogInDay: 15.17 },
  { id: "3032510", name: "Nguyễn Thúy Hương", team: "B2C - Vùng 2", volume: 625, kpi: 91.52, slaXuLy: 91.52, slaFirst: 100, backlogInDay: 17.64 },
  { id: "3003347", name: "Phạm Trọng Hậu", team: "B2C - Vùng 3", volume: 1097, kpi: 73.98, slaXuLy: 84.05, slaFirst: 20, backlogInDay: 30.08 },
  { id: "3101770", name: "Nguyễn Chí Bảo", team: "B2C - HCM", volume: 432, kpi: 82.87, slaXuLy: 82.87, slaFirst: 99.67, backlogInDay: 29.68 },
  { id: "3036950", name: "Trần Nguyễn Mai Phương", team: "C2C - Vùng 2", volume: 289, kpi: 84.78, slaXuLy: 84.78, slaFirst: 100, backlogInDay: 29.63 },
  { id: "3055594", name: "Đỗ Nhị Tiên", team: "C2C - Vùng 3", volume: 960, kpi: 83.53, slaXuLy: 83.53, slaFirst: 94, backlogInDay: 28.56 },
  { id: "3013177", name: "Nguyễn Thị Nhung", team: "C2C - Vùng 1", volume: 892, kpi: 84.66, slaXuLy: 84.66, slaFirst: 95.07, backlogInDay: 19.62 },
  { id: "3068734", name: "Nguyễn Chí Bảo", team: "C2C - Vùng 3", volume: 956, kpi: 80.54, slaXuLy: 80.54, slaFirst: 80, backlogInDay: 36.53 },
];

export function mapLeaderEmployeeRows(rows) {
  return rows
    .slice()
    .sort((a, b) => b.kpi - a.kpi)
    .map((row, index) => ({
      rank: index + 1,
      id: row.id,
      name: row.name,
      team: row.team,
      volume: row.volume,
      kpi: row.kpi,
      kpiDisplay: formatPercentDisplay(row.kpi),
      sla: formatPercentDisplay(row.slaXuLy),
      sla1st: formatPercentDisplay(row.slaFirst),
      backlog: formatPercentDisplay(row.backlogInDay),
    }));
}
