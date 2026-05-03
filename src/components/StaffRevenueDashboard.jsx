import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSortableTable } from "../hooks/useSortableTable";
import {
  formatCompactMoney,
  formatDeltaPercent,
  formatPercentDisplay,
  formatSalaryK,
} from "../utils/formatters";

function formatRevenueShare(current, previous) {
  const currentValue = Number(current || 0);
  const previousValue = Number(previous || 0);
  const denominator = currentValue + previousValue;
  if (!denominator) return "0%";
  return formatPercentDisplay((currentValue / denominator) * 100);
}

function ratioTone(current, previous) {
  const currentValue = Number(current || 0);
  const previousValue = Number(previous || 0);
  if (!previousValue) return "neutral";
  return currentValue - previousValue >= 0 ? "positive" : "negative";
}

function downloadCsv(filename, columns, rows) {
  const escapeCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const header = columns.map((column) => escapeCell(column.label)).join(",");
  const body = rows
    .map((row) => columns.map((column) => escapeCell(column.getValue(row))).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + header + "\n" + body], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function buildRevenueTrend(staffRecord) {
  const months = ["01/2026", "02/2026", "03/2026", "04/2026 MTD"];
  const revenue = Number(staffRecord.revenue || 0);
  const clientIds = Number(staffRecord.clientIdCount || 0);
  const ratios = [0.76, 0.84, 0.93, 1];

  return months.map((month, index) => ({
    month,
    revenue: Math.round(revenue * ratios[index]),
    clientIds: Math.max(1, Math.round(clientIds * (0.88 + index * 0.04))),
    salary: Math.round(Number(staffRecord.temporarySalary || 0) * (0.78 + index * 0.07)),
  }));
}

function buildClientRows(staffRecord, trend) {
  const totalClients = Number(staffRecord.clientIdCount || 0);
  const latestRevenue = Number(trend[trend.length - 1]?.revenue || 0);
  const previousRevenue = Number(trend[trend.length - 2]?.revenue || latestRevenue * 0.92);
  const twoMonthsAgoRevenue = Number(trend[trend.length - 3]?.revenue || latestRevenue * 0.84);
  const baseDate = new Date("2026-04-18T00:00:00");
  const rankValues = ["A", "A", "B", "B", "C", "C", "D", "E", "F", "", "", ""];

  return Array.from({ length: Math.min(totalClients, 12) }, (_, index) => {
    const weight = 1.24 - index * 0.055;
    const mtdRevenue = Math.max(
      4_000_000,
      Math.round((latestRevenue / Math.max(totalClients, 1)) * weight),
    );
    const mtd1Revenue = Math.max(
      3_400_000,
      Math.round((previousRevenue / Math.max(totalClients, 1)) * (weight * 0.98)),
    );
    const mtd2Revenue = Math.max(
      3_000_000,
      Math.round((twoMonthsAgoRevenue / Math.max(totalClients, 1)) * (weight * 0.95)),
    );
    const revenueRunrate = Math.round(mtdRevenue * (1.08 + (index % 4) * 0.02));
    const lastDate = new Date(baseDate);
    lastDate.setDate(baseDate.getDate() - index);

    return {
      clientId: `CID${String(index + 1).padStart(3, "0")}`,
      clientName: `Client ${index + 1}`,
      rank: rankValues[index] ?? "",
      successPickupDate: lastDate.toISOString().slice(0, 10),
      salesOwner: staffRecord.agentName,
      mtdRevenue,
      revenueRunrate,
      mtd1Revenue,
      mtd2Revenue,
    };
  });
}

function SectionTitle({ title, description }) {
  return (
    <div className="space-y-1">
      <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">{title}</div>
      {description ? (
        <div className="text-sm text-slate-500 dark:text-slate-400">{description}</div>
      ) : null}
    </div>
  );
}

function MetricRow({
  label,
  value,
  helper,
  helperTone = "neutral",
  className = "",
  footer = null,
  children = null,
}) {
  const helperClass =
    helperTone === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : helperTone === "negative"
        ? "text-rose-600 dark:text-rose-400"
        : "text-slate-500 dark:text-slate-400";

  return (
    <div className={`rounded-2xl border px-4 py-4 ${className}`}>
      <div className="text-base font-bold uppercase tracking-[0.12em] text-slate-700 dark:text-slate-100">
        {label}
      </div>
      <div className="mt-2 text-[36px] font-bold leading-none text-slate-900 dark:text-white">
        {value}
      </div>
      {helper ? <div className={`mt-2 text-sm font-medium ${helperClass}`}>{helper}</div> : null}
      {children}
      {footer ? (
        <div className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

function RatioCell({ current, previous }) {
  const tone = ratioTone(current, previous);
  const textClass =
    tone === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "negative"
        ? "text-rose-600 dark:text-rose-400"
        : "text-slate-600 dark:text-slate-300";

  return <span className={`font-semibold ${textClass}`}>{formatRevenueShare(current, previous)}</span>;
}

function parseClientSortValue(row, key) {
  if (key === "successPickupDate") {
    return new Date(row.successPickupDate || 0).getTime() || 0;
  }
  if (["mtdRevenue", "revenueRunrate", "mtd1Revenue", "mtd2Revenue"].includes(key)) {
    return Number(row[key] || 0);
  }
  if (["ratioN1", "ratioN2"].includes(key)) {
    const previous = key === "ratioN1" ? row.mtd1Revenue : row.mtd2Revenue;
    const current = Number(row.mtdRevenue || 0);
    const base = Number(previous || 0);
    const denominator = current + base;
    return denominator ? current / denominator : 0;
  }
  return String(row[key] ?? "");
}

function normalizeCareOwner(row) {
  const agentId = String(row.agentId || "").trim();
  const agentName = String(row.agentName || "").trim();
  if (agentId) {
    return `${agentId} - ${agentName || String(row.salesOwner || "").trim()}`;
  }
  return String(row.salesOwner || "").trim() || "-";
}

function parseEmployeeSortValue(row, key) {
  if (["clientCount", "mtdRevenue", "temporarySalary"].includes(key)) {
    return Number(row[key] || 0);
  }
  return String(row[key] ?? "");
}

function buildEmployeeCareRows(clientRows) {
  const grouped = new Map();

  for (const row of clientRows) {
    const employee = normalizeCareOwner(row);
    if (!grouped.has(employee)) {
      grouped.set(employee, {
        employee,
        clientIds: new Set(),
        mtdRevenue: 0,
      });
    }

    const current = grouped.get(employee);
    current.clientIds.add(String(row.clientId || ""));
    current.mtdRevenue += Number(row.mtdRevenue || 0);
  }

  return [...grouped.values()].map((row) => ({
    employee: row.employee,
    clientCount: row.clientIds.size,
    mtdRevenue: row.mtdRevenue,
    temporarySalary: Math.round(row.mtdRevenue * 0.007),
  }));
}

function buildRankSummaryRows(clientRows) {
  const rankOrder = ["A", "B", "C", "D", "E", "F"];
  const counts = new Map([...rankOrder, "blank"].map((rank) => [rank, 0]));

  for (const row of clientRows) {
    const rank = String(row.rank || "").trim().toUpperCase();
    if (rankOrder.includes(rank)) {
      counts.set(rank, Number(counts.get(rank) || 0) + 1);
    } else {
      counts.set("blank", Number(counts.get("blank") || 0) + 1);
    }
  }

  return [...rankOrder, "blank"].map((rank, index) => ({
    stt: index + 1,
    rank,
    count: Number(counts.get(rank) || 0),
  }));
}

function formatMonthLabel(monthKey, latestMonthKey) {
  const [year, month] = String(monthKey || "").split("-");
  if (!year || !month) return monthKey;
  const base = `Tháng ${month}/${year}`;
  return monthKey === latestMonthKey ? `${base} (MTD)` : base;
}

export default function StaffRevenueDashboard({
  staffRecord,
  theme,
  revenueTrend = null,
  clientRows: providedClientRows = null,
}) {
  const [pageSize, setPageSize] = useState("20");
  const [selectedMonthKey, setSelectedMonthKey] = useState("");
  const isLeaderView = /leader/i.test(String(staffRecord?.roleLabel || ""));

  const chartTheme =
    theme === "dark"
      ? {
          grid: "#475569",
          axis: "#94a3b8",
          tooltipBorder: "#334155",
          revenue: "#60a5fa",
          client: "#14b8a6",
          labelHalo: "#020617",
        }
      : {
          grid: "#dbe4f0",
          axis: "#64748b",
          tooltipBorder: "#d8e4ff",
          revenue: "#2563eb",
          client: "#0f766e",
          labelHalo: "#ffffff",
        };

  const trend = useMemo(
    () => (revenueTrend?.length ? revenueTrend : buildRevenueTrend(staffRecord)),
    [revenueTrend, staffRecord],
  );
  const latest = trend[trend.length - 1];
  const previousMonth = trend[trend.length - 2];
  const revenueDelta = previousMonth?.revenue
    ? ((latest.revenue - previousMonth.revenue) / previousMonth.revenue) * 100
    : 0;
  const salaryDeltaBase = Number(staffRecord.previousSalary || 0);
  const salaryDelta =
    salaryDeltaBase > 0
      ? ((Number(staffRecord.temporarySalary || 0) - salaryDeltaBase) / salaryDeltaBase) * 100
      : 0;

  const clientRows = useMemo(
    () =>
      (providedClientRows?.length ? providedClientRows : buildClientRows(staffRecord, trend)).map((row) => ({
        ...row,
        careOwner: normalizeCareOwner(row),
      })),
    [providedClientRows, staffRecord, trend],
  );

  const monthOptions = useMemo(() => {
    const monthKeys = [...new Set(clientRows.map((row) => String(row.monthKey || "").trim()).filter(Boolean))]
      .sort((a, b) => b.localeCompare(a));
    if (!monthKeys.length) return [];
    const latestMonthKey = monthKeys[0];
    return monthKeys.map((monthKey) => ({
      value: monthKey,
      label: formatMonthLabel(monthKey, latestMonthKey),
    }));
  }, [clientRows]);

  const effectiveMonthKey = useMemo(() => {
    if (!isLeaderView || !monthOptions.length) return selectedMonthKey;
    if (selectedMonthKey && monthOptions.some((option) => option.value === selectedMonthKey)) {
      return selectedMonthKey;
    }
    return monthOptions[0].value;
  }, [isLeaderView, monthOptions, selectedMonthKey]);

  const leaderScopedRows = useMemo(() => {
    if (!isLeaderView) return clientRows;
    if (!effectiveMonthKey) return clientRows;
    return clientRows.filter((row) => String(row.monthKey || "") === effectiveMonthKey);
  }, [clientRows, effectiveMonthKey, isLeaderView]);

  const { sortedData: sortedClientRows, getSortableConfig, getSortIndicator } =
    useSortableTable(leaderScopedRows, (a, b, sortConfig) => {
      const first = parseClientSortValue(a, sortConfig.key);
      const second = parseClientSortValue(b, sortConfig.key);
      const directionFactor = sortConfig.direction === "desc" ? -1 : 1;

      if (typeof first === "number" && typeof second === "number") {
        return (first - second) * directionFactor;
      }

      return (
        String(first).localeCompare(String(second), "vi", {
          numeric: true,
          sensitivity: "base",
        }) * directionFactor
      );
    });

  const visibleClientRows =
    pageSize === "all" ? sortedClientRows : sortedClientRows.slice(0, Number(pageSize));

  const rankSummaryRows = useMemo(() => buildRankSummaryRows(leaderScopedRows), [leaderScopedRows]);
  const totalRankCount = useMemo(
    () => rankSummaryRows.reduce((sum, row) => sum + Number(row.count || 0), 0),
    [rankSummaryRows],
  );
  const employeeCareRows = useMemo(() => buildEmployeeCareRows(leaderScopedRows), [leaderScopedRows]);
  const {
    sortedData: sortedEmployeeCareRows,
    getSortableConfig: getEmployeeSortableConfig,
    getSortIndicator: getEmployeeSortIndicator,
  } = useSortableTable(employeeCareRows, (a, b, sortConfig) => {
    const first = parseEmployeeSortValue(a, sortConfig.key);
    const second = parseEmployeeSortValue(b, sortConfig.key);
    const directionFactor = sortConfig.direction === "desc" ? -1 : 1;

    if (typeof first === "number" && typeof second === "number") {
      return (first - second) * directionFactor;
    }

    return (
      String(first).localeCompare(String(second), "vi", {
        numeric: true,
        sensitivity: "base",
      }) * directionFactor
    );
  });

  const legendFormatter = (value) => (
    <span style={{ color: chartTheme.axis, fontWeight: 600, fontSize: 14 }}>{value}</span>
  );

  const exportColumns = [
    { label: "ID Khach hang", getValue: (row) => row.clientId },
    {
      label: isLeaderView ? "Nhân viên chăm sóc" : "Tên Khách hàng",
      getValue: (row) => (isLeaderView ? row.careOwner : row.clientName),
    },
    { label: "Phân hạng", getValue: (row) => row.rank },
    { label: "Ngay lay thanh cong", getValue: (row) => row.successPickupDate },
    ...(isLeaderView ? [] : [{ label: "Sales Owner", getValue: (row) => row.salesOwner }]),
    { label: "Doanh thu LTC MTD", getValue: (row) => formatCompactMoney(row.mtdRevenue) },
    { label: "Doanh thu LTC runrate", getValue: (row) => formatCompactMoney(row.revenueRunrate) },
    { label: "DT MTD cùng kỳ N-1", getValue: (row) => formatCompactMoney(row.mtd1Revenue) },
    { label: "DT MTD cùng kỳ N-2", getValue: (row) => formatCompactMoney(row.mtd2Revenue) },
    { label: "Tỷ lệ DT MTD/MTD N-1", getValue: (row) => formatRevenueShare(row.mtdRevenue, row.mtd1Revenue) },
    { label: "Tỷ lệ DT MTD/MTD N-2", getValue: (row) => formatRevenueShare(row.mtdRevenue, row.mtd2Revenue) },
  ];

  const clientTotals = useMemo(() => {
    const totals = sortedClientRows.reduce(
      (acc, row) => {
        acc.mtdRevenue += Number(row.mtdRevenue || 0);
        acc.revenueRunrate += Number(row.revenueRunrate || 0);
        acc.mtd1Revenue += Number(row.mtd1Revenue || 0);
        acc.mtd2Revenue += Number(row.mtd2Revenue || 0);
        return acc;
      },
      { mtdRevenue: 0, revenueRunrate: 0, mtd1Revenue: 0, mtd2Revenue: 0 },
    );

    return {
      ...totals,
      ratioN1: formatRevenueShare(totals.mtdRevenue, totals.mtd1Revenue),
      ratioN2: formatRevenueShare(totals.mtdRevenue, totals.mtd2Revenue),
    };
  }, [sortedClientRows]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
          <div className="space-y-4">
            <MetricRow
              label="Doanh thu"
              value={formatCompactMoney(latest.revenue)}
              helper={`So với cùng kỳ tháng trước: ${formatDeltaPercent(revenueDelta)}`}
              helperTone={revenueDelta >= 0 ? "positive" : "negative"}
              className="border-[#d8e4ff] bg-blue-50/70 dark:border-slate-800 dark:bg-slate-900/70"
            />
            <MetricRow
              label="Client ID đang chăm sóc"
              value={latest.clientIds.toLocaleString("vi-VN")}
              className="border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/50 dark:bg-emerald-950/30"
            />
            {isLeaderView ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-4 dark:border-amber-900/50 dark:bg-amber-950/30">
                <div className="text-base font-bold uppercase tracking-[0.12em] text-slate-700 dark:text-slate-100">
                  Thống kê số lượng ID theo phân hạng
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-amber-200/80 dark:border-amber-900/60">
                  <table className="min-w-full text-sm">
                    <thead className="bg-white/70 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">STT</th>
                        <th className="px-3 py-2 text-left font-semibold">Phân hạng</th>
                        <th className="px-3 py-2 text-left font-semibold">Số lượng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankSummaryRows.map((row) => (
                        <tr key={row.rank} className="border-t border-amber-200/70 dark:border-amber-900/50">
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{row.stt}</td>
                          <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">{row.rank}</td>
                          <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">
                            {row.count.toLocaleString("vi-VN")}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t border-amber-300 bg-amber-100/70 dark:border-amber-800 dark:bg-amber-950/30">
                        <td className="px-3 py-2" />
                        <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-100">Tổng cộng</td>
                        <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-100">
                          {totalRankCount.toLocaleString("vi-VN")}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <MetricRow
                label="Lương tạm tính"
                value={formatSalaryK(staffRecord.temporarySalary)}
                helper={`So với cùng kỳ tháng trước: ${formatDeltaPercent(salaryDelta)}`}
                helperTone={salaryDelta >= 0 ? "positive" : "negative"}
                className="border-amber-200 bg-amber-50/80 dark:border-amber-900/50 dark:bg-amber-950/30"
                footer="Công thức lương = Doanh thu LTC x %KPI x 0.7%"
              >
                <div className="mt-4 h-[90px] rounded-xl bg-white/60 px-2 py-2 dark:bg-slate-950/40">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                      <Line
                        type="monotone"
                        dataKey="salary"
                        stroke={theme === "dark" ? "#f59e0b" : "#d97706"}
                        strokeWidth={2.5}
                        dot={{ r: 2.5, strokeWidth: 0 }}
                        isAnimationActive={false}
                        label={({ x, y, value, index }) => (
                          <text
                            x={x + (index === 0 ? 8 : index === trend.length - 1 ? -8 : 0)}
                            y={Math.max(y - 8, 14)}
                            textAnchor={
                              index === 0
                                ? "start"
                                : index === trend.length - 1
                                  ? "end"
                                  : "middle"
                            }
                            fontSize="11"
                            fill={theme === "dark" ? "#fcd34d" : "#b45309"}
                            fontWeight="700"
                            stroke={chartTheme.labelHalo}
                            strokeWidth="3"
                            paintOrder="stroke"
                          >
                            {formatSalaryK(value)}
                          </text>
                        )}
                      />
                      <Tooltip
                        formatter={(value) => formatSalaryK(value)}
                        contentStyle={{
                          borderRadius: 12,
                          border: `1px solid ${chartTheme.tooltipBorder}`,
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </MetricRow>
            )}
          </div>
        </div>

        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
          <SectionTitle
            title="Biểu đồ doanh thu và Client ID đang chăm sóc"
            description="Nhìn đồng thời xu hướng doanh thu LTC và số Client ID đang chăm sóc từ đầu năm đến MTD."
          />
          <div className="mt-4 h-[520px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 24, right: 24, left: 12, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis
                  dataKey="month"
                  padding={{ left: 28, right: 28 }}
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, (dataMax) => Math.ceil(Number(dataMax || 0) * 1.5)]}
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => formatCompactMoney(value)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, (dataMax) => Math.max(10, Math.ceil(Number(dataMax || 0) * 2))]}
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value, name) =>
                    name === "Client ID đang chăm sóc"
                      ? Number(value || 0).toLocaleString("vi-VN")
                      : formatCompactMoney(value)
                  }
                  contentStyle={{
                    borderRadius: 14,
                    border: `1px solid ${chartTheme.tooltipBorder}`,
                  }}
                />
                <Legend formatter={legendFormatter} wrapperStyle={{ paddingTop: 12 }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Doanh thu LTC"
                  stroke={chartTheme.revenue}
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 0 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="clientIds"
                  name="Client ID đang chăm sóc"
                  stroke={chartTheme.client}
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SectionTitle title="Bảng danh sách Client ID hiện tại" />
          {!isLeaderView && (
            <div className="flex items-center gap-2">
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
                  <option value="all">Toan bo</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() =>
                  downloadCsv("bang-danh-sach-client-id-hien-tai.csv", exportColumns, sortedClientRows)
                }
                className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#edf4ff] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8fb2ff] dark:hover:border-slate-500 dark:hover:bg-slate-800"
              >
                Tải dữ liệu
              </button>
            </div>
          )}
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="max-h-[480px] overflow-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-200">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">STT</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("clientId")}>
                      ID Khach hang
                      {getSortIndicator("clientId")}
                    </span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig(isLeaderView ? "careOwner" : "clientName")}>
                      {isLeaderView ? "Nhân viên chăm sóc" : "Tên Khách hàng"}
                      {getSortIndicator(isLeaderView ? "careOwner" : "clientName")}
                    </span>
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                    <span {...getSortableConfig("rank")}>
                      Phân hạng
                      {getSortIndicator("rank")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("successPickupDate")}
                      className="inline-flex min-w-[104px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Ngay lay
                        <br />
                        thanh cong
                      </span>
                      {getSortIndicator("successPickupDate")}
                    </span>
                  </th>
                  {!isLeaderView && (
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                      <span {...getSortableConfig("salesOwner")}>
                        Sales Owner
                        {getSortIndicator("salesOwner")}
                      </span>
                    </th>
                  )}
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("mtdRevenue")}
                      className="inline-flex min-w-[96px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Doanh thu
                        <br />
                        MTD
                      </span>
                      {getSortIndicator("mtdRevenue")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("revenueRunrate")}
                      className="inline-flex min-w-[96px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Doanh thu
                        <br />
                        runrate
                      </span>
                      {getSortIndicator("revenueRunrate")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("mtd1Revenue")}
                      className="inline-flex min-w-[116px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Doanh thu MTD
                        <br />
                        cùng kỳ N-1
                      </span>
                      {getSortIndicator("mtd1Revenue")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("mtd2Revenue")}
                      className="inline-flex min-w-[116px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Doanh thu MTD
                        <br />
                        cùng kỳ N-2
                      </span>
                      {getSortIndicator("mtd2Revenue")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("ratioN1")}
                      className="inline-flex min-w-[132px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Tỷ lệ doanh thu
                        <br />
                        MTD vs MTD N-1
                      </span>
                      {getSortIndicator("ratioN1")}
                    </span>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    <span
                      {...getSortableConfig("ratioN2")}
                      className="inline-flex min-w-[132px] items-start gap-1 whitespace-normal leading-tight"
                    >
                      <span>
                        Tỷ lệ doanh thu
                        <br />
                        MTD vs MTD N-2
                      </span>
                      {getSortIndicator("ratioN2")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleClientRows.map((row, index) => {
                  const daysFromToday = Math.floor(
                    (new Date("2026-04-21T00:00:00") - new Date(row.successPickupDate)) / 86400000,
                  );
                  const isLatePickup = daysFromToday > 7;

                  return (
                    <tr
                      key={`${row.clientId}-${index}`}
                      className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                        {index + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 dark:text-slate-200">
                        {row.clientId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                        {isLeaderView ? row.careOwner : row.clientName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                        {row.rank}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 ${
                          isLatePickup
                            ? "font-semibold text-rose-600 dark:text-rose-400"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {row.successPickupDate}
                      </td>
                      {!isLeaderView && (
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                          {row.salesOwner}
                        </td>
                      )}
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {formatCompactMoney(row.mtdRevenue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {formatCompactMoney(row.revenueRunrate)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                        {formatCompactMoney(row.mtd1Revenue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                        {formatCompactMoney(row.mtd2Revenue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <RatioCell current={row.mtdRevenue} previous={row.mtd1Revenue} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <RatioCell current={row.mtdRevenue} previous={row.mtd2Revenue} />
                      </td>
                    </tr>
                  );
                })}
                {visibleClientRows.length === 0 && (
                  <tr className="border-t border-slate-200 dark:border-slate-800">
                    <td
                      colSpan={isLeaderView ? 11 : 12}
                      className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                    >
                      Khong co khach hang phu hop voi bo loc hien tai.
                    </td>
                  </tr>
                )}
              </tbody>
              {sortedClientRows.length > 0 && (
                <tfoot className="sticky bottom-0 z-10">
                  <tr className="border-t-2 border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800">
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">#</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">TOTAL</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                      {sortedClientRows.length.toLocaleString("vi-VN")} Client ID
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">-</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">-</td>
                    {!isLeaderView && <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">-</td>}
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{formatCompactMoney(clientTotals.mtdRevenue)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{formatCompactMoney(clientTotals.revenueRunrate)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">{formatCompactMoney(clientTotals.mtd1Revenue)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">{formatCompactMoney(clientTotals.mtd2Revenue)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{clientTotals.ratioN1}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-slate-100">{clientTotals.ratioN2}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
        {sortedClientRows.length > 0 && (
          <div className="mt-3 text-right text-xs text-slate-500 dark:text-slate-400">
            Dang hien thi {visibleClientRows.length}/{sortedClientRows.length} khach hang.
            {pageSize !== "all" ? " Đổi mức hiển thị để xem thêm." : ""}
          </div>
        )}
      </div>

      {isLeaderView && (
        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <SectionTitle title="Bảng Client ID theo NV" />
            <div className="flex items-center gap-2">
              {monthOptions.length > 0 && (
                <label className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tháng</span>
                  <select
                    value={effectiveMonthKey}
                    onChange={(e) => setSelectedMonthKey(e.target.value)}
                    className="h-11 min-w-[190px] rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {monthOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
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
                  <option value="all">Toan bo</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() =>
                  downloadCsv("bang-danh-sach-client-id-hien-tai.csv", exportColumns, sortedClientRows)
                }
                className="h-11 rounded-xl border border-[#d8e4ff] bg-white px-4 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#edf4ff] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8fb2ff] dark:hover:border-slate-500 dark:hover:bg-slate-800"
              >
                Tải dữ liệu
              </button>
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="max-h-[480px] overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">STT</th>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                      <span {...getEmployeeSortableConfig("employee")}>
                        Nhân viên chăm sóc
                        {getEmployeeSortIndicator("employee")}
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                      <span {...getEmployeeSortableConfig("clientCount")}>
                        Số lượng ID Client
                        {getEmployeeSortIndicator("clientCount")}
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                      <span {...getEmployeeSortableConfig("mtdRevenue")}>
                        Doanh thu MTD
                        {getEmployeeSortIndicator("mtdRevenue")}
                      </span>
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-semibold">
                      <span {...getEmployeeSortableConfig("temporarySalary")}>
                        Lương tạm tính
                        {getEmployeeSortIndicator("temporarySalary")}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEmployeeCareRows.map((row, index) => (
                    <tr
                      key={`${row.employee}-${index}`}
                      className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-500 dark:text-slate-400">
                        {index + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-200">
                        {row.employee}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {row.clientCount.toLocaleString("vi-VN")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {formatCompactMoney(row.mtdRevenue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {formatCompactMoney(row.temporarySalary)}
                      </td>
                    </tr>
                  ))}
                  {sortedEmployeeCareRows.length === 0 && (
                    <tr className="border-t border-slate-200 dark:border-slate-800">
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                        Không có dữ liệu nhân viên chăm sóc.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


