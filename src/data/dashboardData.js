import employeeCsvRaw from "./raw/sqllab_employee_sme_20260416T193504.csv?raw";
import c2cCsvRaw from "./raw/nhân sự C2C - DS_NV.csv?raw";
import mappedStaffMonthlyRaw from "./raw/tmp_mapped_staff_monthly_from_demo2.csv?raw";
import mappedClientMtdRaw from "./raw/tmp_mapped_client_mtd_from_cso.csv?raw";
import leaderRankingRaw from "./raw/BXH_Leader.csv?raw";
import leaderRevenueRaw from "./raw/revenue_Leader.csv?raw";
import compensationDetailSampleRaw from "./raw/compensation_eform_detail_sample.csv?raw";
import { parseCsv, parseCsvRows } from "../utils/csv";
import { formatRatioAsPercent } from "../utils/formatters";

function fixVietnameseText(value) {
  return String(value || "")
    .replace(/VÃ1ng/g, "Vùng")
    .replace(/VÄƒng/g, "Vùng")
    .replace(/VÃ²ng/g, "Vùng")
    .replace(/VÃ¹ng/g, "Vùng")
    .replace(/VÆ°ng/g, "Vùng")
    .replace(/ThÃ¡ng/g, "Tháng")
    .replace(/ChÆ°a/g, "Chưa")
    .replace(/KhÃ´ng/g, "Không")
    .replace(/Táº¥t cáº£/g, "Tất cả")
    .replace(/Ä‘iá»u/g, "điều")
    .replace(/há»‡n/g, "hện")
    .replace(/Ä/g, "Đ")
    .replace(/á»™/g, "ộ")
    .replace(/á»‹/g, "ị")
    .replace(/áº¡/g, "ạ")
    .replace(/áº¿/g, "ế")
    .replace(/áº§/g, "ầ")
    .replace(/á»“/g, "ồ")
    .replace(/á»—/g, "ỗ")
    .replace(/á»©/g, "ứ")
    .replace(/á»/g, "ờ")
    .replace(/á»£/g, "ợ")
    .replace(/Ãª/g, "ê")
    .replace(/Ã´/g, "ô")
    .replace(/Æ¡/g, "ơ")
    .replace(/Æ°/g, "ư")
    .replace(/Ã¹/g, "ù")
    .replace(/Ã¡/g, "á")
    .replace(/Ã¢/g, "â")
    .replace(/Ã£/g, "ã")
    .replace(/Ã©/g, "é")
    .replace(/Ã­/g, "í")
    .replace(/Ã³/g, "ó")
    .replace(/Ãº/g, "ú")
    .replace(/Ã½/g, "ý")
    .replace(/\s+/g, " ")
    .trim();
}

function parseFlexibleNumber(value) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const normalized = String(value).trim().replace(/,/g, "").replace(/%/g, "");
  if (!normalized) return 0;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getMonthKey(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{4})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}` : "";
}

function formatMonthLabel(monthKey, latestMonthKey) {
  if (!monthKey) return "";
  const [year, month] = monthKey.split("-");
  const base = `Tháng ${month}/${year}`;
  return monthKey === latestMonthKey ? `${base} (MTD)` : base;
}

function formatChartMonth(monthKey, latestMonthKey) {
  if (!monthKey) return "";
  const [year, month] = monthKey.split("-");
  return monthKey === latestMonthKey ? `${month}/${year} MTD` : `${month}/${year}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function toRatio(value) {
  const numeric = parseFlexibleNumber(value);
  if (!numeric) return 0;
  return numeric > 1 ? numeric / 100 : numeric;
}

function normalizePersonName(value) {
  return fixVietnameseText(String(value || ""))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const LEADER_RANKING_EXCEPTION_NAMES = new Set([
  normalizePersonName("Từ Thị Ngọc Trâm"),
]);

function getRoleTextForRow(row) {
  return fixVietnameseText(`${row?.title || ""} ${row?.roleName || ""}`);
}

function isLeaderOrManagerRole(row) {
  const roleText = getRoleTextForRow(row);
  return /(leader|manager|truong nhom|trưởng nhóm|pho phong|phó phòng|truong phong|trưởng phòng)/i.test(roleText);
}

function isManagerOrSupervisorRoleText(roleText) {
  return /(manager|supervisor|truong nhom|trưởng nhóm|pho phong|phó phòng|truong phong|trưởng phòng)/i.test(String(roleText || ""));
}

function getMasterRoleTextByAgentId(agentId) {
  const master = employeeMasterMap.get(String(agentId));
  if (!master) return "";
  return fixVietnameseText(
    `${master.jobtitle_name_vn || ""} ${master.jobtitle_name || ""} ${master.role_name || ""}`,
  );
}

function isLeaderRankingException(leaderName) {
  return LEADER_RANKING_EXCEPTION_NAMES.has(normalizePersonName(leaderName));
}

function parseC2CRows(rawText) {
  const rows = parseCsvRows(rawText);
  const headerIndex = rows.findIndex((row) => row[0] === "ID NV" && fixVietnameseText(row[1]) === "Tên NV");
  const body = headerIndex >= 0 ? rows.slice(headerIndex + 1) : rows;

  return body
    .filter((row) => /^\d+$/.test(String(row[0] || "").trim()))
    .map((row) => ({
      id: String(row[0] || "").trim(),
      name: fixVietnameseText(String(row[1] || "").trim()),
      team: fixVietnameseText(String(row[2] || "").trim()),
      title: fixVietnameseText(String(row[3] || "").trim()),
      role: fixVietnameseText(String(row[4] || "").trim()),
      note: fixVietnameseText(String(row[5] || "").trim()),
    }));
}

function normalizeC2CTeam(team) {
  return fixVietnameseText(String(team || "").replace(/C2C_Vung_(\d+)/i, (_, index) => `C2C - Vùng ${index}`));
}

const c2cEmployeeMap = new Map(
  parseC2CRows(c2cCsvRaw).map((row) => [
    row.id,
    {
      name: row.name,
      team: normalizeC2CTeam(row.team),
      role: row.role,
      title: row.title,
    },
  ]),
);

function deriveDisplayGroup(masterRow, c2cInfo) {
  if (c2cInfo) return "C2C";
  const groupName = String(masterRow.group_name || "");
  const teamName = String(masterRow.team_name || "");
  const sectionName = String(masterRow.section_name || "");
  if (/Big Clients/i.test(groupName) || /Big Clients/i.test(teamName) || /Big Clients/i.test(sectionName)) return "Big Clients";
  if (/Customer Services B2C Team/i.test(groupName) || /Field Sales/i.test(groupName) || /Field Sales/i.test(teamName)) return "B2C";
  return "B2C";
}

function deriveDisplayTeam(masterRow, c2cInfo) {
  if (c2cInfo?.team) return c2cInfo.team;
  const groupName = String(masterRow.group_name || "");
  const teamName = String(masterRow.team_name || "");
  const sectionName = String(masterRow.section_name || "");

  const b2cMatch = groupName.match(/Customer Services B2C Team 0?(\d+)/i);
  if (b2cMatch) return `B2C - Vùng ${b2cMatch[1]}`;

  const northMatch = groupName.match(/Field Sales North Team (\d+)/i);
  if (northMatch) return `B2C - HN ${northMatch[1]}`;

  const southMatch = groupName.match(/Field Sales South Team (\d+)/i);
  if (southMatch) return `B2C - HCM ${southMatch[1]}`;

  if (/Big Clients/i.test(groupName) || /Big Clients/i.test(teamName) || /Big Clients/i.test(sectionName)) return "Big Clients";
  if (/C2C/i.test(groupName) || /C2C/i.test(teamName) || /C2C/i.test(sectionName)) return "C2C";

  return fixVietnameseText(groupName || teamName || sectionName || "Chưa có team");
}

const employeeRows = parseCsv(employeeCsvRaw);
const employeeMasterMap = new Map(
  employeeRows.map((row) => {
    const employeeId = String(row.employee_id || "").trim();
    const c2cInfo = c2cEmployeeMap.get(employeeId);
    return [
      employeeId,
      {
        employeeId,
        employeeName: c2cInfo?.name || fixVietnameseText(String(row.employee_name || "").trim()),
        displayTeam: deriveDisplayTeam(row, c2cInfo),
        displayGroup: deriveDisplayGroup(row, c2cInfo),
        ...row,
      },
    ];
  }),
);

const staffMonthlyRows = parseCsv(mappedStaffMonthlyRaw)
  .map((row) => {
    const employeeId = String(row.employee_id || "").trim();
    const master = employeeMasterMap.get(employeeId);
    return {
      monthKey: getMonthKey(row.month),
      monthRaw: row.month,
      agentId: employeeId,
      agentName: master?.employeeName || fixVietnameseText(String(row.employee_name || "").trim()),
      // Common rule: team is top-level market (B2C/C2C/Big Clients), group is detailed slice.
      team: fixVietnameseText(master?.displayGroup || String(row.team_name || "").trim() || "B2C"),
      group: fixVietnameseText(master?.displayTeam || String(row.group_name || "").trim() || "B2C - Vùng 1"),
      employeeStatus: String(master?.status || "").trim(),
      title: fixVietnameseText(String(master?.jobtitle_name_vn || master?.jobtitle_name || "").trim()),
      roleName: fixVietnameseText(String(master?.role_name || "").trim()),
      totalTickets: parseFlexibleNumber(row["Sá»‘ lÆ°á»£ng ticket"]),
      slaXuLy: toRatio(row["%SLA xá»­ lÃ½"]),
      slaFirst: toRatio(row["%SLA 1st"]),
      backlogInDay: toRatio(row["%Backlog trong ngÃ y"]),
      backlogGlt: toRatio(row["%Backlog GLT"]),
      backlogKn: toRatio(row["%Backlog KN"]),
      backlogTdtt: toRatio(row["%Backlog TÄTT"]),
      backlogTv: toRatio(row["%Backlog TV"]),
      kpi: toRatio(row["KPI hoÃ n thÃ nh"]),
      temporarySalary: parseFlexibleNumber(row["LÆ°Æ¡ng táº¡m tÃ­nh"]),
      revenue: parseFlexibleNumber(row["Doanh thu LTC"]),
      revenueRunrate: parseFlexibleNumber(row["Doanh thu Runrate"]),
      previousSalary: parseFlexibleNumber(row["LÆ°Æ¡ng táº¡m tÃ­nh cÃ¹ng ká»³ thÃ¡ng"]),
      clientIdCount: parseFlexibleNumber(row["Sá»‘ lÆ°á»£ng Client ID"]),
      approvedEformCount: parseFlexibleNumber(row["SL eform Ä‘Æ°á»£c duyá»‡t"]),
      approvedCompensation: parseFlexibleNumber(row["Sá»‘ tiá»n Ä‘á»n bÃ¹ Ä‘Æ°á»£c duyá»‡t"]),
      pendingEformCount: parseFlexibleNumber(row["SL eform chÆ°a Ä‘Æ°á»£c duyá»‡t"]),
      pendingCompensation: parseFlexibleNumber(row["Sá»‘ tiá»n Ä‘á»n bÃ¹ chÆ°a Ä‘Æ°á»£c duyá»‡t"]),
      rejectedEformCount: parseFlexibleNumber(row["SL eform bá»‹ tá»« chá»‘i"]),
      rejectedCompensation: parseFlexibleNumber(row["Sá»‘ tiá»n Ä‘á»n bÃ¹ bá»‹ tá»« chá»‘i"]),
      slaGlt: toRatio(row["%SLA GLT"]),
      slaKn: toRatio(row["%SLA KN"]),
      slaTdtt: toRatio(row["%SLA TÄTT"]),
      slaTv: toRatio(row["%SLA TV"]),
      ticketMixGlt: toRatio(row["Tá»· trá»ng ticket GLT"]),
      ticketMixKn: toRatio(row["Tá»· trá»ng ticket KN"]),
      ticketMixTdtt: toRatio(row["Tá»· trá»ng ticket TÄTT"]),
      ticketMixTv: toRatio(row["Tá»· trá»ng ticket TV"]),
      ticketCountGlt: parseFlexibleNumber(row["SL ticket GLT"]),
      ticketCountKn: parseFlexibleNumber(row["SL ticket KN"]),
      ticketCountTdtt: parseFlexibleNumber(row["SL ticket TÄTTT"]),
      ticketCountTv: parseFlexibleNumber(row["SL ticket TV"]),
    };
  })
  .filter((row) => row.agentId && row.monthKey);

const staffMonthKeys = [...new Set(staffMonthlyRows.map((row) => row.monthKey))].sort((a, b) => a.localeCompare(b));
const latestStaffMonthKey = staffMonthKeys[staffMonthKeys.length - 1] || "";
export const staffMonthOptions = staffMonthKeys
  .slice()
  .sort((a, b) => b.localeCompare(a))
  .map((monthKey) => ({ value: monthKey, label: formatMonthLabel(monthKey, latestStaffMonthKey) }));

const staffRowsByAgent = staffMonthlyRows.reduce((map, row) => {
  const list = map.get(row.agentId) || [];
  list.push(row);
  map.set(row.agentId, list);
  return map;
}, new Map());

for (const rows of staffRowsByAgent.values()) {
  rows.sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

function formatInteger(value) {
  return Math.round(Number(value || 0)).toLocaleString("vi-VN");
}

function buildImprovementItems(row) {
  const items = [];
  if (row.slaXuLy < 0.9) {
    items.push({
      title: "%SLA xu ly la uu tien so 1",
      detail: `%SLA xu ly dang o ${formatRatioAsPercent(row.slaXuLy)}, thap hon target 90% va chiem 40% cong thuc KPI.`,
      tone: "red",
      priority: 40,
    });
  }
  if (row.backlogInDay > 0.2) {
    items.push({
      title: "%Backlog trong ngay can keo xuong",
      detail: `%Backlog trong ngay hien o ${formatRatioAsPercent(row.backlogInDay)}. Voi chi so nay, so cang thap cang tot.`,
      tone: "red",
      priority: 35,
    });
  }
  if (row.slaFirst < 0.9) {
    items.push({
      title: "%SLA 1st can giu nhip phan hoi",
      detail: `%SLA 1st hien o ${formatRatioAsPercent(row.slaFirst)}, thap hon target 90% va chiem 30% cong thuc KPI.`,
      tone: "amber",
      priority: 30,
    });
  }
  return items.sort((a, b) => b.priority - a.priority).slice(0, 3);
}

function buildRankingRows(monthKey = latestStaffMonthKey) {
  return staffMonthlyRows
    .filter((row) => row.monthKey === monthKey)
    .filter((row) => row.employeeStatus === "1")
    .filter((row) => !isLeaderOrManagerRole(row))
    .sort((a, b) => b.kpi - a.kpi)
    .map((row, index) => ({
      id: row.agentId,
      name: row.agentName,
      team: row.team,
      totalTickets: row.totalTickets,
      volume: formatInteger(row.totalTickets),
      kpi: row.kpi,
      slaXuLy: row.slaXuLy,
      slaFirst: row.slaFirst,
      backlogInDay: row.backlogInDay,
      temporarySalary: row.temporarySalary,
      revenue: row.revenue,
      revenueRunrate: row.revenueRunrate,
      previousSalary: row.previousSalary,
      clientIdCount: row.clientIdCount,
      ticketCountGlt: row.ticketCountGlt,
      ticketCountKn: row.ticketCountKn,
      ticketCountTdtt: row.ticketCountTdtt,
      ticketCountTv: row.ticketCountTv,
      backlogGlt: row.backlogGlt,
      backlogKn: row.backlogKn,
      backlogTdtt: row.backlogTdtt,
      backlogTv: row.backlogTv,
      approvedEformCount: row.approvedEformCount,
      approvedCompensation: row.approvedCompensation,
      pendingEformCount: row.pendingEformCount,
      pendingCompensation: row.pendingCompensation,
      employeeStatus: row.employeeStatus,
      title: row.title,
      roleName: row.roleName,
      group: row.group,
      rank: index + 1,
      kpiDisplay: formatRatioAsPercent(row.kpi),
      sla: formatRatioAsPercent(row.slaXuLy),
      sla1st: formatRatioAsPercent(row.slaFirst),
      backlog: formatRatioAsPercent(row.backlogInDay),
    }));
}

const staffRankingByMonth = Object.fromEntries(staffMonthKeys.map((monthKey) => [monthKey, buildRankingRows(monthKey)]));

export function getStaffRankingRows(monthKey = latestStaffMonthKey) {
  return (staffRankingByMonth[monthKey] || []).map((row) => ({
    ...row,
    team: fixVietnameseText(row.team),
  }));
}

export function getStaffRankingRowsByMonth() {
  return staffRankingByMonth;
}

function buildStaffMonthlySeries(agentId) {
  const rows = staffRowsByAgent.get(String(agentId)) || [];
  return rows.map((row) => ({
    monthKey: row.monthKey,
    month: formatChartMonth(row.monthKey, latestStaffMonthKey),
    rank: getStaffRankingRows(row.monthKey).find((rankingRow) => rankingRow.id === String(agentId))?.rank || null,
    kpi: row.kpi,
    sla: row.slaXuLy,
    sla1st: row.slaFirst,
    backlog: row.backlogInDay,
    backlogGlt: row.backlogGlt,
    backlogKn: row.backlogKn,
    backlogTdtt: row.backlogTdtt,
    backlogTv: row.backlogTv,
    slaGlt: row.slaGlt,
    slaKn: row.slaKn,
    slaTdtt: row.slaTdtt,
    slaTv: row.slaTv,
    salary: row.temporarySalary,
    revenue: row.revenue,
    clientIds: row.clientIdCount,
    approved: row.approvedEformCount,
    rejected: row.rejectedEformCount,
    pending: row.pendingEformCount,
    approvedAmount: row.approvedCompensation,
    rejectedAmount: row.rejectedCompensation,
    pendingAmount: row.pendingCompensation,
  }));
}

export function getStaffMonthlySeries(agentId) {
  return buildStaffMonthlySeries(agentId);
}

const latestRankingMap = new Map(getStaffRankingRows().map((row) => [row.id, row]));

export function getStaffRecordByAgentId(agentId, monthKey = latestStaffMonthKey) {
  const rows = staffRowsByAgent.get(String(agentId)) || [];
  if (!rows.length) return null;
  const scopedRow = rows.find((row) => row.monthKey === monthKey) || rows[rows.length - 1];
  const rankRow = getStaffRankingRows(scopedRow.monthKey).find((row) => row.id === String(agentId));
  return {
    agentId: scopedRow.agentId,
    agentName: scopedRow.agentName,
    title: scopedRow.title || "Nhân viên",
    roleLabel: "Staff",
    username: `user.${scopedRow.agentId}`,
    password: "demo123",
    email: `${scopedRow.agentId}@demo.local`,
    team: scopedRow.team,
    group: scopedRow.group,
    totalTickets: scopedRow.totalTickets,
    slaXuLy: scopedRow.slaXuLy,
    slaFirst: scopedRow.slaFirst,
    backlogInDay: scopedRow.backlogInDay,
    backlogGlt: scopedRow.backlogGlt,
    backlogKn: scopedRow.backlogKn,
    backlogTdtt: scopedRow.backlogTdtt,
    backlogTv: scopedRow.backlogTv,
    kpi: scopedRow.kpi,
    temporarySalary: scopedRow.temporarySalary,
    revenue: scopedRow.revenue,
    revenueRunrate: scopedRow.revenueRunrate,
    clientIdCount: scopedRow.clientIdCount,
    previousSalary: scopedRow.previousSalary,
    approvedEformCount: scopedRow.approvedEformCount,
    approvedCompensation: scopedRow.approvedCompensation,
    pendingEformCount: scopedRow.pendingEformCount,
    pendingCompensation: scopedRow.pendingCompensation,
    rejectedEformCount: scopedRow.rejectedEformCount,
    rejectedCompensation: scopedRow.rejectedCompensation,
    rank: rankRow?.rank || "-",
    level: 5,
    improvementItems: buildImprovementItems(scopedRow),
  };
}

const rawClientRows = parseCsv(mappedClientMtdRaw).map((row) => ({
  monthKey: getMonthKey(row.month),
  agentId: String(row.employee_id || "").trim(),
  agentName: String(row.employee_name || "").trim(),
  clientId: String(row.client_id || "").trim(),
  clientName: String(row.client_name || "").trim(),
  rank: String(row.rank || "").trim(),
  successPickupDate: String(row.last_date || "").trim(),
  salesOwner: String(row.sales_owner || "").trim(),
  mtdRevenue: parseFlexibleNumber(row.mtd_revenue),
  revenueRunrate: parseFlexibleNumber(row.revenue_runrate),
  mtd1Revenue: parseFlexibleNumber(row.mtd_revenue_n1),
  mtd2Revenue: parseFlexibleNumber(row.mtd_revenue_n2),
})).filter((row) => row.agentId && row.clientId);

const latestClientMonthKey = [...new Set(rawClientRows.map((row) => row.monthKey))].sort((a, b) => a.localeCompare(b)).pop() || "";

export function getStaffClientRows(agentId) {
  return rawClientRows.filter((row) => row.agentId === String(agentId) && row.monthKey === latestClientMonthKey);
}

export function getStaffRevenueTrend(agentId) {
  return buildStaffMonthlySeries(agentId).map((row) => ({
    month: row.month,
    revenue: row.revenue,
    clientIds: row.clientIds,
    salary: row.salary,
  }));
}

const compensationDetailRows = parseCsv(compensationDetailSampleRaw).map((row, index) => {
  const createdAt = fixVietnameseText(String(row.ngay_tao || "").trim());
  const monthKey = getMonthKey(createdAt);
  const eformId = fixVietnameseText(String(row.ma_phieu_eform || "").trim()) || `EF-DEMO-${String(index + 1).padStart(4, "0")}`;
  const eformLink = String(row.link_eform || "").trim() || `https://eform.ghn.vn/forms/${eformId}`;
  const status = fixVietnameseText(String(row.trang_thai_phieu || "").trim()) || "Đợi duyệt";
  const team = fixVietnameseText(String(row.team || "").trim()) || "B2C";
  const group = fixVietnameseText(String(row.group || "").trim()) || "B2C - Vùng 1";
  const compensationType = fixVietnameseText(String(row.hinh_thuc_den || "").trim()) || "Hoàn tiền";
  const orderCode = fixVietnameseText(String(row.ma_don || "").trim()) || `GHNOD${String(index + 1).padStart(6, "0")}`;
  const customerId = fixVietnameseText(String(row.id_khach_hang || "").trim()) || `CUS${String(index + 1).padStart(5, "0")}`;
  const amount = parseFlexibleNumber(row.gia_tri_den_bu);
  const damageRate = fixVietnameseText(String(row.ty_le_hu_hong || "").trim()) || "0%";
  const complaintType = fixVietnameseText(String(row.loai_khieu_nai || "").trim()) || "Khiếu nại giao nhận";
  const rootCause = fixVietnameseText(String(row.nguyen_nhan || "").trim()) || "Chưa cập nhật nguyên nhân";
  const policy = fixVietnameseText(String(row.chinh_sach_den_bu || "").trim()) || "Theo chính sách hiện hành";
  const agentId = String(row.agent_id || "").trim();
  const agentName = fixVietnameseText(String(row.agent_name || "").trim());

  return {
    id: `${eformId}-${index}`,
    monthKey,
    createdAt,
    eformId,
    eformLink,
    status,
    team,
    group,
    compensationType,
    orderCode,
    customerId,
    amount,
    amountDisplay: Math.round(amount).toLocaleString("vi-VN"),
    damageRate,
    complaintType,
    rootCause,
    policy,
    agentId,
    agentName,
  };
}).filter((row) => row.agentId && row.eformId);

export function getStaffCompensationDetailRows(agentId, monthKey = latestStaffMonthKey) {
  const scoped = compensationDetailRows.filter((row) => row.agentId === String(agentId));
  if (!monthKey) return scoped;
  const byMonth = scoped.filter((row) => row.monthKey === monthKey);
  return byMonth.length ? byMonth : scoped;
}

export function getLeaderCompensationDetailRows(agentId, monthKey = latestStaffMonthKey) {
  const subordinateIds = new Set(getLeaderAgentIds(agentId, monthKey));
  const scoped = compensationDetailRows.filter((row) => subordinateIds.has(row.agentId));
  if (!monthKey) return scoped;
  const byMonth = scoped.filter((row) => row.monthKey === monthKey);
  return byMonth.length ? byMonth : scoped;
}

const MANAGER_SCOPE_BY_AGENT = {
  "1714512": ["B2C"],
  "1714852": ["C2C"],
  "1874359": ["C2C"],
  "2202420": ["Big Clients"],
};

export function getManagerCompensationDetailRows(agentId, monthKey = latestStaffMonthKey) {
  const managedTeams = MANAGER_SCOPE_BY_AGENT[String(agentId)] || [];
  const scoped = managedTeams.length
    ? compensationDetailRows.filter((row) => managedTeams.includes(row.team))
    : compensationDetailRows;
  if (!monthKey) return scoped;
  const byMonth = scoped.filter((row) => row.monthKey === monthKey);
  return byMonth.length ? byMonth : scoped;
}

export function getAllCompensationDetailRows(agentId, monthKey = latestStaffMonthKey) {
  const account = demoAllAccounts.find((row) => row.agentId === String(agentId));
  const scoped = account?.team && account.team !== "All"
    ? compensationDetailRows.filter((row) => row.team === account.team)
    : compensationDetailRows;
  if (!monthKey) return scoped;
  const byMonth = scoped.filter((row) => row.monthKey === monthKey);
  return byMonth.length ? byMonth : scoped;
}

export function getCompensationMonthlySeriesFromRows(rows = []) {
  if (!rows.length) return [];
  const monthKeys = [...new Set(rows.map((row) => row.monthKey).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const latestMonthKey = monthKeys[monthKeys.length - 1] || "";

  return monthKeys.map((monthKey) => {
    const scopedRows = rows.filter((row) => row.monthKey === monthKey);
    const approvedRows = scopedRows.filter((row) => /da duyet|đã duyệt/i.test(String(row.status || "")));
    const rejectedRows = scopedRows.filter((row) => /tu choi|từ chối/i.test(String(row.status || "")));
    const pendingRows = scopedRows.filter((row) => /doi duyet|đợi duyệt|cho duyet|chờ duyệt/i.test(String(row.status || "")));

    return {
      monthKey,
      month: formatChartMonth(monthKey, latestMonthKey),
      approved: approvedRows.length,
      rejected: rejectedRows.length,
      pending: pendingRows.length,
      approvedAmount: approvedRows.reduce((sum, row) => sum + Number(row.amount || 0), 0),
      rejectedAmount: rejectedRows.reduce((sum, row) => sum + Number(row.amount || 0), 0),
      pendingAmount: pendingRows.reduce((sum, row) => sum + Number(row.amount || 0), 0),
    };
  });
}

const representativePreferredIds = ["3149785", "3139767", "3024599", "3090266", "2046809", "3027052", "3060044", "3161739", "3028814", "3014890"];

function deterministicShuffle(items, seed = 11) {
  const rows = [...items];
  let currentSeed = seed;
  for (let index = rows.length - 1; index > 0; index -= 1) {
    currentSeed = (currentSeed * 9301 + 49297) % 233280;
    const randomIndex = Math.floor((currentSeed / 233280) * (index + 1));
    [rows[index], rows[randomIndex]] = [rows[randomIndex], rows[index]];
  }
  return rows;
}

const staffLoginRows = representativePreferredIds
  .map((id) => latestRankingMap.get(id))
  .filter(Boolean)
  .slice(0, 10);

const LEADER_CONFIGS = [
  { agentId: "3158734", performance: "C2C - Vùng 1", team: "C2C", group: "C2C - Vùng 1", showRevenue: false, matchType: "group" },
  { agentId: "3031850", performance: "C2C - Vùng 2", team: "C2C", group: "C2C - Vùng 2", showRevenue: false, matchType: "group" },
  { agentId: "199252", performance: "C2C - Vùng 3", team: "C2C", group: "C2C - Vùng 3", showRevenue: false, matchType: "group" },
  { agentId: "253257", performance: "B2C - Vùng 1", team: "B2C", group: "B2C - Vùng 1", showRevenue: true, matchType: "group" },
  { agentId: "1725514", performance: "B2C - Vùng 2", team: "B2C", group: "B2C - Vùng 2", showRevenue: true, matchType: "group" },
  { agentId: "202663", performance: "B2C - Vùng 3", team: "B2C", group: "B2C - Vùng 3", showRevenue: true, matchType: "group" },
].map((config) => ({
  ...config,
  agentName: employeeMasterMap.get(config.agentId)?.employeeName || config.agentId,
}));

function buildExtraLeaderConfigs() {
  return employeeRows
    .filter((row) => String(row.status || "").trim() === "1")
    .filter((row) => {
      const titleText = `${row.jobtitle_name || ""} ${row.jobtitle_name_vn || ""} ${row.group_name || ""}`;
      return /Field Sales Manager/i.test(titleText) && !/Claim/i.test(titleText);
    })
    .map((row) => {
      const displayGroup = deriveDisplayTeam(row, null);
      const displayTeam = deriveDisplayGroup(row, null);
      return {
        agentId: String(row.employee_id || "").trim(),
        agentName: String(row.employee_name || "").trim(),
        performance: displayGroup,
        team: displayTeam,
        group: displayGroup,
        showRevenue: true,
        matchType: "group",
      };
    })
    .filter((row) => /^B2C - (HN|HCM) \d+$/i.test(row.group));
}

const ACTIVE_LEADER_CONFIGS = [...LEADER_CONFIGS, ...buildExtraLeaderConfigs()].reduce(
  (acc, item) => {
    if (item.agentId && !acc.some((row) => row.agentId === item.agentId)) acc.push(item);
    return acc;
  },
  [],
);

function normalizeLeaderPerformance(value) {
  const text = fixVietnameseText(String(value || "").trim());
  if (/^C2C_Vung_(\d+)$/i.test(text)) return text.replace(/^C2C_Vung_(\d+)$/i, "C2C - Vùng $1");
  if (/^B2C Vùng (\d+)$/i.test(text)) return text;
  if (/^Vùng (\d+)$/i.test(text)) return text.replace(/^Vùng (\d+)$/i, "B2C - Vùng $1");
  if (/^BD NORTH (\d+)$/i.test(text)) return text.replace(/^BD NORTH (\d+)$/i, "B2C - HN $1");
  if (/^BD SOUTH (\d+)$/i.test(text)) return text.replace(/^BD SOUTH (\d+)$/i, "B2C - HCM $1");
  if (/^Big Clients$/i.test(text)) return "Big Clients";
  if (/^C2C$/i.test(text)) return "C2C";
  return text;
}

const leaderRankingCurrentRows = parseCsv(leaderRankingRaw).map((row) => ({
  monthKey: getMonthKey(row.Time),
  leaderId: String(row.id_leader || "").trim(),
  leaderName: String(row.name_leader || "").trim(),
  scope: normalizeLeaderPerformance(row.team_cs),
  members: parseFlexibleNumber(row.sl_nhan_vien),
  totalTickets: parseFlexibleNumber(row.total_ticket),
  kpi: toRatio(row.pt_KPI_dat),
  sla: toRatio(row.ontime_ratio_xu_ly),
  sla1st: toRatio(row.ontime_ratio_1st_resp),
  backlog: toRatio(row.pt_backlog_total),
  slaGlt: toRatio(row.ontime_ratio_xu_ly_glt),
  slaKn: toRatio(row.ontime_ratio_xu_ly_kn),
  backlogGlt: toRatio(row.ty_le_ticket_ton_dong_hglt_sau_ngay_n),
  backlogKn: toRatio(row.ty_le_ticket_ton_dong_khieu_nai_sau_ngay_n),
  mixGlt: toRatio(row.ty_le_ticket_hglt),
  mixKn: toRatio(row.ty_le_ticket_khieu_nai),
  mixTdtt: toRatio(row.ty_le_ticket_thay_doi_thong_tin),
  mixTv: toRatio(row.ty_le_ticket_tu_van),
})).filter((row) => row.leaderId);

const leaderLatestMonthKey = [...new Set(leaderRankingCurrentRows.map((row) => row.monthKey))].sort((a, b) => a.localeCompare(b)).pop() || "2026-04";
export const leaderMonthOptions = ["2026-04", "2026-03", "2026-02", "2026-01"].map((monthKey) => ({
  value: monthKey,
  label: formatMonthLabel(monthKey, leaderLatestMonthKey),
}));

function buildFallbackLeaderCurrentRow(config) {
  const subordinateRows = getStaffRankingRows(latestStaffMonthKey).filter((row) => {
    if (config.matchType === "team") return row.team === config.team;
    return row.group === config.group;
  });

  if (!subordinateRows.length) {
    return {
      monthKey: leaderLatestMonthKey,
      leaderId: config.agentId,
      leaderName: config.agentName,
      scope: config.performance,
      members: 0,
      totalTickets: 0,
      kpi: 0,
      sla: 0,
      sla1st: 0,
      backlog: 0,
      slaGlt: 0,
      slaKn: 0,
      backlogGlt: 0,
      backlogKn: 0,
      mixGlt: 0,
      mixKn: 0,
      mixTdtt: 0,
      mixTv: 0,
    };
  }

  const totalTickets = subordinateRows.reduce((sum, row) => sum + Number(row.totalTickets || 0), 0);
  const safeDivisor = subordinateRows.length;
  const average = (key) => subordinateRows.reduce((sum, row) => sum + Number(row[key] || 0), 0) / safeDivisor;
  const totalMixBase =
    subordinateRows.reduce(
      (sum, row) =>
        sum
        + Number(row.ticketCountGlt || 0)
        + Number(row.ticketCountKn || 0)
        + Number(row.ticketCountTdtt || 0)
        + Number(row.ticketCountTv || 0),
      0,
    ) || 1;

  const mixGlt = subordinateRows.reduce((sum, row) => sum + Number(row.ticketCountGlt || 0), 0) / totalMixBase;
  const mixKn = subordinateRows.reduce((sum, row) => sum + Number(row.ticketCountKn || 0), 0) / totalMixBase;
  const mixTdtt = subordinateRows.reduce((sum, row) => sum + Number(row.ticketCountTdtt || 0), 0) / totalMixBase;
  const mixTv = subordinateRows.reduce((sum, row) => sum + Number(row.ticketCountTv || 0), 0) / totalMixBase;

  return {
    monthKey: leaderLatestMonthKey,
    leaderId: config.agentId,
    leaderName: config.agentName,
    scope: config.performance,
    members: subordinateRows.length,
    totalTickets,
    kpi: average("kpi"),
    sla: average("slaXuLy"),
    sla1st: average("slaFirst"),
    backlog: average("backlogInDay"),
    slaGlt: average("slaXuLy"),
    slaKn: average("slaXuLy"),
    backlogGlt: average("backlogGlt"),
    backlogKn: average("backlogKn"),
    mixGlt,
    mixKn,
    mixTdtt,
    mixTv,
  };
}

const leaderBaseCurrentRows = ACTIVE_LEADER_CONFIGS.map((config) => {
  const matched = leaderRankingCurrentRows.find((row) => row.leaderId === config.agentId);
  return matched || buildFallbackLeaderCurrentRow(config);
});

function generateLeaderHistoryRow(currentRow, monthKey, indexFromLatest) {
  const kpiShift = [0.06, 0.04, 0.02, 0][indexFromLatest] ?? 0;
  const slaShift = [0.05, 0.035, 0.02, 0][indexFromLatest] ?? 0;
  const sla1Shift = [0.03, 0.02, 0.01, 0][indexFromLatest] ?? 0;
  const backlogShift = [0.08, 0.05, 0.025, 0][indexFromLatest] ?? 0;
  const ticketFactor = [0.82, 0.89, 0.95, 1][indexFromLatest] ?? 1;

  return {
    ...currentRow,
    monthKey,
    totalTickets: Math.round(currentRow.totalTickets * ticketFactor),
    kpi: clamp(currentRow.kpi - kpiShift, 0, 1),
    sla: clamp(currentRow.sla - slaShift, 0, 1),
    sla1st: clamp(currentRow.sla1st - sla1Shift, 0, 1),
    backlog: Math.max(0, currentRow.backlog + backlogShift),
    slaGlt: clamp(currentRow.slaGlt - slaShift * 1.1, 0, 1),
    slaKn: clamp(currentRow.slaKn - slaShift * 0.8, 0, 1),
    backlogGlt: Math.max(0, currentRow.backlogGlt + backlogShift * 1.1),
    backlogKn: Math.max(0, currentRow.backlogKn + backlogShift * 0.9),
  };
}

const leaderHistoryRows = [];
for (const currentRow of leaderBaseCurrentRows) {
  ["2026-01", "2026-02", "2026-03", "2026-04"].forEach((monthKey, index) => {
    const indexFromLatest = ["2026-01", "2026-02", "2026-03", "2026-04"].length - index - 1;
    leaderHistoryRows.push(
      monthKey === leaderLatestMonthKey ? currentRow : generateLeaderHistoryRow(currentRow, monthKey, indexFromLatest),
    );
  });
}

const leaderRevenueCurrentRows = parseCsv(leaderRevenueRaw).map((row) => ({
  monthKey: getMonthKey(row.last_update_time),
  performance: normalizeLeaderPerformance(row.Nhom),
  memberCount: parseFlexibleNumber(row.sl_NV),
  clientCount: parseFlexibleNumber(row.sl_KH),
  revenue: parseFlexibleNumber(row.MTD_revenue),
  revenueN1: parseFlexibleNumber(row.DT_sv_M1),
  revenueN2: parseFlexibleNumber(row.DT_sv_M2),
  pctVsN1: parseFlexibleNumber(row["%DT_sv_M1"]),
  pctVsN2: parseFlexibleNumber(row["%DT_sv_M2"]),
  runrate: parseFlexibleNumber(row.runrate),
})).filter((row) => row.performance);

function generateLeaderRevenueHistory(currentRow, monthKey, indexFromLatest) {
  const factors = [0.78, 0.86, 0.94, 1];
  const factor = factors[indexFromLatest] ?? 1;
  return {
    ...currentRow,
    monthKey,
    revenue: Math.round(currentRow.revenue * factor),
    runrate: Math.round(currentRow.runrate * factor),
    clientCount: Math.max(1, Math.round(currentRow.clientCount * (0.88 + indexFromLatest * 0.04))),
    revenueN1: Math.round(currentRow.revenue * Math.max(factor - 0.08, 0.55)),
    revenueN2: Math.round(currentRow.revenue * Math.max(factor - 0.15, 0.45)),
  };
}

const leaderRevenueRows = [];
for (const currentRow of leaderRevenueCurrentRows) {
  ["2026-01", "2026-02", "2026-03", "2026-04"].forEach((monthKey, index) => {
    const indexFromLatest = ["2026-01", "2026-02", "2026-03", "2026-04"].length - index - 1;
    leaderRevenueRows.push(
      monthKey === leaderLatestMonthKey ? currentRow : generateLeaderRevenueHistory(currentRow, monthKey, indexFromLatest),
    );
  });
}

function getLeaderConfig(agentId) {
  return ACTIVE_LEADER_CONFIGS.find((row) => row.agentId === String(agentId)) || null;
}

function getLeaderSubordinateRows(agentId, monthKey = latestStaffMonthKey) {
  const config = getLeaderConfig(agentId);
  const rows = getStaffRankingRows(monthKey);
  if (!config) return [];
  const scopedRows = config.matchType === "team"
    ? rows.filter((row) => row.team === config.team)
    : rows.filter((row) => row.group === config.group);

  return scopedRows.filter((row) => {
    return !isLeaderOrManagerRole(row);
  });
}

function buildLeaderRankingRows(monthKey = leaderLatestMonthKey) {
  return leaderHistoryRows
    .filter((row) => row.monthKey === monthKey)
    .filter((row) => {
      if (isLeaderRankingException(row.leaderName)) return true;
      const roleText = getMasterRoleTextByAgentId(row.leaderId);
      return !isManagerOrSupervisorRoleText(roleText);
    })
    .sort((a, b) => b.kpi - a.kpi)
    .map((row, index) => ({
      rank: index + 1,
      leaderId: row.leaderId,
      leaderName: row.leaderName,
      members: row.members,
      scope: fixVietnameseText(row.scope),
      kpi: row.kpi * 100,
      sla: row.sla * 100,
      sla1st: row.sla1st * 100,
      backlog: row.backlog * 100,
      kpiDisplay: formatRatioAsPercent(row.kpi),
      slaDisplay: formatRatioAsPercent(row.sla),
      sla1stDisplay: formatRatioAsPercent(row.sla1st),
      backlogDisplay: formatRatioAsPercent(row.backlog),
    }));
}

const leaderRankingByMonth = Object.fromEntries(["2026-04", "2026-03", "2026-02", "2026-01"].map((monthKey) => [monthKey, buildLeaderRankingRows(monthKey)]));

export function getLeaderRankingRows(monthKey = leaderLatestMonthKey) {
  return leaderRankingByMonth[monthKey] || [];
}

function aggregateCompensation(rows) {
  return rows.reduce(
    (acc, row) => {
      acc.approved += Number(row.approvedEformCount || 0);
      acc.rejected += Number(row.rejectedEformCount || 0);
      acc.pending += Number(row.pendingEformCount || 0);
      acc.approvedAmount += Number(row.approvedCompensation || 0);
      acc.rejectedAmount += Number(row.rejectedCompensation || 0);
      acc.pendingAmount += Number(row.pendingCompensation || 0);
      return acc;
    },
    { approved: 0, rejected: 0, pending: 0, approvedAmount: 0, rejectedAmount: 0, pendingAmount: 0 },
  );
}

export function getLeaderRecordByAgentId(agentId, monthKey = leaderLatestMonthKey) {
  const config = getLeaderConfig(agentId);
  if (!config) return null;
  const leaderMaster = employeeMasterMap.get(String(agentId));
  const leaderRow = leaderHistoryRows.find((row) => row.leaderId === String(agentId) && row.monthKey === monthKey)
    || leaderHistoryRows.find((row) => row.leaderId === String(agentId) && row.monthKey === leaderLatestMonthKey);
  const revenueRow = leaderRevenueRows.find((row) => row.performance === config.performance && row.monthKey === monthKey)
    || leaderRevenueRows.find((row) => row.performance === config.performance && row.monthKey === leaderLatestMonthKey);
  const subordinateRows = getLeaderSubordinateRows(agentId, monthKey === leaderLatestMonthKey ? latestStaffMonthKey : monthKey);
  const comp = aggregateCompensation(subordinateRows);
  const latestLeaderRanking = getLeaderRankingRows(monthKey).find((row) => row.leaderId === String(agentId));
  const revenue = revenueRow?.revenue || 0;
  const kpi = leaderRow?.kpi || 0;

  return {
    agentId: String(agentId),
    agentName: config.agentName,
    username: `leader.${agentId}`,
    password: "demo123",
    email: `${agentId}@demo.local`,
    title: fixVietnameseText(String(leaderMaster?.jobtitle_name_vn || leaderMaster?.jobtitle_name || "Leader").trim()),
    roleLabel: "Leader",
    team: config.team,
    group: config.group,
    performance: config.performance,
    totalTickets: leaderRow?.totalTickets || subordinateRows.reduce((sum, row) => sum + Number(row.totalTickets || 0), 0),
    slaXuLy: leaderRow?.sla || 0,
    slaFirst: leaderRow?.sla1st || 0,
    backlogInDay: leaderRow?.backlog || 0,
    backlogGlt: leaderRow?.backlogGlt || Math.max(0, (leaderRow?.backlog || 0) + 0.04),
    backlogKn: leaderRow?.backlogKn || Math.max(0, (leaderRow?.backlog || 0) + 0.06),
    backlogTdtt: Math.max(0, (leaderRow?.backlog || 0) - 0.05),
    backlogTv: Math.max(0, (leaderRow?.backlog || 0) - 0.08),
    kpi,
    temporarySalary: Math.round(revenue * kpi * 0.007),
    previousSalary: Math.round((revenueRow?.revenueN1 || revenue * 0.82) * Math.max(kpi - 0.04, 0.7) * 0.007),
    revenue,
    revenueRunrate: revenueRow?.runrate || 0,
    clientIdCount: revenueRow?.clientCount || subordinateRows.reduce((sum, row) => sum + Number(row.clientIdCount || 0), 0),
    approvedEformCount: comp.approved,
    approvedCompensation: comp.approvedAmount,
    pendingEformCount: comp.pending,
    pendingCompensation: comp.pendingAmount,
    rejectedEformCount: comp.rejected,
    rejectedCompensation: comp.rejectedAmount,
    rank: latestLeaderRanking?.rank || "-",
    showRevenue: config.showRevenue,
    improvementItems: buildImprovementItems({
      slaXuLy: leaderRow?.sla || 0,
      backlogInDay: leaderRow?.backlog || 0,
      slaFirst: leaderRow?.sla1st || 0,
    }),
  };
}

export function getLeaderMonthlySeries(agentId) {
  const config = getLeaderConfig(agentId);
  if (!config) return [];
  return ["2026-01", "2026-02", "2026-03", "2026-04"].map((monthKey) => {
    const overview = getLeaderRecordByAgentId(agentId, monthKey);
    return {
      monthKey,
      month: formatChartMonth(monthKey, leaderLatestMonthKey),
      rank: getLeaderRankingRows(monthKey).find((row) => row.leaderId === String(agentId))?.rank || 1,
      kpi: overview.kpi,
      sla: overview.slaXuLy,
      sla1st: overview.slaFirst,
      backlog: overview.backlogInDay,
      backlogGlt: overview.backlogGlt,
      backlogKn: overview.backlogKn,
      backlogTdtt: overview.backlogTdtt,
      backlogTv: overview.backlogTv,
      slaGlt: clamp(overview.slaXuLy - 0.05, 0, 1),
      slaKn: clamp(overview.slaXuLy + 0.02, 0, 1),
      slaTdtt: clamp(overview.slaXuLy + 0.08, 0, 1),
      slaTv: clamp(overview.slaXuLy + 0.06, 0, 1),
      salary: overview.temporarySalary,
      revenue: overview.revenue,
      clientIds: overview.clientIdCount,
      approved: overview.approvedEformCount,
      rejected: overview.rejectedEformCount,
      pending: overview.pendingEformCount,
      approvedAmount: overview.approvedCompensation,
      rejectedAmount: overview.rejectedCompensation,
      pendingAmount: overview.pendingCompensation,
    };
  });
}

export function getLeaderEmployeeRankingRows(agentId, monthKey = latestStaffMonthKey) {
  const rows = getLeaderSubordinateRows(agentId, monthKey);
  return rows;
}

function getPriorityTitlesFromRow(row) {
  const signals = [
    {
      key: "sla",
      score: Math.max(0, 0.9 - Number(row.slaXuLy || 0)),
      title: `%SLA xử lý cần cải thiện (${formatRatioAsPercent(row.slaXuLy)})`,
    },
    {
      key: "backlog",
      score: Math.max(0, Number(row.backlogInDay || 0) - 0.2),
      title: `%Backlog trong ngày cần giảm (${formatRatioAsPercent(row.backlogInDay)})`,
    },
    {
      key: "sla1st",
      score: Math.max(0, 0.9 - Number(row.slaFirst || 0)),
      title: `%SLA 1st cần tăng (${formatRatioAsPercent(row.slaFirst)})`,
    },
  ];

  const titles = signals
    .sort((a, b) => b.score - a.score)
    .map((signal) => signal.title)
    .slice(0, 3);

  while (titles.length < 3) {
    titles.push("Giữ ổn định các chỉ số hiện tại");
  }

  return titles;
}

export function getLeaderManagedEmployeeRows(agentId, monthKey = latestStaffMonthKey) {
  return getLeaderSubordinateRows(agentId, monthKey).map((row) => {
    const [priority1, priority2, priority3] = getPriorityTitlesFromRow(row);
    return {
      id: row.id,
      name: row.name,
      team: row.team,
      kpi: row.kpi,
      priority1,
      priority2,
      priority3,
    };
  });
}

export function getLeaderClientRows(agentId, monthKey = null) {
  const subordinateRows = getLeaderSubordinateRows(agentId, monthKey);
  const fallbackRows = subordinateRows.length ? subordinateRows : getLeaderSubordinateRows(agentId, latestStaffMonthKey);
  const subordinateIds = new Set(fallbackRows.map((row) => row.id));
  const scopedRows = rawClientRows.filter((row) => subordinateIds.has(row.agentId));

  if (!monthKey) return scopedRows;

  const byMonth = scopedRows.filter((row) => row.monthKey === monthKey);
  if (byMonth.length) return byMonth;

  return scopedRows.filter((row) => row.monthKey === latestClientMonthKey);
}

export function getLeaderRevenueTrend(agentId) {
  return getLeaderMonthlySeries(agentId).map((row) => ({
    month: row.month,
    revenue: row.revenue,
    clientIds: row.clientIds,
    salary: row.salary,
  }));
}

export function getLeaderAgentIds(agentId, monthKey = latestStaffMonthKey) {
  const rows = getLeaderSubordinateRows(agentId, monthKey);
  if (rows.length) return rows.map((row) => row.id);
  return getLeaderSubordinateRows(agentId, latestStaffMonthKey).map((row) => row.id);
}

export const demoLeaderAccounts = deterministicShuffle(
  ACTIVE_LEADER_CONFIGS
    .filter((account) => {
      if (isLeaderRankingException(account.agentName)) return true;
      const roleText = getMasterRoleTextByAgentId(account.agentId);
      return !isManagerOrSupervisorRoleText(roleText);
    })
    .map((account) => ({
      agentId: account.agentId,
      agentName: account.agentName,
      username: `leader.${account.agentId}`,
      password: "demo123",
      email: `${account.agentId}@demo.local`,
      team: account.team,
      group: account.group,
      role: "leader",
      roleLabel: "Leader",
      route: "/leader",
    })),
  23,
).slice(0, 10);

export const demoStaffAccounts = staffLoginRows.map((row) => ({
  agentId: row.id,
  agentName: row.name,
  username: `user.${row.id}`,
  password: "demo123",
  email: `${row.id}@demo.local`,
  team: row.team,
  group: row.group,
  role: "staff",
  roleLabel: "Staff",
  route: "/staff",
}));

const MANAGER_ACCOUNTS = [
  { agentId: "1714512", team: "B2C", group: "B2C" },
  { agentId: "1714852", team: "C2C", group: "C2C" },
  { agentId: "1874359", team: "C2C", group: "C2C" },
  { agentId: "2202420", team: "Big Clients", group: "Big Clients" },
];

export const demoManagerAccounts = MANAGER_ACCOUNTS.map((account) => ({
  agentId: account.agentId,
  agentName: employeeMasterMap.get(account.agentId)?.employeeName || account.agentId,
  title: fixVietnameseText(
    String(employeeMasterMap.get(account.agentId)?.jobtitle_name_vn || "Quản lý").trim(),
  ),
  username: `manager.${account.agentId}`,
  password: "demo123",
  email: `${account.agentId}@demo.local`,
  team: account.team,
  group: account.group,
  role: "manager",
  roleLabel: "Manager",
  route: "/manager",
}));

const ALL_ACCOUNTS = [
  { agentId: "251912", team: "All", group: "All" },
  { agentId: "3014556", team: "Big Clients", group: "Big Clients" },
  { agentId: "1714512", team: "B2C", group: "B2C" },
];

export const demoAllAccounts = ALL_ACCOUNTS.map((account) => ({
  agentId: account.agentId,
  agentName: employeeMasterMap.get(account.agentId)?.employeeName || account.agentId,
  title: fixVietnameseText(
    String(employeeMasterMap.get(account.agentId)?.jobtitle_name_vn || "All").trim(),
  ),
  username: `all.${account.agentId}`,
  password: "demo123",
  email: `${account.agentId}@demo.local`,
  team: account.team,
  group: account.group,
  role: "all",
  roleLabel: "All",
  route: "/all",
}));

export const demoLoginAccounts = [
  ...demoAllAccounts,
  ...demoManagerAccounts,
  ...demoLeaderAccounts,
  ...demoStaffAccounts,
];

