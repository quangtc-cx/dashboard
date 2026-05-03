import { useMemo, useState } from "react";
import { parseNumberValue, useSortableTable } from "../hooks/useSortableTable";

function downloadCsv(filename, columns, rows) {
  const escapeCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const header = columns.map((column) => escapeCell(column.label)).join(",");
  const body = rows.map((row) => columns.map((column) => escapeCell(column.getValue(row))).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + header + "\n" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const FILTER_CONFIG = {
  status: "Trạng thái phiếu",
  group: "Group",
  compensationType: "Hình thức đền",
  damageRate: "Tỷ lệ hư hỏng",
  complaintType: "Loại khiếu nại",
  rootCause: "Nguyên Nhân",
  policy: "Chính sách đền bù",
};

const DEFAULT_FILTERS = Object.keys(FILTER_CONFIG).reduce((acc, key) => ({ ...acc, [key]: "all" }), {});
const MAX_DAY_SPAN = 61;

function toDateInputValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function parseDateValue(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00`) : new Date(text);
  return Number.isNaN(isoDate.getTime()) ? null : isoDate;
}

function getDefaultDateRange() {
  const now = new Date();
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const start = new Date(to.getFullYear(), to.getMonth(), 1);
  return { from: toDateInputValue(start), to: toDateInputValue(to) };
}

function validateDateRange(fromValue, toValue) {
  if (!fromValue || !toValue) return "Vui lòng chọn đủ ngày bắt đầu và ngày kết thúc.";
  const from = parseDateValue(fromValue);
  const to = parseDateValue(toValue);
  if (!from || !to) return "Ngày không hợp lệ.";
  if (from > to) return "Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.";
  if (from.getMonth() < 3 || to.getMonth() < 3) return "Không cho chọn dữ liệu từ tháng 1 đến hết tháng 3.";

  const spanDays = Math.floor((to.getTime() - from.getTime()) / 86400000) + 1;
  if (spanDays > MAX_DAY_SPAN) return "Khoảng ngày tối đa 61 ngày.";

  const monthDiff = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (monthDiff > 1) return "Chỉ được chọn tối đa 2 tháng liên tiếp.";

  return "";
}

function includesSearch(haystack, needle) {
  return String(haystack || "").toLowerCase().includes(String(needle || "").trim().toLowerCase());
}

function formatRangeDisplay(fromValue, toValue) {
  const from = parseDateValue(fromValue);
  const to = parseDateValue(toValue);
  if (!from || !to) return "Chọn khoảng ngày";
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
  return `${fmt.format(from)} - ${fmt.format(to)}`;
}

export default function CompensationDetailTable({ rows = [], scopeLabel = "chi tiết đền bù", showGroupFilter = true }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [pageSize, setPageSize] = useState("20");
  const [searches, setSearches] = useState({ eformId: "", orderCode: "", customerId: "" });
  const [dateRange, setDateRange] = useState(null);
  const [draftDateRange, setDraftDateRange] = useState(null);
  const [rangeError, setRangeError] = useState("");
  const [isDatePanelOpen, setIsDatePanelOpen] = useState(false);

  const defaultDateRange = useMemo(() => getDefaultDateRange(), []);
  const activeDateRange = dateRange || defaultDateRange;
  const activeDraftDateRange = draftDateRange || activeDateRange;

  const allowedFilterKeys = useMemo(
    () => Object.keys(FILTER_CONFIG).filter((key) => key !== "group" || showGroupFilter),
    [showGroupFilter],
  );

  const filterOptions = useMemo(
    () =>
      allowedFilterKeys.reduce((acc, key) => {
        acc[key] = [...new Set(rows.map((row) => String(row[key] || "").trim()).filter(Boolean))].sort((a, b) =>
          a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" }),
        );
        return acc;
      }, {}),
    [allowedFilterKeys, rows],
  );

  const onDateRangeChange = (key, value) => {
    const next = { ...activeDraftDateRange, [key]: value };
    const error = validateDateRange(next.from, next.to);
    setDraftDateRange(next);
    setRangeError(error || "");
  };

  const applyDateRange = () => {
    const error = validateDateRange(activeDraftDateRange.from, activeDraftDateRange.to);
    if (error) {
      setRangeError(error);
      return;
    }
    setDateRange(activeDraftDateRange);
    setRangeError("");
    setIsDatePanelOpen(false);
  };

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        const rowDate = parseDateValue(row.createdAt);
        const fromDate = parseDateValue(activeDateRange.from);
        const toDate = parseDateValue(activeDateRange.to);
        const inDateRange = rowDate && fromDate && toDate ? rowDate >= fromDate && rowDate <= toDate : true;
        if (!inDateRange) return false;

        const bySelectFilters = allowedFilterKeys.every((key) => filters[key] === "all" || String(row[key] || "") === filters[key]);
        if (!bySelectFilters) return false;

        return includesSearch(row.eformId, searches.eformId)
          && includesSearch(row.orderCode, searches.orderCode)
          && includesSearch(row.customerId, searches.customerId);
      }),
    [activeDateRange.from, activeDateRange.to, allowedFilterKeys, filters, rows, searches.customerId, searches.eformId, searches.orderCode],
  );

  const { sortedData: sortedRows, getSortableConfig, getSortIndicator } = useSortableTable(filteredRows, (a, b, sortConfig) => {
    const directionFactor = sortConfig.direction === "desc" ? -1 : 1;
    if (sortConfig.key === "amount") return (Number(a.amount || 0) - Number(b.amount || 0)) * directionFactor;
    if (sortConfig.key === "createdAt") return (new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()) * directionFactor;
    if (sortConfig.key === "damageRate") return (parseNumberValue(a.damageRate) - parseNumberValue(b.damageRate)) * directionFactor;
    return String(a[sortConfig.key] || "").localeCompare(String(b[sortConfig.key] || ""), "vi", { numeric: true, sensitivity: "base" }) * directionFactor;
  });

  const visibleRows = pageSize === "all" ? sortedRows : sortedRows.slice(0, Number(pageSize));
  const totalCompensation = useMemo(() => sortedRows.reduce((sum, row) => sum + Number(row.amount || 0), 0), [sortedRows]);

  const exportColumns = [
    { label: "Ngày tạo", getValue: (row) => row.createdAt },
    { label: "Mã phiếu Eform", getValue: (row) => row.eformId },
    { label: "Trạng thái phiếu", getValue: (row) => row.status },
    ...(showGroupFilter ? [{ label: "Group", getValue: (row) => row.group }] : []),
    { label: "Hình thức đền", getValue: (row) => row.compensationType },
    { label: "Mã đơn", getValue: (row) => row.orderCode },
    { label: "ID Khách Hàng", getValue: (row) => row.customerId },
    { label: "Giá trị đền bù", getValue: (row) => row.amountDisplay },
    { label: "Tỷ lệ hư hỏng", getValue: (row) => row.damageRate },
    { label: "Loại khiếu nại", getValue: (row) => row.complaintType },
    { label: "Nguyên Nhân", getValue: (row) => row.rootCause },
    { label: "Chính sách đền bù", getValue: (row) => row.policy },
  ];

  return (
    <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">Bảng chi tiết đền bù</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Scope: {scopeLabel}</div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Hiển thị</span>
            <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="all">Toàn bộ</option>
            </select>
          </label>
          <button type="button" onClick={() => downloadCsv("bang-chi-tiet-den-bu.csv", exportColumns, sortedRows)} className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#edf4ff] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8fb2ff] dark:hover:border-slate-500 dark:hover:bg-slate-800">Tải dữ liệu</button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <span className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-300">Khoảng ngày tạo</span>
          <button type="button" onClick={() => { setDraftDateRange(activeDateRange); setIsDatePanelOpen((prev) => !prev); }} className="flex h-10 w-full items-center justify-between rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 transition hover:border-[#1d4ed8] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <span>{formatRangeDisplay(activeDateRange.from, activeDateRange.to)}</span>
            <span>▾</span>
          </button>
          {isDatePanelOpen && (
            <div className="absolute left-0 z-30 mt-2 w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Date Range</div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex flex-col gap-1"><span className="text-xs font-semibold text-slate-500 dark:text-slate-300">Start Date</span><input type="date" value={activeDraftDateRange.from} onChange={(e) => onDateRangeChange("from", e.target.value)} className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></label>
                <label className="flex flex-col gap-1"><span className="text-xs font-semibold text-slate-500 dark:text-slate-300">End Date</span><input type="date" value={activeDraftDateRange.to} onChange={(e) => onDateRangeChange("to", e.target.value)} className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => { setDraftDateRange(activeDateRange); setRangeError(""); setIsDatePanelOpen(false); }} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">Cancel</button>
                <button type="button" onClick={applyDateRange} className="rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white">Apply</button>
              </div>
            </div>
          )}
        </div>

        <label className="flex flex-col gap-1"><span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">Mã phiếu Eform</span><input type="text" value={searches.eformId} onChange={(e) => setSearches((prev) => ({ ...prev, eformId: e.target.value }))} placeholder="Tìm gần đúng hoặc nhập full" className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">Mã đơn</span><input type="text" value={searches.orderCode} onChange={(e) => setSearches((prev) => ({ ...prev, orderCode: e.target.value }))} placeholder="Tìm gần đúng hoặc nhập full" className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></label>
        <label className="flex flex-col gap-1"><span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">ID Khách Hàng</span><input type="text" value={searches.customerId} onChange={(e) => setSearches((prev) => ({ ...prev, customerId: e.target.value }))} placeholder="Tìm gần đúng hoặc nhập full" className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></label>

        {allowedFilterKeys.map((key) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">{FILTER_CONFIG[key]}</span>
            <select value={filters[key]} onChange={(e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }))} className="h-10 rounded-lg border border-[#d8e4ff] bg-white px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <option value="all">Tất cả</option>
              {filterOptions[key]?.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>

      {rangeError && <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">{rangeError}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/80">
        <div className="max-h-[480px] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-[#f8fafc] text-slate-600 dark:bg-slate-800/95 dark:text-slate-200">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("createdAt")}>Ngày tạo{getSortIndicator("createdAt")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("eformId")}>Mã phiếu Eform{getSortIndicator("eformId")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("status")}>Trạng thái phiếu{getSortIndicator("status")}</span></th>
                {showGroupFilter && <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("group")}>Group{getSortIndicator("group")}</span></th>}
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("compensationType")}>Hình thức đền{getSortIndicator("compensationType")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("orderCode")}>Mã đơn{getSortIndicator("orderCode")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("customerId")}>ID Khách Hàng{getSortIndicator("customerId")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("amount")}>Giá trị đền bù{getSortIndicator("amount")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("damageRate")}>Tỷ lệ hư hỏng{getSortIndicator("damageRate")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("complaintType")}>Loại khiếu nại{getSortIndicator("complaintType")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("rootCause")}>Nguyên Nhân{getSortIndicator("rootCause")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("policy")}>Chính sách đền bù{getSortIndicator("policy")}</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-700/80 dark:hover:bg-slate-800/50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.createdAt}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold"><a href={row.eformLink || "#"} target="_blank" rel="noreferrer" className="text-[#2d6cdf] underline underline-offset-2 dark:text-[#8fb2ff]">{row.eformId}</a></td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.status}</td>
                  {showGroupFilter && <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.group}</td>}
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.compensationType}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.orderCode}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.customerId}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">{row.amountDisplay}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.damageRate}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.complaintType}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.rootCause}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.policy}</td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr className="border-t border-slate-200 dark:border-slate-700/80"><td colSpan={showGroupFilter ? 12 : 11} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">Không có dữ liệu đền bù phù hợp với bộ lọc hiện tại.</td></tr>
              )}
            </tbody>
            {sortedRows.length > 0 && (
              <tfoot className="sticky bottom-0 z-10">
                <tr className="border-t-2 border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800">
                  <td className="px-4 py-3" /><td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">TOTAL</td><td className="px-4 py-3" />
                  {showGroupFilter && <td className="px-4 py-3" />}
                  <td className="px-4 py-3" /><td className="px-4 py-3" /><td className="px-4 py-3" />
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{Math.round(totalCompensation).toLocaleString("vi-VN")}</td>
                  <td className="px-4 py-3" /><td className="px-4 py-3" /><td className="px-4 py-3" /><td className="px-4 py-3" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
      {sortedRows.length > 0 && <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">Đang hiển thị {visibleRows.length}/{sortedRows.length} phiếu đền bù.</div>}
    </div>
  );
}
