import { useMemo, useState } from "react";
import AppHeaderClean from "../components/AppHeaderClean";
import BacklogAgingChartClean from "../components/BacklogAgingChartClean";
import LeaderManagedEmployeeTable from "../components/LeaderManagedEmployeeTable";
import LeaderRankingTable from "../components/LeaderRankingTable";
import StaffCompensationDashboard from "../components/StaffCompensationDashboard";
import StaffOverviewDashboard from "../components/StaffOverviewDashboard";
import StaffRevenueDashboard from "../components/StaffRevenueDashboard";
import { allBacklogRows } from "../data/backlogDataClean";
import {
  getCompensationMonthlySeriesFromRows,
  getAllCompensationDetailRows,
  getLeaderRankingRows,
  getManagerCompensationDetailRows,
  getStaffClientRows,
  getStaffMonthlySeries,
  getStaffRankingRows,
  getStaffRecordByAgentId,
  leaderMonthOptions,
  staffMonthOptions,
} from "../data/dashboardData";

function monthToChartLabel(monthKey, latestMonthKey) {
  const [year, month] = String(monthKey || "").split("-");
  if (!year || !month) return "";
  return monthKey === latestMonthKey ? `${month}/${year} MTD` : `${month}/${year}`;
}

function toTeamFromScope(scope) {
  const text = String(scope || "");
  if (/^C2C/i.test(text)) return "C2C";
  if (/^B2C/i.test(text)) return "B2C";
  if (/Big Clients/i.test(text)) return "Big Clients";
  return "";
}

function isInAccountScope(role, account, rowTeam) {
  if (role === "manager") return rowTeam === account?.team;
  if (role === "all") {
    if (account?.team === "All") return true;
    return rowTeam === account?.team;
  }
  return false;
}

function averageBy(rows, key) {
  if (!rows.length) return 0;
  return rows.reduce((sum, row) => sum + Number(row[key] || 0), 0) / rows.length;
}

function buildScopeSummaryRecord(rows, monthKey, latestMonthKey, account, role) {
  const revenue = rows.reduce((sum, row) => sum + Number(row.revenue || 0), 0);
  const previousSalary = rows.reduce((sum, row) => sum + Number(row.previousSalary || 0), 0);
  const temporarySalary = rows.reduce((sum, row) => sum + Number(row.temporarySalary || 0), 0);

  return {
    agentId: `${role}-${account?.agentId || "scope"}-all`,
    agentName: account?.agentName || (role === "all" ? "All" : "Manager"),
    title: account?.title || (role === "all" ? "All" : "Manager"),
    roleLabel: role === "all" ? "All" : "Manager",
    email: account?.email || "",
    team: account?.team || "All",
    group: account?.group || "All",
    monthKey,
    month: monthToChartLabel(monthKey, latestMonthKey),
    rank: 1,
    kpi: averageBy(rows, "kpi"),
    slaXuLy: averageBy(rows, "slaXuLy"),
    slaFirst: averageBy(rows, "slaFirst"),
    backlogInDay: averageBy(rows, "backlogInDay"),
    backlogGlt: averageBy(rows, "backlogGlt"),
    backlogKn: averageBy(rows, "backlogKn"),
    backlogTdtt: averageBy(rows, "backlogTdtt"),
    backlogTv: averageBy(rows, "backlogTv"),
    slaGlt: averageBy(rows, "slaXuLy"),
    slaKn: Math.min(1, averageBy(rows, "slaXuLy") + 0.02),
    slaTdtt: Math.min(1, averageBy(rows, "slaXuLy") + 0.05),
    slaTv: Math.min(1, averageBy(rows, "slaXuLy") + 0.03),
    totalTickets: rows.reduce((sum, row) => sum + Number(row.totalTickets || 0), 0),
    clientIdCount: rows.reduce((sum, row) => sum + Number(row.clientIdCount || 0), 0),
    revenue,
    revenueRunrate: Math.round(revenue * 1.08),
    temporarySalary,
    previousSalary,
    approvedEformCount: rows.reduce((sum, row) => sum + Number(row.approvedEformCount || 0), 0),
    rejectedEformCount: rows.reduce((sum, row) => sum + Number(row.rejectedEformCount || 0), 0),
    pendingEformCount: rows.reduce((sum, row) => sum + Number(row.pendingEformCount || 0), 0),
    approvedCompensation: rows.reduce((sum, row) => sum + Number(row.approvedCompensation || 0), 0),
    rejectedCompensation: rows.reduce((sum, row) => sum + Number(row.rejectedCompensation || 0), 0),
    pendingCompensation: rows.reduce((sum, row) => sum + Number(row.pendingCompensation || 0), 0),
  };
}

function groupAndSortClientRows(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const key = String(row.clientId || "").trim();
    if (!key) continue;
    if (!grouped.has(key)) {
      grouped.set(key, {
        ...row,
        mtdRevenue: 0,
        revenueRunrate: 0,
        mtd1Revenue: 0,
        mtd2Revenue: 0,
      });
    }
    const current = grouped.get(key);
    current.mtdRevenue += Number(row.mtdRevenue || 0);
    current.revenueRunrate += Number(row.revenueRunrate || 0);
    current.mtd1Revenue += Number(row.mtd1Revenue || 0);
    current.mtd2Revenue += Number(row.mtd2Revenue || 0);
  }

  return [...grouped.values()]
    .sort((a, b) => Number(b.mtdRevenue || 0) - Number(a.mtdRevenue || 0))
    .slice(0, 120);
}

export default function ExecutiveViewClean({
  role = "manager",
  account = null,
  onLogout = null,
  theme = "light",
  onToggleTheme = null,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [monthValue, setMonthValue] = useState(staffMonthOptions[0]?.value || "2026-04");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("all");

  const monthOptions = useMemo(
    () => (staffMonthOptions?.length ? staffMonthOptions : leaderMonthOptions),
    [],
  );
  const monthKeysAsc = useMemo(
    () => monthOptions.map((option) => option.value).slice().sort((a, b) => a.localeCompare(b)),
    [monthOptions],
  );
  const latestMonthKey = monthKeysAsc[monthKeysAsc.length - 1] || monthValue;

  const scopedRowsCurrentMonth = useMemo(
    () =>
      getStaffRankingRows(monthValue).filter((row) =>
        isInAccountScope(role, account, row.team),
      ),
    [account, monthValue, role],
  );

  const scopedRowsByMonth = useMemo(
    () =>
      Object.fromEntries(
        monthKeysAsc.map((monthKey) => [
          monthKey,
          getStaffRankingRows(monthKey).filter((row) => isInAccountScope(role, account, row.team)),
        ]),
      ),
    [account, monthKeysAsc, role],
  );

  const rankingRowsByMonth = useMemo(() => {
    return Object.fromEntries(
      monthKeysAsc.map((monthKey) => {
        const ranked = [...(scopedRowsByMonth[monthKey] || [])]
          .sort((a, b) => Number(b.kpi || 0) - Number(a.kpi || 0))
          .map((row, index) => ({ ...row, rank: index + 1 }));
        return [monthKey, ranked];
      }),
    );
  }, [monthKeysAsc, scopedRowsByMonth]);

  const scopeSummaryRecord = useMemo(
    () => buildScopeSummaryRecord(scopedRowsCurrentMonth, monthValue, latestMonthKey, account, role),
    [account, latestMonthKey, monthValue, role, scopedRowsCurrentMonth],
  );

  const scopeMonthlySeries = useMemo(() => {
    return monthKeysAsc.map((monthKey) => {
      const rows = scopedRowsByMonth[monthKey] || [];
      const summary = buildScopeSummaryRecord(rows, monthKey, latestMonthKey, account, role);
      return {
        monthKey,
        month: summary.month,
        rank: 1,
        kpi: summary.kpi,
        sla: summary.slaXuLy,
        sla1st: summary.slaFirst,
        backlog: summary.backlogInDay,
        backlogGlt: summary.backlogGlt,
        backlogKn: summary.backlogKn,
        backlogTdtt: summary.backlogTdtt,
        backlogTv: summary.backlogTv,
        slaGlt: summary.slaGlt,
        slaKn: summary.slaKn,
        slaTdtt: summary.slaTdtt,
        slaTv: summary.slaTv,
        salary: summary.temporarySalary,
        revenue: summary.revenue,
        clientIds: summary.clientIdCount,
        approved: summary.approvedEformCount,
        rejected: summary.rejectedEformCount,
        pending: summary.pendingEformCount,
        approvedAmount: summary.approvedCompensation,
        rejectedAmount: summary.rejectedCompensation,
        pendingAmount: summary.pendingCompensation,
      };
    });
  }, [account, latestMonthKey, monthKeysAsc, role, scopedRowsByMonth]);

  const employeeOptions = useMemo(
    () => [
      { value: "all", label: `Toàn bộ ${account?.team || account?.group || "phạm vi quản lý"}` },
      ...scopedRowsCurrentMonth.map((row) => ({ value: row.id, label: `${row.id} - ${row.name}` })),
    ],
    [account?.group, account?.team, scopedRowsCurrentMonth],
  );

  const selectedEmployeeValue = useMemo(() => {
    if (selectedEmployeeId === "all") return "all";
    return employeeOptions.some((option) => option.value === selectedEmployeeId)
      ? selectedEmployeeId
      : "all";
  }, [employeeOptions, selectedEmployeeId]);

  const selectedOverviewRecord = useMemo(() => {
    if (selectedEmployeeValue === "all") return scopeSummaryRecord;
    return getStaffRecordByAgentId(selectedEmployeeValue, monthValue) || scopeSummaryRecord;
  }, [monthValue, scopeSummaryRecord, selectedEmployeeValue]);

  const selectedMonthlySeries = useMemo(() => {
    if (selectedEmployeeValue === "all") return scopeMonthlySeries;
    return getStaffMonthlySeries(selectedEmployeeValue);
  }, [scopeMonthlySeries, selectedEmployeeValue]);

  const scopedAgentIdsCurrentMonth = useMemo(
    () => new Set(scopedRowsCurrentMonth.map((row) => String(row.id))),
    [scopedRowsCurrentMonth],
  );

  const scopedBacklogRows = useMemo(
    () => allBacklogRows.filter((row) => scopedAgentIdsCurrentMonth.has(String(row.agentId))),
    [scopedAgentIdsCurrentMonth],
  );

  const selectedBacklogRows = useMemo(() => {
    if (selectedEmployeeValue === "all") return scopedBacklogRows;
    return scopedBacklogRows.filter((row) => String(row.agentId) === String(selectedEmployeeValue));
  }, [scopedBacklogRows, selectedEmployeeValue]);

  const compensationRows = useMemo(() => {
    if (!account?.agentId) return [];
    if (role === "all") return getAllCompensationDetailRows(account.agentId, monthValue);
    return getManagerCompensationDetailRows(account.agentId, monthValue);
  }, [account, monthValue, role]);

  const compensationSeries = useMemo(
    () => getCompensationMonthlySeriesFromRows(compensationRows),
    [compensationRows],
  );

  const scopeClientRows = useMemo(() => {
    const allClients = [...scopedAgentIdsCurrentMonth].flatMap((agentId) => getStaffClientRows(agentId));
    return groupAndSortClientRows(allClients);
  }, [scopedAgentIdsCurrentMonth]);

  const revenueTrend = useMemo(
    () =>
      scopeMonthlySeries.map((point) => ({
        month: point.month,
        revenue: point.revenue,
        clientIds: point.clientIds,
        salary: point.salary,
      })),
    [scopeMonthlySeries],
  );

  const leaderRowsByMonth = useMemo(
    () =>
      Object.fromEntries(
        monthKeysAsc.map((monthKey) => {
          const filtered = getLeaderRankingRows(monthKey).filter((row) =>
            isInAccountScope(role, account, toTeamFromScope(row.scope)),
          );
          return [monthKey, filtered];
        }),
      ),
    [account, monthKeysAsc, role],
  );

  const managedEmployeeRows = useMemo(() => {
    return scopedRowsCurrentMonth.map((row) => {
      const priorities = [];
      if (Number(row.slaXuLy || 0) < 0.9) priorities.push(`%SLA xử lý cần cải thiện (${Math.round(Number(row.slaXuLy || 0) * 100)}%)`);
      if (Number(row.backlogInDay || 0) > 0.2) priorities.push(`%Backlog trong ngày cần giảm (${Math.round(Number(row.backlogInDay || 0) * 100)}%)`);
      if (Number(row.slaFirst || 0) < 0.9) priorities.push(`%SLA 1st cần tăng (${Math.round(Number(row.slaFirst || 0) * 100)}%)`);
      while (priorities.length < 3) priorities.push("Giữ ổn định các chỉ số hiện tại");

      return {
        id: row.id,
        name: row.name,
        team: row.team,
        priority1: priorities[0],
        priority2: priorities[1],
        priority3: priorities[2],
      };
    });
  }, [scopedRowsCurrentMonth]);

  const isC2CScope = account?.team === "C2C" || account?.group === "C2C";
  const tabs = [
    { key: "overview", label: "Tổng quan" },
    ...(!isC2CScope ? [{ key: "revenue", label: "Doanh Thu" }] : []),
    { key: "compensation", label: "Đền bù" },
  ];

  if (!account) return null;

  return (
    <div className="min-h-screen bg-[#f6f8fc] p-4 transition-colors md:p-6 dark:bg-[#09111f]">
      <div className="mx-auto max-w-[1680px]">
        <section className="rounded-[30px] bg-gradient-to-br from-[#e9f1ff] via-[#f7fbff] to-[#fff4e9] p-4 shadow-[0_20px_50px_rgba(39,83,163,0.12)] transition-colors md:p-6 dark:from-[#0f1c32] dark:via-[#0d1628] dark:to-[#1f1421] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <div className="space-y-5">
            <AppHeaderClean
              role={role}
              account={account}
              onLogout={onLogout}
              theme={theme}
              onToggleTheme={onToggleTheme}
            />

            <div className="mt-2 flex w-full justify-center">
              <div className="flex flex-wrap items-center justify-center gap-4 rounded-[26px] border border-[#d8e4ff] bg-white p-3 shadow-[0_12px_35px_rgba(39,83,163,0.10)] transition-colors dark:border-slate-800 dark:bg-slate-950/92 dark:shadow-[0_12px_35px_rgba(0,0,0,0.28)]">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={
                        isActive
                          ? "cursor-pointer rounded-[20px] bg-[#4f7df0] px-8 py-4 text-lg font-bold text-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
                          : "cursor-pointer rounded-[20px] border border-slate-200 bg-[#fffaf5] px-8 py-4 text-lg font-bold text-slate-700 transition hover:-translate-y-1 hover:border-[#ffcfbd] hover:bg-[#fff4ef] hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800"
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === "overview" && (
              <StaffOverviewDashboard
                staffRecord={selectedOverviewRecord}
                rankingRows={scopedRowsCurrentMonth}
                backlogRows={selectedBacklogRows}
                theme={theme}
                monthlySeries={selectedMonthlySeries}
                rankingRowsByMonth={rankingRowsByMonth}
                rankingMonthOptionsProp={monthOptions}
                chartFilters={{
                  employeeOptions,
                  employeeValue: selectedEmployeeValue,
                  onEmployeeChange: setSelectedEmployeeId,
                  monthOptions,
                  monthValue,
                  onMonthChange: setMonthValue,
                }}
                beforeRanking={
                  <>
                    <BacklogAgingChartClean
                      tickets={selectedBacklogRows}
                      title="Biểu đồ Backlog tồn đọng (Aging)"
                      subtitle="Theo dõi backlog tồn đọng của phạm vi đang quản lý để xem nhóm ticket nào đang tích tụ lâu ngày."
                    />
                    <LeaderRankingTable
                      rows={leaderRowsByMonth[monthValue] || []}
                      monthOptions={monthOptions}
                      monthValue={monthValue}
                      onMonthChange={setMonthValue}
                    />
                  </>
                }
                afterRanking={<LeaderManagedEmployeeTable rows={managedEmployeeRows} />}
              />
            )}

            {activeTab === "revenue" && !isC2CScope && (
              <StaffRevenueDashboard
                staffRecord={scopeSummaryRecord}
                theme={theme}
                revenueTrend={revenueTrend}
                clientRows={scopeClientRows}
              />
            )}

            {activeTab === "compensation" && (
              <StaffCompensationDashboard
                staffRecord={{ group: account?.team || "B2C" }}
                theme={theme}
                monthlySeries={compensationSeries}
                detailRows={compensationRows}
                detailScopeLabel="Phạm vi đang quản lý"
                showGroupFilter={true}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
