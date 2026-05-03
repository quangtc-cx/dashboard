import { useMemo, useState } from "react";
import { DASHBOARD_SETTINGS } from "../data/settings";
import { useSortableTable, parseNumberValue } from "../hooks/useSortableTable";

function rankBadge(rank) {
  if (rank === 1) return "Top 1";
  if (rank === 2) return "Top 2";
  if (rank === 3) return "Top 3";
  return `#${rank}`;
}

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

function SearchInput({ value, onChange, placeholder, widthClass = "w-full" }) {
  return (
    <div className={`relative ${widthClass}`}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-[#d8e4ff] bg-white py-2 pl-10 pr-4 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-[#8fb2ff]"
      />
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function StaffPerformanceRanking({
  rows,
  currentAgentId,
  rankingMonthOptions = [],
  rankingMonthValue = "",
  onRankingMonthChange = null,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [groupQuery, setGroupQuery] = useState("");
  const [pageSize, setPageSize] = useState("20");
  const totalKpiThreshold = (DASHBOARD_SETTINGS.targets.totalKpi || 90) / 100;

  const filteredData = useMemo(() => {
    const nameQuery = searchQuery.toLowerCase().trim();
    const groupKeyword = groupQuery.toLowerCase().trim();

    return rows.filter((row) => {
      const matchName =
        !nameQuery ||
        row.name.toLowerCase().includes(nameQuery) ||
        row.id.toLowerCase().includes(nameQuery);
      const matchGroup = !groupKeyword || String(row.group || "").toLowerCase().includes(groupKeyword);
      return matchName && matchGroup;
    });
  }, [rows, searchQuery, groupQuery]);

  const { sortedData: sortedRows, getSortableConfig, getSortIndicator } = useSortableTable(
    filteredData,
    (a, b, sortConfig) => {
      const directionFactor = sortConfig.direction === "desc" ? -1 : 1;
      return (parseNumberValue(a[sortConfig.key]) - parseNumberValue(b[sortConfig.key])) * directionFactor;
    },
  );

  const visibleRows = pageSize === "all" ? sortedRows : sortedRows.slice(0, Number(pageSize));

  const exportColumns = [
    { label: "Hạng", getValue: (row) => row.rank },
    { label: "Mã NV", getValue: (row) => row.id },
    { label: "Tên nhân viên", getValue: (row) => row.name },
    { label: "Group", getValue: (row) => row.group },
    { label: "Số lượng ticket", getValue: (row) => row.volume },
    { label: "Tổng KPI", getValue: (row) => row.kpiDisplay },
    { label: "% SLA", getValue: (row) => row.sla },
    { label: "% SLA 1st", getValue: (row) => row.sla1st },
    { label: "% Backlog", getValue: (row) => row.backlog },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-[22px] border border-[#d8e4ff] bg-white p-4 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-700 dark:bg-slate-900/70 dark:shadow-[0_12px_35px_rgba(0,0,0,0.22)]">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">Bảng xếp hạng KPI Nhân viên</div>
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            {onRankingMonthChange && rankingMonthOptions.length > 0 && (
              <label className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tháng</span>
                <select
                  value={rankingMonthValue}
                  onChange={(e) => onRankingMonthChange(e.target.value)}
                  className="h-11 min-w-[180px] rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  {rankingMonthOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <SearchInput
              value={groupQuery}
              onChange={setGroupQuery}
              placeholder="Tìm theo group..."
              widthClass="xl:w-[220px]"
            />

            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm theo tên hoặc mã NV..."
              widthClass="xl:w-[260px]"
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
              onClick={() => downloadCsv("bang-xep-hang-kpi-nhan-vien.csv", exportColumns, sortedRows)}
              className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#edf4ff] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8fb2ff] dark:hover:border-slate-500 dark:hover:bg-slate-800"
            >
              Tải dữ liệu
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700/80">
          <div className="max-h-[480px] overflow-y-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 z-10 select-none bg-[#f8fafc] text-slate-600 dark:bg-slate-800/95 dark:text-slate-200">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("rank")}>Hạng{getSortIndicator("rank")}</span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Mã NV</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Tên nhân viên</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Group</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("volume")}>Số lượng ticket{getSortIndicator("volume")}</span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("kpi")}>Tổng KPI{getSortIndicator("kpi")}</span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("sla")}>% SLA{getSortIndicator("sla")}</span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("sla1st")}>% SLA 1st{getSortIndicator("sla1st")}</span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("backlog")}>% Backlog{getSortIndicator("backlog")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const isCurrentUser = row.id === currentAgentId;
                  const kpiValue = Number(row.kpi) || 0;
                  const slaValue = parseNumberValue(row.sla);
                  const sla1stValue = parseNumberValue(row.sla1st);

                  return (
                    <tr
                      key={`${row.id}-${row.rank}`}
                      className={`border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-700/80 dark:hover:bg-slate-800/60 ${isCurrentUser ? "bg-rose-50/60 dark:bg-rose-950/16" : ""}`}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-[#ff7a59]">{rankBadge(row.rank)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">{row.id}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {row.name}
                        {isCurrentUser && (
                          <span className="ml-2 rounded-full bg-rose-100 px-2 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                            Bạn
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.group}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{row.volume}</td>
                      <td className={`whitespace-nowrap px-4 py-3 font-bold ${kpiValue < totalKpiThreshold ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.kpiDisplay}</td>
                      <td className={`whitespace-nowrap px-4 py-3 font-semibold ${slaValue < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.sla}</td>
                      <td className={`whitespace-nowrap px-4 py-3 font-semibold ${sla1stValue < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.sla1st}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.backlog}</td>
                    </tr>
                  );
                })}
                {visibleRows.length === 0 && (
                  <tr className="border-t border-slate-200 dark:border-slate-700/80">
                    <td colSpan={9} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                      Không có nhân viên phù hợp với bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {pageSize !== "all" && sortedRows.length > Number(pageSize) && (
          <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">
            Đang hiển thị {visibleRows.length}/{sortedRows.length} nhân viên. Đổi mức hiển thị để xem thêm.
          </div>
        )}
      </div>
    </div>
  );
}


