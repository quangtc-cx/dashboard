import { useMemo, useState } from "react";
import StaffHeaderClean from "../components/StaffHeaderClean";
import StaffOverviewDashboard from "../components/StaffOverviewDashboard";
import StaffRevenueDashboard from "../components/StaffRevenueDashboard";
import BacklogAgingChartClean from "../components/BacklogAgingChartClean";
import StaffCompensationDashboard from "../components/StaffCompensationDashboard";
import {
  getStaffCompensationDetailRows,
  getStaffClientRows,
  getStaffMonthlySeries,
  getStaffRankingRows,
  getStaffRankingRowsByMonth,
  getStaffRecordByAgentId,
  getStaffRevenueTrend,
  staffMonthOptions,
} from "../data/dashboardData";
import { allBacklogRows } from "../data/backlogDataClean";

export default function StaffViewRestored({ staffSession, onLogout, theme, onToggleTheme }) {
  const [activeTab, setActiveTab] = useState("overview");

  const staffRecord = useMemo(() => getStaffRecordByAgentId(staffSession.agentId), [staffSession.agentId]);
  const rankingRows = useMemo(() => getStaffRankingRows(), []);
  const rankingRowsByMonth = useMemo(() => getStaffRankingRowsByMonth(), []);
  const monthlySeries = useMemo(() => getStaffMonthlySeries(staffSession.agentId), [staffSession.agentId]);
  const compensationDetailRows = useMemo(
    () => getStaffCompensationDetailRows(staffSession.agentId),
    [staffSession.agentId],
  );
  const revenueTrend = useMemo(() => getStaffRevenueTrend(staffSession.agentId), [staffSession.agentId]);
  const clientRows = useMemo(() => getStaffClientRows(staffSession.agentId), [staffSession.agentId]);

  const backlogTicketRows = useMemo(
    () => allBacklogRows.filter((row) => row.agentId === staffSession.agentId),
    [staffSession.agentId],
  );

  if (!staffRecord) {
    return null;
  }

  const isC2C = staffRecord.group === "C2C" || staffRecord.team?.includes("C2C");
  const tabs = [
    { key: "overview", label: "Tổng quan" },
    ...(!isC2C ? [{ key: "revenue", label: "Doanh Thu" }] : []),
    { key: "compensation", label: "Đền bù" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fc] p-4 transition-colors md:p-6 dark:bg-[#09111f]">
      <div className="mx-auto max-w-[1600px]">
        <section className="rounded-[30px] bg-gradient-to-br from-[#e9f1ff] via-[#f7fbff] to-[#fff4e9] p-4 shadow-[0_20px_50px_rgba(39,83,163,0.12)] transition-colors md:p-6 dark:from-[#0f1c32] dark:via-[#0d1628] dark:to-[#1f1421] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <div className="space-y-5">
            <StaffHeaderClean
              account={staffRecord}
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
                staffRecord={staffRecord}
                rankingRows={rankingRows}
                backlogRows={backlogTicketRows}
                theme={theme}
                monthlySeries={monthlySeries}
                rankingRowsByMonth={rankingRowsByMonth}
                rankingMonthOptionsProp={staffMonthOptions}
                beforeRanking={
                  <BacklogAgingChartClean
                    tickets={backlogTicketRows}
                    title="Biểu đồ Backlog tồn đọng (Aging)"
                    subtitle="Theo dõi backlog tồn đọng theo nhóm ticket để xem nhóm nào đang tích tụ lâu ngày."
                  />
                }
              />
            )}

            {activeTab === "revenue" && !isC2C && (
              <StaffRevenueDashboard
                staffRecord={staffRecord}
                theme={theme}
                revenueTrend={revenueTrend}
                clientRows={clientRows}
              />
            )}

            {activeTab === "compensation" && (
              <StaffCompensationDashboard
                staffRecord={staffRecord}
                theme={theme}
                monthlySeries={monthlySeries}
                detailRows={compensationDetailRows}
                detailScopeLabel="Cá nhân"
                showGroupFilter={false}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
