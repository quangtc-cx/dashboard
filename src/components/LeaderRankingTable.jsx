import { useMemo, useState } from "react";
import { useSortableTable, parseNumberValue } from "../hooks/useSortableTable";

function downloadCsv(filename, columns, rows) {
  const escapeCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const header = columns.map((column) => escapeCell(column.label)).join(",");
  const body = rows
    .map((row) => columns.map((column) => escapeCell(column.getValue(row))).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + header + "\n" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function LeaderRankingTable({ rows, monthOptions = [], monthValue = "", onMonthChange = null }) {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState("20");

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return rows;
    return rows.filter((row) => {
      return (
        row.leaderName.toLowerCase().includes(keyword) ||
        row.scope.toLowerCase().includes(keyword) ||
        row.leaderId.toLowerCase().includes(keyword)
      );
    });
  }, [rows, search]);

  const { sortedData: sortedRows, getSortableConfig, getSortIndicator } = useSortableTable(
    filteredRows,
    (a, b, sortConfig) => {
      const directionFactor = sortConfig.direction === "desc" ? -1 : 1;
      const first = parseNumberValue(a[sortConfig.key] ?? a[`${sortConfig.key}Display`] ?? 0);
      const second = parseNumberValue(b[sortConfig.key] ?? b[`${sortConfig.key}Display`] ?? 0);

      if (!Number.isNaN(first) && !Number.isNaN(second) && (first !== 0 || second !== 0)) {
        return (first - second) * directionFactor;
      }

      return (
        String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? ""), "vi", {
          numeric: true,
          sensitivity: "base",
        }) * directionFactor
      );
    },
  );

  const visibleRows = pageSize === "all" ? sortedRows : sortedRows.slice(0, Number(pageSize));

  const exportColumns = [
    { label: "Hạng", getValue: (row) => row.rank },
    { label: "Leader ID", getValue: (row) => row.leaderId },
    { label: "Tên Leader", getValue: (row) => row.leaderName },
    { label: "SL NV", getValue: (row) => row.members },
    { label: "Group", getValue: (row) => row.scope },
    { label: "KPI", getValue: (row) => row.kpiDisplay },
    { label: "% SLA xử lý", getValue: (row) => row.slaDisplay },
    { label: "% SLA 1st", getValue: (row) => row.sla1stDisplay },
    { label: "% Backlog", getValue: (row) => row.backlogDisplay },
  ];

  return (
    <div className="rounded-[22px] border border-[#d8e4ff] bg-white p-4 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-700 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">Bảng xếp hạng KPI Leader</div>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          {onMonthChange && monthOptions.length > 0 && (
            <label className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tháng</span>
              <select
                value={monthValue}
                onChange={(e) => onMonthChange(e.target.value)}
                className="h-11 min-w-[180px] rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {monthOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo leader hoặc group..."
            className="h-11 min-w-[260px] rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />

          <label className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Hiển thị</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="all">Toàn bộ</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => downloadCsv("bang-xep-hang-kpi-leader.csv", exportColumns, sortedRows)}
            className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#edf4ff] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8fb2ff] dark:hover:border-slate-500 dark:hover:bg-slate-800"
          >
            Tải dữ liệu
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/80">
        <div className="max-h-[480px] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-[#f8fafc] text-slate-600 dark:bg-slate-800/95 dark:text-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("rank")}>Hạng{getSortIndicator("rank")}</span></th>
                <th className="px-4 py-3 text-left font-semibold">Leader ID</th>
                <th className="px-4 py-3 text-left font-semibold">Tên Leader</th>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("members")}>SL NV{getSortIndicator("members")}</span></th>
                <th className="px-4 py-3 text-left font-semibold">Group</th>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("kpi")}>Tổng KPI{getSortIndicator("kpi")}</span></th>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("sla")}>% SLA xử lý{getSortIndicator("sla")}</span></th>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("sla1st")}>% SLA 1st{getSortIndicator("sla1st")}</span></th>
                <th className="px-4 py-3 text-left font-semibold"><span {...getSortableConfig("backlog")}>% Backlog{getSortIndicator("backlog")}</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={`${row.leaderId}-${row.scope}`} className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-700/80 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-bold text-[#ff7a59]">#{row.rank}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.leaderId}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{row.leaderName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.members}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.scope}</td>
                  <td className={`px-4 py-3 font-bold ${row.kpi < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.kpiDisplay}</td>
                  <td className={`px-4 py-3 font-semibold ${row.sla < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.slaDisplay}</td>
                  <td className={`px-4 py-3 font-semibold ${row.sla1st < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.sla1stDisplay}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.backlogDisplay}</td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr className="border-t border-slate-200 dark:border-slate-700/80">
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Không có leader phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {sortedRows.length > 0 && (
        <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">
          Đang hiển thị {visibleRows.length}/{sortedRows.length} leader.
          {pageSize !== "all" ? " Đổi mức hiển thị để xem thêm." : ""}
        </div>
      )}
    </div>
  );
}


