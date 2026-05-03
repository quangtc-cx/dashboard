import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CompensationDetailTable from "./CompensationDetailTable";

function formatCompensationAmount(value) {
  const numeric = Number(value || 0);
  if (numeric >= 1_000_000) return `${(numeric / 1_000_000).toFixed(1)}B`;
  if (numeric >= 1_000) return `${(numeric / 1_000).toFixed(1)}M`;
  return `${numeric.toFixed(0)}k`;
}

function SectionTitle({ title, description }) {
  return (
    <div className="space-y-1">
      <div className="text-[22px] font-bold text-[#1d4ed8] dark:text-[#8fb2ff]">{title}</div>
      {description ? <div className="text-sm text-slate-500 dark:text-slate-400">{description}</div> : null}
    </div>
  );
}

function buildFallbackTrend(staffRecord, monthlySeries) {
  if (monthlySeries?.length) {
    return monthlySeries.map((point) => ({
      month: point.month,
      approved: Number(point.approved || 0),
      rejected: Number(point.rejected || 0),
      pending: Number(point.pending || 0),
      approvedAmount: Number(point.approvedAmount || 0),
      rejectedAmount: Number(point.rejectedAmount || 0),
      pendingAmount: Number(point.pendingAmount || 0),
    }));
  }

  const months = ["01/2026", "02/2026", "03/2026", "04/2026 MTD"];
  return months.map((month, index) => {
    const approvedBase = staffRecord.group === "C2C" ? 24 : 36;
    const amountApprovedBase = staffRecord.group === "C2C" ? 11_500 : 18_500;
    const amountPendingBase = staffRecord.group === "C2C" ? 4_600 : 7_800;

    return {
      month,
      approved: Math.round(approvedBase + index * 4),
      rejected: Math.max(1, Math.round(2 + (3 - index) * 1.5)),
      pending: Math.round(approvedBase * 0.45 + (3 - index) * 2),
      approvedAmount: Math.round(amountApprovedBase + index * 1200),
      rejectedAmount: Math.round(800 + index * 120),
      pendingAmount: Math.round(amountPendingBase + (3 - index) * 450),
    };
  });
}

export default function StaffCompensationDashboard({
  staffRecord,
  theme,
  monthlySeries = null,
  detailRows = [],
  detailScopeLabel = "chi tiết đền bù",
  showGroupFilter = true,
}) {
  const chartTheme =
    theme === "dark"
      ? {
          grid: "#475569",
          axis: "#94a3b8",
          tooltipBorder: "#334155",
          approved: "#34d399",
          approvedLabel: "#d1fae5",
          rejected: "#ef4444",
          pending: "#f59e0b",
          pendingLabel: "#fde68a",
          amountApproved: "#38bdf8",
          amountApprovedLabel: "#e0f2fe",
        }
      : {
          grid: "#dbe4f0",
          axis: "#64748b",
          tooltipBorder: "#d8e4ff",
          approved: "#34d399",
          approvedLabel: "#064e3b",
          rejected: "#ef4444",
          pending: "#fbbf24",
          pendingLabel: "#a16207",
          amountApproved: "#38bdf8",
          amountApprovedLabel: "#082f49",
        };

  const trend = useMemo(() => buildFallbackTrend(staffRecord, monthlySeries), [monthlySeries, staffRecord]);

  const legendFormatter = (value) => (
    <span style={{ color: chartTheme.axis, fontWeight: 600, fontSize: 14 }}>{value}</span>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
          <SectionTitle
            title="Biểu đồ eForm đền bù"
            description="Số lượng eForm theo trạng thái duyệt trong từng tháng."
          />
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 12, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis
                  dataKey="month"
                  padding={{ left: 20, right: 20 }}
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: chartTheme.axis, fontSize: 14 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: `1px solid ${chartTheme.tooltipBorder}`,
                  }}
                />
                <Legend formatter={legendFormatter} wrapperStyle={{ paddingTop: 12 }} />
                <Bar dataKey="approved" stackId="eform" name="Đã duyệt" fill={chartTheme.approved} radius={[8, 8, 0, 0]}>
                  <LabelList dataKey="approved" position="insideTop" offset={8} fill={chartTheme.approvedLabel} fontSize={14} fontWeight={700} />
                </Bar>
                <Bar dataKey="rejected" stackId="eform" name="Từ chối" fill={chartTheme.rejected} />
                <Bar dataKey="pending" stackId="eform" name="Đợi duyệt" fill={chartTheme.pending}>
                  <LabelList dataKey="pending" position="top" offset={6} fill={chartTheme.pendingLabel} fontSize={14} fontWeight={700} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_14px_38px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_14px_38px_rgba(0,0,0,0.28)]">
          <SectionTitle
            title="Biểu đồ tiền đền bù"
            description="Giá trị tiền đền bù theo trạng thái duyệt trong từng tháng."
          />
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} layout="vertical" margin={{ top: 12, right: 88, left: 12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis
                  type="number"
                  domain={[0, (dataMax) => Math.ceil(Number(dataMax || 0) * 1.22)]}
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="month"
                  tick={{ fill: chartTheme.axis, fontSize: 14 }}
                  axisLine={false}
                  tickLine={false}
                  width={86}
                />
                <Tooltip
                  formatter={(value) => formatCompensationAmount(Number(value || 0))}
                  contentStyle={{
                    borderRadius: 14,
                    border: `1px solid ${chartTheme.tooltipBorder}`,
                  }}
                />
                <Legend formatter={legendFormatter} wrapperStyle={{ paddingTop: 12 }} />
                <Bar dataKey="approvedAmount" stackId="compensation" name="Đã duyệt" fill={chartTheme.amountApproved} radius={[0, 8, 8, 0]}>
                  <LabelList dataKey="approvedAmount" position="insideLeft" offset={8} fill={chartTheme.amountApprovedLabel} fontSize={14} fontWeight={700} formatter={(value) => formatCompensationAmount(Number(value || 0))} />
                </Bar>
                <Bar dataKey="rejectedAmount" stackId="compensation" name="Từ chối" fill={chartTheme.rejected} />
                <Bar dataKey="pendingAmount" stackId="compensation" name="Đợi duyệt" fill={chartTheme.pending}>
                  <LabelList dataKey="pendingAmount" position="right" offset={10} fill={chartTheme.pendingLabel} fontSize={14} fontWeight={700} formatter={(value) => formatCompensationAmount(Number(value || 0))} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <CompensationDetailTable rows={detailRows} scopeLabel={detailScopeLabel} showGroupFilter={showGroupFilter} />
    </div>
  );
}
