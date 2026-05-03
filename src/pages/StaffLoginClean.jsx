import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { demoAllAccounts, demoLeaderAccounts, demoManagerAccounts, demoStaffAccounts } from "../data/dashboardData";

function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-[#bfd4ff] hover:text-[#2d6cdf] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:text-white"
    >
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

const ROLE_GROUPS = [
  { key: "staff", label: "Staff" },
  { key: "leader", label: "Leader" },
  { key: "manager", label: "Manager" },
  { key: "all", label: "All" },
];

const ACCOUNT_GROUPS = {
  staff: demoStaffAccounts,
  leader: demoLeaderAccounts,
  manager: demoManagerAccounts,
  all: demoAllAccounts,
};

export default function StaffLoginClean({ onLogin, theme, onToggleTheme }) {
  const navigate = useNavigate();
  const initialRole = "staff";
  const initialAccount = ACCOUNT_GROUPS[initialRole]?.[0] || null;

  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [selectedAgentId, setSelectedAgentId] = useState(initialAccount?.agentId || "");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");

  const filteredAccounts = useMemo(
    () => ACCOUNT_GROUPS[selectedRole] || [],
    [selectedRole],
  );

  const roleCounts = useMemo(
    () =>
      ROLE_GROUPS.reduce(
        (acc, group) => ({ ...acc, [group.key]: (ACCOUNT_GROUPS[group.key] || []).length }),
        {},
      ),
    [],
  );

  const selectedAccount = useMemo(
    () => filteredAccounts.find((account) => account.agentId === selectedAgentId) ?? filteredAccounts[0] ?? null,
    [filteredAccounts, selectedAgentId],
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedAccount) {
      setError("Vui long chon mot tai khoan de dang nhap.");
      return;
    }

    if (password !== selectedAccount.password) {
      setError("Mat khau chua dung. Dung demo123 de dang nhap.");
      return;
    }

    onLogin({
      role: selectedAccount.role,
      agentId: selectedAccount.agentId,
      username: selectedAccount.username,
      agentName: selectedAccount.agentName,
      roleLabel: selectedAccount.roleLabel,
      team: selectedAccount.team,
      group: selectedAccount.group,
      email: selectedAccount.email,
      route: selectedAccount.route,
    });

    navigate(selectedAccount.route);
  };

  return (
    <div className="min-h-screen bg-[#f6f8fc] p-4 transition-colors md:p-6 dark:bg-[#09111f]">
      <div className="mx-auto max-w-[1600px]">
        <section className="rounded-[30px] bg-gradient-to-br from-[#e9f1ff] via-[#f7fbff] to-[#fff4e9] p-4 shadow-[0_20px_50px_rgba(39,83,163,0.12)] transition-colors md:p-6 dark:from-[#0f1c32] dark:via-[#0d1628] dark:to-[#1f1421] dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <div className="mb-4 flex justify-end">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>

          <div className="flex min-h-[780px] items-center justify-center rounded-[28px] bg-gradient-to-br from-[#5b8def] via-[#6e78e8] to-[#7f57c8] p-6 shadow-2xl dark:from-[#10223d] dark:via-[#18294b] dark:to-[#31183c]">
            <div className="w-full max-w-[440px] rounded-[24px] bg-white/96 px-8 py-9 shadow-2xl transition-colors dark:bg-slate-950/92">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ff7a00] text-lg font-bold text-white shadow-md">
                  GHN
                </div>
                <h2 className="text-[28px] font-bold leading-tight text-slate-800 dark:text-slate-50">
                  Performance Dashboard - Login v2
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Chon vai tro truoc, roi chon tai khoan demo. Danh sach hien dang lay 10 staff va 10 leader khong thuoc nhanh Claim.
                </p>
              </div>

              <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Vai tro</span>
                  <select
                    value={selectedRole}
                    onChange={(event) => {
                      const nextRole = event.target.value;
                      const nextAccounts = ACCOUNT_GROUPS[nextRole] || [];
                      setSelectedRole(nextRole);
                      setSelectedAgentId(nextAccounts[0]?.agentId || "");
                      setPassword("demo123");
                      setError("");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition hover:border-[#ffd0c2] hover:bg-white focus:border-[#4f7df0] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-900 dark:focus:border-[#6e78e8]"
                  >
                    {ROLE_GROUPS.map((group) => (
                      <option key={group.key} value={group.key}>
                        {group.label} ({roleCounts[group.key] || 0})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Chon tai khoan demo</span>
                  <select
                    value={selectedAccount?.agentId ?? ""}
                    onChange={(event) => {
                      setSelectedAgentId(event.target.value);
                      setPassword("demo123");
                      setError("");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition hover:border-[#ffd0c2] hover:bg-white focus:border-[#4f7df0] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-900 dark:focus:border-[#6e78e8]"
                  >
                    {filteredAccounts.length ? (
                      filteredAccounts.map((account) => (
                        <option key={account.agentId} value={account.agentId}>
                          [{account.roleLabel}] {account.agentName} · {account.team}
                        </option>
                      ))
                    ) : (
                      <option value="">Khong co tai khoan demo</option>
                    )}
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Ten dang nhap</span>
                  <input
                    value={selectedAccount?.username ?? ""}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Password</span>
                  <input
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition hover:border-[#ffd0c2] hover:bg-white focus:border-[#ff7a59] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-900 dark:focus:border-[#ff7a59]"
                  />
                </label>

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#ff7a59] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
                >
                  Dang nhap
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
