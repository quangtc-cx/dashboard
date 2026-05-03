import backlogCsvRaw from "./raw/demo - backlog.csv?raw";
import { parseCsv, parseNumber } from "../utils/csv";
import { validateImportedCsv } from "../utils/inputValidation";

export const backlogAgingBuckets = [
  { key: "0-3", label: "Từ 0 đến 3 ngày", min: 0, max: 3 },
  { key: "4-7", label: "Từ 4 đến 7 ngày", min: 4, max: 7 },
  { key: "8-15", label: "Từ 8 đến 15 ngày", min: 8, max: 15 },
  { key: "16-30", label: "Từ 16 đến 30 ngày", min: 16, max: 30 },
];

function normalizeSource(rawSource) {
  const source = String(rawSource || "").trim();

  if (!source) return "Khác";
  if (/crm chat/i.test(source)) return "CRM Chat";
  if (/ghn chat/i.test(source)) return "GHN Chat";
  if (/customer portal/i.test(source)) return "Customer Portal";
  if (/auto pickup/i.test(source)) return "Auto Pickup";
  if (/cs\.?chotdon/i.test(source)) return "CS.Chotdon.AI";
  if (/zammad:bitrix/i.test(source)) return "Zammad:bitrix";
  if (/zammad:customer portal/i.test(source)) return "Zammad:Customer Portal";
  if (/zammad:cs\.?chotdon/i.test(source)) return "Zammad:CS.Chotdon.AI";

  return source;
}

function normalizeTicketType(rawType) {
  const type = String(rawType || "").trim().toLowerCase();

  if (!type) return "Khác";
  if (type.includes("khiếu nại")) return "Khiếu nại";
  if (type.includes("hỏi giao") || type.includes("lấy/trả") || type.includes("trả hàng")) {
    return "Hỏi Giao/Lấy/Trả hàng";
  }
  if (type.includes("tư vấn")) return "Tư vấn";
  if (type.includes("thay đổi thông tin")) return "Thay đổi thông tin";

  return String(rawType || "").trim() || "Khác";
}

validateImportedCsv("demo - backlog.csv", backlogCsvRaw, ["done_date", "id_ticket", "agent_id"], {
  allowPreamble: true,
});

const rawRows = parseCsv(backlogCsvRaw, {
  headerRowPredicate: (row) => row.includes("done_date") && row.includes("id_ticket") && row.includes("agent_id"),
});

export const allBacklogRows = rawRows
  .filter((row) => row.id_ticket && String(row.id_ticket).trim() !== "")
  .map((row) => ({
    agentId: String(row.agent_id || "").trim(),
    createdAt: String(row.thoi_gian_tao || "").trim(),
    resolvedDate: String(row.done_date || "").trim(),
    startedAt: String(row.thoi_gian_bat_dau_xet_backlog || "").trim(),
    ticketId: String(row.id_ticket || "").trim(),
    ticketLink: String(row.link_freshdesk || "").trim() || "#",
    source: normalizeSource(row.nguon_ticket),
    orderCode: String(row.order_code || "").trim(),
    ticketType: normalizeTicketType(row.ly_do_lv1),
    ticketReason: String(row.ly_do_lv2 || "").trim(),
    backlogDays: parseNumber(row.backlog_date),
    status: String(row.trang_thai_ket_thuc_ticket || "").trim() || "chưa",
  }));

export const ticketTypeOptions = Array.from(
  new Set(allBacklogRows.map((row) => row.ticketType).filter(Boolean)),
).sort((a, b) => a.localeCompare(b, "vi"));

export const ticketSourceOptions = Array.from(
  new Set(allBacklogRows.map((row) => row.source).filter(Boolean)),
).sort((a, b) => a.localeCompare(b, "vi"));

export const backlogAgingRows = ticketTypeOptions.map((ticketType) => {
  const values = backlogAgingBuckets.map((bucket) =>
    allBacklogRows.filter(
      (row) =>
        row.ticketType === ticketType &&
        row.backlogDays >= bucket.min &&
        row.backlogDays <= bucket.max,
    ).length,
  );

  return {
    layer: ticketType,
    values,
    total: values.reduce((sum, count) => sum + count, 0),
  };
});

export function computePieCharts(filteredRows) {
  const slaCount = { "Còn hạn": 0, "Trễ hạn": 0 };
  const typeCount = {};
  let validCount = filteredRows.length;

  if (validCount === 0) validCount = 1;

  for (const row of filteredRows) {
    const status = row.backlogDays >= 1 ? "Trễ hạn" : "Còn hạn";
    slaCount[status] += 1;
    typeCount[row.ticketType] = (typeCount[row.ticketType] || 0) + 1;
  }

  const slaValues = Object.entries(slaCount).map(([label, count]) => ({
    label,
    count,
    value: (count / validCount) * 100,
    color: label === "Trễ hạn" ? "#ef4444" : "#10b981",
  }));

  const typeValues = Object.entries(typeCount)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count, value: (count / validCount) * 100 }));

  return [
    {
      key: "slaStatus",
      title: "Trạng thái SLA xử lý",
      subtitle: "Click vào từng phần để lọc nhanh danh sách ticket chưa xử lý",
      values: slaValues.length > 0 ? slaValues : [{ label: "Chưa có dữ liệu", count: 0, value: 100 }],
    },
    {
      key: "pending",
      title: "Tỷ trọng loại ticket tồn đọng",
      subtitle: "Phân bổ số lượng theo phân loại xử lý",
      values: typeValues.length > 0 ? typeValues : [{ label: "Chưa có dữ liệu", count: 0, value: 100 }],
    },
  ];
}

export const pieCharts = computePieCharts(allBacklogRows);
