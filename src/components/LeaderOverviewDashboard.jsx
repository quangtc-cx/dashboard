import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import LeaderRankingTable from "./LeaderRankingTable";
import EmployeeRankingTable from "./EmployeeRankingTable";
import {
  leaderEmployeeRankingRows,
  leaderPriorityItems,
  leaderRankingRows,
  mapLeaderEmployeeRows,
} from "../data/leaderMockData";
import { formatPercentDisplay } from "../utils/formatters";

function averageBy(rows, key) {
  if (!rows.length) return 0;
  return rows.reduce((sum, row) => sum + Number(row[key] || 0), 0) / rows.length;
}

function ScopeMetricCard({ title, value, tone = "blue", detail }) {
  const toneClass = {
    blue: "border-[#d8e4ff] bg-[#f7fbff]",
    green: "border-emerald-200 bg-emerald-50/70",
    amber: "border-amber-200 bg-amber-50/70",
    rose: "border-rose-200 bg-rose-50/70",
  }[tone];

  return (
    <div className={`rounded-[22px] border p-5 shadow-[0_12px_35px_rgba(39,83,163,0.10)] ${toneClass}`}>
      <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{title}</div>
      <div className="mt-3 text-4xl font-bold text-slate-900">{value}</div>
      <div className="mt-2 text-sm text-slate-500">{detail}</div>
    </div>
  );
}

export default function LeaderOverviewDashboard({ scopeRows, monthOptions, monthValue, onMonthChange }) {
  const filteredLeaderRankingRows = useMemo(() => {
    const scopeSet = new Set(scopeRows.map((row) => row.scope));
    return leaderRankingRows.filter((row) => scopeSet.has(row.scope));
  }, [scopeRows]);

  const employeeRows = useMemo(() => {
    const scopeNames = scopeRows.map((row) => row.scope);
    return leaderEmployeeRankingRows.filter((row) => scopeNames.some((scope) => row.team === scope));
  }, [scopeRows]);

  const employeeRankingRows = useMemo(() => mapLeaderEmployeeRows(employeeRows), [employeeRows]);

  const averageKpi = averageBy(scopeRows, "kpi");
  const averageSla = averageBy(scopeRows, "sla");
  const averageSla1st = averageBy(scopeRows, "sla1st");
  const averageBacklog = averageBy(scopeRows, "backlog");
  const totalMembers = scopeRows.reduce((sum, row) => sum + row.members, 0);
  const totalUnderTarget = scopeRows.reduce((sum, row) => sum + row.underTarget, 0);
  const scopeBelowTarget = scopeRows.filter((row) => row.kpi < 90).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ScopeMetricCard
          title="KPI trung bình"
          value={formatPercentDisplay(averageKpi)}
          tone={averageKpi < 90 ? "rose" : "blue"}
          detail={`${scopeBelowTarget}/${scopeRows.length} performance đang dưới 90%`}
        />
        <ScopeMetricCard
          title="% SLA xử lý trung bình"
          value={formatPercentDisplay(averageSla)}
          tone={averageSla < 90 ? "rose" : "green"}
          detail={`Tổng nhân sự đang theo dõi: ${totalMembers}`}
        />
        <ScopeMetricCard
          title="% SLA 1st trung bình"
          value={formatPercentDisplay(averageSla1st)}
          tone={averageSla1st < 90 ? "amber" : "green"}
          detail={`Nhân sự dưới target KPI: ${totalUnderTarget}`}
        />
        <ScopeMetricCard
          title="% Backlog trung bình"
          value={formatPercentDisplay(averageBacklog)}
          tone={averageBacklog > 20 ? "rose" : "amber"}
          detail="Backlog càng thấp càng tốt"
        />
        <ScopeMetricCard
          title="Performance đang theo dõi"
          value={String(scopeRows.length)}
          tone="blue"
          detail="Tập hợp theo vùng/nhóm để leader theo dõi"
        />
        <ScopeMetricCard
          title="Nhân sự dưới target"
          value={String(totalUnderTarget)}
          tone={totalUnderTarget > 8 ? "rose" : "amber"}
          detail="Số nhân sự KPI dưới 90% trong phạm vi đang chọn"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1.15fr_1fr]">
        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_12px_35px_rgba(39,83,163,0.10)]">
          <div className="mb-4">
            <div className="text-[22px] font-bold text-[#1d4ed8]">KPI theo performance</div>
            <div className="mt-1 text-sm text-slate-500">
              Dùng để thấy performance nào đang dưới target 90% trước khi drill xuống leader và nhân sự.
            </div>
          </div>
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scopeRows} barCategoryGap={18}>
                <CartesianGrid strokeDasharray="4 4" stroke="#d7e3ff" />
                <XAxis dataKey="scope" tick={{ fill: "#64748b", fontSize: 12 }} interval={0} angle={-12} textAnchor="end" height={70} />
                <YAxis domain={[70, 110]} tickFormatter={(value) => `${value}%`} tick={{ fill: "#64748b", fontSize: 12 }} />
                <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                <Legend />
                <ReferenceLine y={90} stroke="#ef4444" strokeDasharray="6 4" label={{ value: "Target 90%", fill: "#ef4444", fontSize: 12, position: "insideTopRight" }} />
                <Bar dataKey="kpi" name="KPI" radius={[10, 10, 0, 0]} fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[24px] border border-[#d8e4ff] bg-white p-5 shadow-[0_12px_35px_rgba(39,83,163,0.10)]">
          <div className="mb-4">
            <div className="text-[22px] font-bold text-[#1d4ed8]">SLA và backlog theo performance</div>
            <div className="mt-1 text-sm text-slate-500">
              So sánh đồng thời %SLA xử lý, %SLA 1st và %Backlog để biết performance nào đang kéo kết quả chung xuống.
            </div>
          </div>
          <div className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={scopeRows}>
                <CartesianGrid strokeDasharray="4 4" stroke="#d7e3ff" />
                <XAxis dataKey="scope" tick={{ fill: "#64748b", fontSize: 12 }} interval={0} angle={-12} textAnchor="end" height={70} />
                <YAxis yAxisId="left" domain={[0, 110]} tickFormatter={(value) => `${value}%`} tick={{ fill: "#64748b", fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 35]} tickFormatter={(value) => `${value}%`} tick={{ fill: "#64748b", fontSize: 12 }} />
                <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="sla" name="% SLA xử lý" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }} />
                <Line yAxisId="left" type="monotone" dataKey="sla1st" name="% SLA 1st" stroke="#0f766e" strokeWidth={3} dot={{ r: 4 }} />
                <Bar yAxisId="right" dataKey="backlog" name="% Backlog" fill="#ef4444" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-[22px] font-bold text-[#1d4ed8]">Điểm cần ưu tiên</div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {leaderPriorityItems.map((item) => (
            <div
              key={item.title}
              className={`rounded-[22px] border bg-white px-5 py-4 shadow-[0_12px_35px_rgba(39,83,163,0.10)] ${
                item.tone === "red" ? "border-rose-200" : "border-amber-200"
              }`}
            >
              <div className="text-base font-semibold text-slate-900">{item.title}</div>
              <div className="mt-2 text-sm leading-6 text-slate-500">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <LeaderRankingTable
        rows={filteredLeaderRankingRows}
        monthOptions={monthOptions}
        monthValue={monthValue}
        onMonthChange={onMonthChange}
      />

      <EmployeeRankingTable rows={employeeRankingRows} />
    </div>
  );
}
