import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StaffPerformanceRanking from "./StaffPerformanceRanking";
import { formatRatioAsPercent } from "../utils/formatters";

function getMonthKey(dateText) {
  const text = String(dateText || "").trim();
  const match = text.match(/^(\d{4})-(\d{2})/);
  if (!match) return null;
  return `${match[1]}-${match[2]}`;
}

function formatMonthLabel(monthKey, latestMonthKey) {
  if (!monthKey) return "";
  const [year, month] = monthKey.split("-");
  const base = `Tháng ${month}/${year}`;
  return monthKey === latestMonthKey ? `${base} (MTD)` : base;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function renderValueLabel({
  x,
  y,
  value,
  index,
  total,
  fill,
  formatter,
  dy = -12,
  startDx = 12,
  endDx = -12,
  defaultDx = 0,
  anchorStart = "start",
  anchorMiddle = "middle",
  anchorEnd = "end",
  halo,
  minY = 18,
}) {
  return (
    <text
      x={x + (index === 0 ? startDx : index === total - 1 ? endDx : defaultDx)}
      y={Math.max(y + dy, minY)}
      textAnchor={index === 0 ? anchorStart : index === total - 1 ? anchorEnd : anchorMiddle}
      fontSize="16"
      fill={fill}
      fontWeight="700"
      stroke={halo}
      strokeWidth="4"
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {formatter(value)}
    </text>
  );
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

function toneClass(tone) {
  if (tone === "green") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300";
  }
  if (tone === "red") {
    return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300";
  }
  if (tone === "amber") {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300";
  }
  return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300";
}

function PriorityPanel({ items, title }) {
  return (
    <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] dark:border-slate-800 dark:bg-slate-950/92">
      <SectionTitle title={title} />
      <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-3">
        {items.map((item, index) => (
          <div key={`${item.title}-${index}`} className={`rounded-2xl border px-4 py-3 ${toneClass(item.tone)}`}>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-70">
              Ưu tiên {index + 1}
            </div>
            <div className="mt-2 text-[15px] font-bold">{item.title}</div>
            <div className="mt-1 text-[12px] italic opacity-75">{item.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildTrendSeries(staffRecord) {
  const trendMonths = ["01/2026", "02/2026", "03/2026", "04/2026 MTD"];
  const factors = [
    { kpi: -0.06, sla: -0.05, sla1st: -0.08, backlog: 0.09 },
    { kpi: -0.04, sla: -0.03, sla1st: -0.06, backlog: 0.07 },
    { kpi: -0.02, sla: -0.015, sla1st: -0.03, backlog: 0.04 },
    { kpi: 0, sla: 0, sla1st: 0, backlog: 0 },
  ];

  return trendMonths.map((month, index) => ({
    month,
    kpi: clamp((staffRecord.kpi || 0) + factors[index].kpi, 0, 1),
    sla: clamp((staffRecord.slaXuLy || 0) + factors[index].sla, 0, 1),
    sla1st: clamp((staffRecord.slaFirst || 0) + factors[index].sla1st, 0, 1),
    backlog: Math.max(0, (staffRecord.backlogInDay || 0) + factors[index].backlog),
  }));
}

function buildMonthlyRankingRows(rows, monthKey, latestMonthKey) {
  const monthOffsets = {
    "2026-01": { kpi: -0.06, sla: -0.05, sla1st: -0.08, backlog: 0.09 },
    "2026-02": { kpi: -0.04, sla: -0.03, sla1st: -0.06, backlog: 0.07 },
    "2026-03": { kpi: -0.02, sla: -0.015, sla1st: -0.03, backlog: 0.04 },
  };
  const offset = monthOffsets[monthKey] || { kpi: 0, sla: 0, sla1st: 0, backlog: 0 };

  return rows
    .map((row) => {
      const kpi = clamp(Number(row.kpi || 0) + offset.kpi, 0, 1);
      const slaXuLy = clamp(Number(row.slaXuLy || 0) + offset.sla, 0, 1);
      const slaFirst = clamp(Number(row.slaFirst || 0) + offset.sla1st, 0, 1);
      const backlogInDay = Math.max(0, Number(row.backlogInDay || 0) + offset.backlog);
      const volumeBase = Number(String(row.volume || "0").replace(/[^\d]/g, "")) || 0;
      const volumeAdjusted = Math.round(
        volumeBase *
          (monthKey === latestMonthKey
            ? 1
            : monthKey === "2026-03"
              ? 0.96
              : monthKey === "2026-02"
                ? 0.91
                : 0.87),
      );

      return {
        ...row,
        kpi,
        slaXuLy,
        slaFirst,
        backlogInDay,
        volume: volumeAdjusted.toLocaleString("vi-VN"),
        kpiDisplay: formatRatioAsPercent(kpi),
        sla: formatRatioAsPercent(slaXuLy),
        sla1st: formatRatioAsPercent(slaFirst),
        backlog: formatRatioAsPercent(backlogInDay),
      };
    })
    .sort((a, b) => b.kpi - a.kpi)
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export default function StaffOverviewDashboard({
  staffRecord,
  rankingRows,
  backlogRows,
  theme,
  beforeRanking = null,
  afterRanking = null,
  monthlySeries = null,
  rankingRowsByMonth = null,
  rankingMonthOptionsProp = null,
  chartFilters = null,
}) {
  const [detailLayer, setDetailLayer] = useState("all");
  const [rankingMonth, setRankingMonth] = useState("");

  const chartTheme =
    theme === "dark"
      ? {
          grid: "#475569",
          axis: "#94a3b8",
          tooltipBorder: "#334155",
          kpiLine: "#60a5fa",
          kpiLabel: "#dbeafe",
          rankLine: "#fb923c",
          rankLabel: "#fdba74",
          slaLine: "#fb923c",
          slaLabel: "#fed7aa",
          sla1stLine: "#2dd4bf",
          sla1stLabel: "#99f6e4",
          backlogBar: "#ef4444",
          backlogBarLabel: "#ffffff",
          labelHalo: "#020617",
        }
      : {
          grid: "#dbe4f0",
          axis: "#64748b",
          tooltipBorder: "#d8e4ff",
          kpiLine: "#2563eb",
          kpiLabel: "#1e3a8a",
          rankLine: "#f97316",
          rankLabel: "#c2410c",
          slaLine: "#f97316",
          slaLabel: "#9a3412",
          sla1stLine: "#0f766e",
          sla1stLabel: "#115e59",
          backlogBar: "#dc2626",
          backlogBarLabel: "#ffffff",
          labelHalo: "#ffffff",
        };

  const legendFormatter = (value) => (
    <span style={{ color: chartTheme.axis, fontWeight: 600, fontSize: 14 }}>{value}</span>
  );

  const staffTrend = useMemo(() => {
    if (monthlySeries?.length) return monthlySeries;
    return buildTrendSeries(staffRecord);
  }, [monthlySeries, staffRecord]);

  const currentRank = Number(staffRecord.rank || 1);
  const kpiRankTrend = useMemo(() => {
    if (monthlySeries?.length && monthlySeries.some((point) => point.rank)) {
      return staffTrend.map((point, index) => ({
        ...point,
        rank: Number(point.rank || currentRank || index + 1),
      }));
    }

    return staffTrend.map((point, index) => ({
      ...point,
      rank: Math.max(1, Math.round(currentRank + (staffTrend.length - index - 1) * 6 + (0.92 - point.kpi) * 35)),
    }));
  }, [currentRank, monthlySeries, staffTrend]);

  const pendingRows = useMemo(() => {
    const latestMonthKey =
      [...new Set(backlogRows.map((row) => getMonthKey(row.createdAt)).filter(Boolean))].sort((a, b) =>
        b.localeCompare(a),
      )[0] || "";

    return backlogRows.filter((row) => {
      const status = String(row.status || "").trim().toLowerCase();
      return (
        getMonthKey(row.createdAt) === latestMonthKey &&
        (!status || status === "chua" || status === "pending" || status === "open")
      );
    });
  }, [backlogRows]);

  const pendingByType = useMemo(
    () =>
      ["Hỏi Giao/Lấy/Trả hàng", "Khiếu nại", "Thay đổi thông tin", "Tư vấn"].map((label) => ({
        label,
        count: pendingRows.filter((row) => row.ticketType === label).length,
      })),
    [pendingRows],
  );

  const topType = pendingByType.slice().sort((a, b) => b.count - a.count)[0];

  const detailLayerOptions = [
    {
      key: "all",
      label: "Tổng",
      slaLabel: "% SLA xử lý",
      backlogLabel: "% Backlog trong ngày",
      shifts: { sla: [0, 0, 0, 0], backlog: [0, 0, 0, 0] },
    },
    {
      key: "glt",
      label: "Hối Giao Lấy Trả",
      slaLabel: "% SLA Hối Giao Lấy Trả",
      backlogLabel: "% Backlog Hối Giao Lấy Trả",
      shifts: { sla: [-0.05, -0.03, -0.02, -0.01], backlog: [0.04, 0.03, 0.025, 0.02] },
    },
    {
      key: "kn",
      label: "Khiếu Nại",
      slaLabel: "% SLA Khiếu Nại",
      backlogLabel: "% Backlog Khiếu Nại",
      shifts: { sla: [-0.07, -0.05, -0.035, -0.03], backlog: [0.055, 0.045, 0.03, 0.028] },
    },
    {
      key: "tdtt",
      label: "Thay Đổi Thông Tin",
      slaLabel: "% SLA Thay Đổi Thông Tin",
      backlogLabel: "% Backlog Thay Đổi Thông Tin",
      shifts: { sla: [0.03, 0.025, 0.018, 0.015], backlog: [-0.02, -0.018, -0.015, -0.012] },
    },
    {
      key: "tv",
      label: "Tư Vấn",
      slaLabel: "% SLA Tư Vấn",
      backlogLabel: "% Backlog Tư Vấn",
      shifts: { sla: [0.015, 0.01, 0.008, 0.005], backlog: [-0.01, -0.008, -0.006, -0.005] },
    },
  ];

  const selectedDetailLayer =
    detailLayerOptions.find((option) => option.key === detailLayer) || detailLayerOptions[0];

  const detailTrend = useMemo(() => {
    if (monthlySeries?.length) {
      return monthlySeries.map((point) => {
        if (selectedDetailLayer.key === "glt") {
          return {
            month: point.month,
            sla: point.slaGlt ?? point.sla,
            sla1st: point.sla1st,
            backlog: point.backlogGlt ?? point.backlog,
          };
        }
        if (selectedDetailLayer.key === "kn") {
          return {
            month: point.month,
            sla: point.slaKn ?? point.sla,
            sla1st: point.sla1st,
            backlog: point.backlogKn ?? point.backlog,
          };
        }
        if (selectedDetailLayer.key === "tdtt") {
          return {
            month: point.month,
            sla: point.slaTdtt ?? point.sla,
            sla1st: point.sla1st,
            backlog: point.backlogTdtt ?? point.backlog,
          };
        }
        if (selectedDetailLayer.key === "tv") {
          return {
            month: point.month,
            sla: point.slaTv ?? point.sla,
            sla1st: point.sla1st,
            backlog: point.backlogTv ?? point.backlog,
          };
        }
        return {
          month: point.month,
          sla: point.sla,
          sla1st: point.sla1st,
          backlog: point.backlog,
        };
      });
    }

    return staffTrend.map((point, index) => ({
      month: point.month,
      sla: clamp(point.sla + (selectedDetailLayer.shifts.sla[index] || 0), 0, 1),
      sla1st: point.sla1st,
      backlog: Math.max(0, point.backlog + (selectedDetailLayer.shifts.backlog[index] || 0)),
    }));
  }, [monthlySeries, selectedDetailLayer, staffTrend]);

  const driverValueMap = {
    "% SLA xử lý": Number(staffRecord.slaXuLy || 0) * 100,
    "% SLA 1st": Number(staffRecord.slaFirst || 0) * 100,
    "% Backlog trong ngày": Number(staffRecord.backlogInDay || 0) * 100,
  };

  const actionHints = [
    {
      title: "%SLA xử lý là ưu tiên số 1",
      detail:
        driverValueMap["% SLA xử lý"] < 90
          ? `%SLA xử lý đang ở ${driverValueMap["% SLA xử lý"].toFixed(2)}%, thấp hơn target 90% và chiếm 40% công thức KPI. Nên ưu tiên nhóm ticket đang lệch nhiều nhất ở layer 2 như Hối Giao Lấy Trả, Khiếu Nại, Thay Đổi Thông Tin hoặc Tư Vấn.`
          : `%SLA xử lý đang đạt ${driverValueMap["% SLA xử lý"].toFixed(2)}% và vẫn là chỉ số có tỷ trọng lớn nhất trong công thức KPI. Cần giữ ổn định các nhóm ticket chính để tránh kéo KPI xuống trong các ngày tiếp theo.`,
      tone: driverValueMap["% SLA xử lý"] < 90 ? "red" : "green",
    },
    {
      title: "%Backlog trong ngày cần kéo xuống",
      detail: `%Backlog trong ngày hiện ở ${driverValueMap["% Backlog trong ngày"].toFixed(2)}% và chiếm 30% công thức KPI. Đây là chỉ số càng thấp càng tốt. Nên tập trung giảm backlog ở ${topType?.label || "nhóm ticket nổi bật"} trước, vì nhóm này đang ảnh hưởng trực tiếp đến tốc độ cải thiện KPI trong tháng.`,
      tone: driverValueMap["% Backlog trong ngày"] > 20 ? "red" : "amber",
    },
    {
      title: "%SLA 1st là ưu tiên giữ nhịp phản hồi",
      detail:
        driverValueMap["% SLA 1st"] < 90
          ? `%SLA 1st đang ở ${driverValueMap["% SLA 1st"].toFixed(2)}%, thấp hơn target 90% và chiếm 30% công thức KPI. Cải thiện tốc độ phản hồi đầu tiên sẽ giúp kéo điểm lên sớm mà không cần chờ ticket hoàn tất.`
          : `%SLA 1st đang đạt ${driverValueMap["% SLA 1st"].toFixed(2)}%. Đây vẫn là 30% công thức KPI nên cần giữ nhịp phản hồi ổn định để không làm giảm điểm tổng trong tháng.`,
      tone: driverValueMap["% SLA 1st"] < 90 ? "red" : "green",
    },
  ];

  const availableMonths = useMemo(() => {
    if (rankingRowsByMonth) {
      return Object.keys(rankingRowsByMonth).sort((a, b) => b.localeCompare(a));
    }
    return [...new Set(backlogRows.map((row) => getMonthKey(row.createdAt)).filter(Boolean))].sort((a, b) =>
      b.localeCompare(a),
    );
  }, [backlogRows, rankingRowsByMonth]);

  const latestMonthKey = availableMonths[0] || "";
  const rankingMonthValue = rankingMonth || latestMonthKey;
  const rankingMonthOptions =
    rankingMonthOptionsProp ||
    availableMonths.map((monthKey) => ({
      value: monthKey,
      label: formatMonthLabel(monthKey, latestMonthKey),
    }));

  const rankingRowsForMonth = useMemo(() => {
    if (
      Array.isArray(rankingRowsByMonth?.[rankingMonthValue]) &&
      rankingRowsByMonth[rankingMonthValue].length > 0
    ) {
      return rankingRowsByMonth[rankingMonthValue];
    }
    return buildMonthlyRankingRows(rankingRows, rankingMonthValue, latestMonthKey);
  }, [latestMonthKey, rankingMonthValue, rankingRows, rankingRowsByMonth]);

  const hasChartFilters =
    chartFilters
    && Array.isArray(chartFilters.employeeOptions)
    && chartFilters.employeeOptions.length > 0
    && typeof chartFilters.onEmployeeChange === "function";

  const showMonthFilter = hasChartFilters
    && Array.isArray(chartFilters.monthOptions)
    && chartFilters.monthOptions.length > 0
    && typeof chartFilters.onMonthChange === "function";

  const renderChartFilters = () => {
    if (!hasChartFilters) return null;

    return (
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Nhân viên</span>
          <select
            value={chartFilters.employeeValue}
            onChange={(event) => chartFilters.onEmployeeChange(event.target.value)}
            className="h-10 min-w-[230px] rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {chartFilters.employeeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {showMonthFilter && (
          <label className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tháng</span>
            <select
              value={chartFilters.monthValue}
              onChange={(event) => chartFilters.onMonthChange(event.target.value)}
              className="h-10 min-w-[180px] rounded-xl border border-[#d8e4ff] bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {chartFilters.monthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SectionTitle title="Biểu đồ KPI" />
          {renderChartFilters()}
        </div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={kpiRankTrend} margin={{ top: 18, right: 18, left: 0, bottom: 22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis
                dataKey="month"
                padding={{ left: 32, right: 32 }}
                tick={{ fill: chartTheme.axis, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                domain={[0.6, 1.2]}
                ticks={[0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2]}
                tick={{ fill: chartTheme.axis, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${Math.round(Number(value || 0) * 100)}%`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[1, "dataMax + 5"]}
                allowDataOverflow
                tick={{ fill: chartTheme.axis, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `#${value}`}
              />
              <Tooltip
                formatter={(value, name) =>
                  name === "Xếp hạng" ? `#${value}` : formatRatioAsPercent(Number(value || 0))
                }
                contentStyle={{
                  borderRadius: 14,
                  border: `1px solid ${chartTheme.tooltipBorder}`,
                }}
              />
              <Legend formatter={legendFormatter} wrapperStyle={{ paddingTop: 12 }} />
              <Line
                type="monotone"
                dataKey="kpi"
                name="KPI"
                yAxisId="left"
                stroke={chartTheme.kpiLine}
                strokeWidth={3}
                dot={{ r: 3, strokeWidth: 0 }}
                label={({ x, y, value, index }) =>
                  renderValueLabel({
                    x,
                    y,
                    value,
                    index,
                    total: kpiRankTrend.length,
                    fill: chartTheme.kpiLabel,
                    formatter: (labelValue) => formatRatioAsPercent(Number(labelValue || 0)),
                    dy: -12,
                    halo: chartTheme.labelHalo,
                  })
                }
              />
              <Line
                type="monotone"
                dataKey="rank"
                name="Xếp hạng"
                yAxisId="right"
                stroke={chartTheme.rankLine}
                strokeWidth={2.5}
                dot={{ r: 3, strokeWidth: 0 }}
                label={({ x, y, value, index }) =>
                  renderValueLabel({
                    x,
                    y,
                    value,
                    index,
                    total: kpiRankTrend.length,
                    fill: chartTheme.rankLabel,
                    formatter: (labelValue) => `#${labelValue}`,
                    dy: -14,
                    halo: chartTheme.labelHalo,
                  })
                }
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SectionTitle title="Biểu đồ %SLA xử lý, %SLA 1st, %Backlog trong ngày" />
          <div className="flex flex-wrap items-center gap-2">
            {renderChartFilters()}
            {detailLayerOptions.map((option) => {
              const isActive = detailLayer === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setDetailLayer(option.key)}
                  className={
                    isActive
                      ? "cursor-pointer rounded-full bg-[#4f7df0] px-4 py-2 text-sm font-semibold text-white shadow-sm transition"
                      : "cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#bfd4ff] hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={detailTrend} margin={{ top: 18, right: 18, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis
                dataKey="month"
                padding={{ left: 24, right: 24 }}
                tick={{ fill: chartTheme.axis, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 1.2]}
                ticks={[0, 0.25, 0.5, 0.75, 1, 1.1, 1.2]}
                tick={{ fill: chartTheme.axis, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${Math.round(Number(value || 0) * 100)}%`}
              />
              <Tooltip
                formatter={(value) => formatRatioAsPercent(Number(value || 0))}
                contentStyle={{
                  borderRadius: 14,
                  border: `1px solid ${chartTheme.tooltipBorder}`,
                }}
              />
              <Legend formatter={legendFormatter} wrapperStyle={{ paddingTop: 12 }} />
              <Bar
                dataKey="backlog"
                name={selectedDetailLayer.backlogLabel}
                fill={chartTheme.backlogBar}
                radius={[10, 10, 0, 0]}
                maxBarSize={52}
              >
                <LabelList
                  dataKey="backlog"
                  position="insideBottom"
                  offset={10}
                  fill={chartTheme.backlogBarLabel}
                  fontSize={14}
                  fontWeight={700}
                  formatter={(value) => formatRatioAsPercent(Number(value || 0))}
                />
              </Bar>
              <Line
                type="monotone"
                dataKey="sla"
                stroke={chartTheme.slaLine}
                strokeWidth={3}
                dot={{ r: 3, strokeWidth: 0 }}
                name={selectedDetailLayer.slaLabel}
                label={({ x, y, value, index }) =>
                  renderValueLabel({
                    x,
                    y,
                    value,
                    index,
                    total: detailTrend.length,
                    fill: chartTheme.slaLabel,
                    formatter: (labelValue) => formatRatioAsPercent(Number(labelValue || 0)),
                    dy: -12,
                    halo: chartTheme.labelHalo,
                  })
                }
              />
              <Line
                type="monotone"
                dataKey="sla1st"
                stroke={chartTheme.sla1stLine}
                strokeWidth={3}
                dot={{ r: 3, strokeWidth: 0 }}
                name="% SLA 1st"
                label={({ x, y, value, index }) =>
                  renderValueLabel({
                    x,
                    y,
                    value,
                    index,
                    total: detailTrend.length,
                    fill: chartTheme.sla1stLabel,
                    formatter: (labelValue) => formatRatioAsPercent(Number(labelValue || 0)),
                    dy: -26,
                    halo: chartTheme.labelHalo,
                  })
                }
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <PriorityPanel title="Bạn ưu tiên cải thiện gì trước" items={actionHints} />

      {beforeRanking}

      <StaffPerformanceRanking
        rows={rankingRowsForMonth}
        currentAgentId={staffRecord.agentId}
        rankingMonthOptions={rankingMonthOptions}
        rankingMonthValue={rankingMonthValue}
        onRankingMonthChange={setRankingMonth}
      />

      {afterRanking}
    </div>
  );
}
