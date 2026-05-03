import { useMemo, useState } from "react";
import { useSortableTable } from "../hooks/useSortableTable";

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

export default function LeaderManagedEmployeeTable({ rows }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState("20");

  const filteredRows = useMemo(() => {
    const keyword = searchQuery.toLowerCase().trim();
    if (!keyword) return rows;
    return rows.filter((row) =>
      row.id.toLowerCase().includes(keyword) ||
      row.name.toLowerCase().includes(keyword) ||
      String(row.group || row.team || "").toLowerCase().includes(keyword)
    );
  }, [rows, searchQuery]);

  const { sortedData: sortedRows, getSortableConfig, getSortIndicator } = useSortableTable(
    filteredRows,
    (a, b, sortConfig) => {
      const directionFactor = sortConfig.direction === "desc" ? -1 : 1;
      return String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? ""), "vi", {
        numeric: true,
        sensitivity: "base",
      }) * directionFactor;
    },
  );

  const visibleRows = pageSize === "all" ? sortedRows : sortedRows.slice(0, Number(pageSize));

  const exportColumns = [
    { label: "ID NV", getValue: (row) => row.id },
    { label: "Họ và tên", getValue: (row) => row.name },
    { label: "Ưu tiên 1", getValue: (row) => row.priority1 },
    { label: "Ưu tiên 2", getValue: (row) => row.priority2 },
    { label: "Ưu tiên 3", getValue: (row) => row.priority3 },
  ];

  return (
    <div className="rounded-[22px] border border-[#d8e4ff] bg-white p-4 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-700 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">Danh sách NV của Leader quản lý</div>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm theo ID, tên hoặc group..."
            className="h-11 min-w-[280px] rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />
          <label className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Hiển thị</span>
            <select
              value={pageSize}
              onChange={(event) => setPageSize(event.target.value)}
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
            onClick={() => downloadCsv("danh-sach-nv-leader-quan-ly.csv", exportColumns, sortedRows)}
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
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("id")}>ID NV{getSortIndicator("id")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("name")}>Họ và tên{getSortIndicator("name")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("priority1")}>Ưu tiên 1{getSortIndicator("priority1")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("priority2")}>Ưu tiên 2{getSortIndicator("priority2")}</span></th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold"><span {...getSortableConfig("priority3")}>Ưu tiên 3{getSortIndicator("priority3")}</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, index) => (
                row ? (
                  <tr key={`${row.id}-${index}`} className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-700/80 dark:hover:bg-slate-800/50">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{row.id}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{row.name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.priority1}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.priority2}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{row.priority3}</td>
                  </tr>
                ) : null
              ))}
              {visibleRows.length === 0 && (
                <tr className="border-t border-slate-200 dark:border-slate-700/80">
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Không có nhân viên phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {sortedRows.length > 0 && pageSize !== "all" && (
        <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">
          Đang hiển thị {visibleRows.length}/{sortedRows.length} nhân viên. Đổi mức hiển thị để xem thêm.
        </div>
      )}
    </div>
  );
}


