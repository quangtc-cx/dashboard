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

export default function EmployeeRankingTable({ rows }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [groupQuery, setGroupQuery] = useState("");
  const [pageSize, setPageSize] = useState("20");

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
    <div className="rounded-[22px] border border-[#d8e4ff] bg-white p-4 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-700 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">Bảng xếp hạng KPI Nhân viên</div>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <input
            type="text"
            value={groupQuery}
            onChange={(e) => setGroupQuery(e.target.value)}
            placeholder="Tìm theo group..."
            className="h-11 min-w-[220px] rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên hoặc mã NV..."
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
            onClick={() => downloadCsv("bang-xep-hang-kpi-nhan-vien-leader.csv", exportColumns, sortedRows)}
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
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("rank")}>Hạng{getSortIndicator("rank")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Mã NV</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Tên nhân viên</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">Group</th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("volume")}>Số lượng ticket{getSortIndicator("volume")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("kpi")}>Tổng KPI{getSortIndicator("kpi")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("sla")}>% SLA{getSortIndicator("sla")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("sla1st")}>% SLA 1st{getSortIndicator("sla1st")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("backlog")}>% Backlog{getSortIndicator("backlog")}</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const kpiValue = Number(row.kpi) || 0;
                const slaValue = parseNumberValue(row.sla);
                const sla1stValue = parseNumberValue(row.sla1st);
                return (
                  <tr key={`${row.id}-${row.rank}`} className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-700/80 dark:hover:bg-slate-800/50">
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-[#ff7a59]">#{row.rank}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">{row.id}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{row.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.group}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{row.volume}</td>
                    <td className={`whitespace-nowrap px-4 py-3 font-bold ${kpiValue < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.kpiDisplay}</td>
                    <td className={`whitespace-nowrap px-4 py-3 font-semibold ${slaValue < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.sla}</td>
                    <td className={`whitespace-nowrap px-4 py-3 font-semibold ${sla1stValue < 90 ? "text-rose-600 dark:text-rose-300" : "text-emerald-600 dark:text-emerald-400"}`}>{row.sla1st}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{row.backlog}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {sortedRows.length > 0 && (
        <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">
          Đang hiển thị {visibleRows.length}/{sortedRows.length} nhân viên.
          {pageSize !== "all" ? " Đổi mức hiển thị để xem thêm." : ""}
        </div>
      )}
    </div>
  );
}


