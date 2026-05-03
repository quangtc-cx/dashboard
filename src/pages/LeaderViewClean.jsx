import { useMemo, useState } from "react";
import AppHeaderClean from "../components/AppHeaderClean";
import StaffOverviewDashboard from "../components/StaffOverviewDashboard";
import StaffRevenueDashboard from "../components/StaffRevenueDashboard";
import BacklogAgingChartClean from "../components/BacklogAgingChartClean";
import StaffCompensationDashboard from "../components/StaffCompensationDashboard";
import LeaderRankingTable from "../components/LeaderRankingTable";
import LeaderManagedEmployeeTable from "../components/LeaderManagedEmployeeTable";
import {
  getLeaderAgentIds,
  getLeaderCompensationDetailRows,
  getLeaderClientRows,
  getLeaderManagedEmployeeRows,
  getLeaderMonthlySeries,
  getLeaderRankingRows,
  getLeaderRecordByAgentId,
  getLeaderRevenueTrend,
  getStaffMonthlySeries,
  getStaffRankingRows,
  getStaffRecordByAgentId,
  leaderMonthOptions,
} from "../data/dashboardData";
import { allBacklogRows } from "../data/backlogDataClean";

export default function LeaderViewClean({ theme, leaderSession, onLogout, onToggleTheme }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [leaderMonth, setLeaderMonth] = useState(leaderMonthOptions[0]?.value || "2026-04");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("all");

  const leaderRecord = useMemo(
    () => getLeaderRecordByAgentId(leaderSession.agentId, leaderMonth),
    [leaderMonth, leaderSession.agentId],
  );
  const leaderMonthlySeries = useMemo(
    () => getLeaderMonthlySeries(leaderSession.agentId),
    [leaderSession.agentId],
  );
  const leaderRankingRowsByMonth = useMemo(
    () =>
      Object.fromEntries(
        leaderMonthOptions.map((option) => [option.value, getLeaderRankingRows(option.value)]),
      ),
    [],
  );
  const currentEmployeeRankingRows = useMemo(
    () => getStaffRankingRows(leaderMonth),
    [leaderMonth],
  );
  const managedEmployeeRows = useMemo(
    () => getLeaderManagedEmployeeRows(leaderSession.agentId, leaderMonth),
    [leaderMonth, leaderSession.agentId],
  );
  const leaderRevenueTrend = useMemo(
    () => getLeaderRevenueTrend(leaderSession.agentId),
    [leaderSession.agentId],
  );
  const leaderClientRows = useMemo(
    () => getLeaderClientRows(leaderSession.agentId),
    [leaderSession.agentId],
  );
  const compensationDetailRows = useMemo(
    () => getLeaderCompensationDetailRows(leaderSession.agentId, leaderMonth),
    [leaderMonth, leaderSession.agentId],
  );
  const leaderAgentIds = useMemo(
    () => getLeaderAgentIds(leaderSession.agentId, leaderMonth),
    [leaderMonth, leaderSession.agentId],
  );

  const backlogTicketRows = useMemo(
    () => allBacklogRows.filter((row) => leaderAgentIds.includes(String(row.agentId))),
    [leaderAgentIds],
  );

  const employeeFilterOptions = useMemo(
    () => [
      { value: "all", label: `Toàn bộ ${leaderRecord?.group || leaderRecord?.team || "nhóm"}` },
      ...managedEmployeeRows.map((row) => ({ value: row.id, label: `${row.id} - ${row.name}` })),
    ],
    [leaderRecord?.group, leaderRecord?.team, managedEmployeeRows],
  );

  const selectedEmployeeValue = useMemo(() => {
    if (selectedEmployeeId === "all") return "all";
    return employeeFilterOptions.some((option) => option.value === selectedEmployeeId)
      ? selectedEmployeeId
      : "all";
  }, [employeeFilterOptions, selectedEmployeeId]);

  const selectedOverviewRecord = useMemo(() => {
    if (selectedEmployeeValue === "all") return leaderRecord;
    return getStaffRecordByAgentId(selectedEmployeeValue, leaderMonth) || leaderRecord;
  }, [leaderMonth, leaderRecord, selectedEmployeeValue]);

  const selectedMonthlySeries = useMemo(() => {
    if (selectedEmployeeValue === "all") return leaderMonthlySeries;
    return getStaffMonthlySeries(selectedEmployeeValue);
  }, [leaderMonthlySeries, selectedEmployeeValue]);

  const selectedBacklogRows = useMemo(() => {
    if (selectedEmployeeValue === "all") return backlogTicketRows;
    return backlogTicketRows.filter((row) => String(row.agentId) === String(selectedEmployeeValue));
  }, [backlogTicketRows, selectedEmployeeValue]);

  if (!leaderRecord) return null;

  const tabs = [
    { key: "overview", label: "Tổng quan" },
    ...(leaderRecord.showRevenue ? [{ key: "revenue", label: "Doanh Thu" }] : []),
    { key: "compensation", label: "Đền bù" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fc] p-4 transition-colors md:p-6 dark:bg-[#09111f]">
      <div className="mx-auto max-w-[1600px]">
        <section className="rounded-[30px] bg-gradient-to-br from-[#e9f1ff] via-[#f7fbff] to-[#fff4e9] p-4 shadow-[0_20px_50px_rgba(39,83,163,0.12)] transition-colors md:p-6 dark:from-[#0f1c32] dark:via-[#0d1628] dark:to-[#1f1421] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <div className="space-y-5">
            <AppHeaderClean
              role="leader"
              account={leaderRecord}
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
                rankingRows={currentEmployeeRankingRows}
                backlogRows={selectedBacklogRows}
                theme={theme}
                monthlySeries={selectedMonthlySeries}
                rankingRowsByMonth={null}
                rankingMonthOptionsProp={leaderMonthOptions}
                chartFilters={{
                  employeeOptions: employeeFilterOptions,
                  employeeValue: selectedEmployeeValue,
                  onEmployeeChange: setSelectedEmployeeId,
                  monthOptions: leaderMonthOptions,
                  monthValue: leaderMonth,
                  onMonthChange: setLeaderMonth,
                }}
                beforeRanking={
                  <>
                    <BacklogAgingChartClean
                      tickets={selectedBacklogRows}
                      title="Biểu đồ Backlog tồn đọng (Aging)"
                      subtitle="Theo dõi backlog tồn đọng của toàn nhóm để xem nhóm ticket nào đang tích tụ lâu ngày."
                    />
                    <LeaderRankingTable
                      rows={leaderRankingRowsByMonth[leaderMonth] || []}
                      monthOptions={leaderMonthOptions}
                      monthValue={leaderMonth}
                      onMonthChange={setLeaderMonth}
                    />
                  </>
                }
                afterRanking={<LeaderManagedEmployeeTable rows={managedEmployeeRows} />}
              />
            )}

            {activeTab === "revenue" && leaderRecord.showRevenue && (
              <StaffRevenueDashboard
                staffRecord={leaderRecord}
                theme={theme}
                revenueTrend={leaderRevenueTrend}
                clientRows={leaderClientRows}
              />
            )}

            {activeTab === "compensation" && (
              <StaffCompensationDashboard
                staffRecord={leaderRecord}
                theme={theme}
                monthlySeries={leaderMonthlySeries}
                detailRows={compensationDetailRows}
                detailScopeLabel="Nhân viên Leader quản lý"
                showGroupFilter={false}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
