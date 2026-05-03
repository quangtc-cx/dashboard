import { useNavigate } from "react-router-dom";

function resolveDisplayTitle(account) {
  const title = String(account?.title || "").trim();
  if (title) return title;

  const roleLabel = String(account?.roleLabel || "").trim();
  if (/staff/i.test(roleLabel)) return "Nhân viên";
  if (/leader/i.test(roleLabel)) return "Leader";
  if (/manager/i.test(roleLabel)) return "Manager";
  if (/all/i.test(roleLabel)) return "All";

  return roleLabel || "Chưa có chức danh";
}

export default function StaffHeaderClean({ account, onLogout, theme, onToggleTheme }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  const displayName = account?.agentName || "Chưa có họ tên";
  const displayAgentId = account?.agentId || "Chưa có mã NV";
  const displayTitle = resolveDisplayTitle(account);
  const displayEmail = account?.email || `${displayAgentId}@demo.local`;

  return (
    <div className="sticky top-4 z-50 rounded-2xl border border-[#d8e4ff]/20 bg-white/20 px-3 py-2.5 shadow-[0_8px_30px_rgba(39,83,163,0.1)] backdrop-blur-xl transition-colors md:px-5 dark:border-slate-800/20 dark:bg-slate-950/20 dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#ffd7c7]/30 bg-[#fff8f4]/30 px-3 py-2 transition-colors dark:border-[#4b2a24]/30 dark:bg-[#241617]/30">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff7a00] text-[14px] font-bold text-white shadow-sm">GHN</div>
            <div>
              <div className="text-[20px] font-bold italic leading-none text-[#ff6a00]">GiaoHangNhanh</div>
              <div className="mt-1 text-[14px] font-semibold italic text-[#1380c9] dark:text-[#6ab4ff]">Giao siêu nhanh, giá siêu tốt</div>
            </div>
          </div>
        </div>

        <div className="mt-1 flex flex-col gap-1.5 text-left lg:mt-0 lg:items-end lg:text-right">
          <div className="text-[18px] font-semibold leading-tight text-[#2d6cdf] dark:text-[#80aaff]">{displayName}</div>
          <div className="text-[12px] text-slate-500 dark:text-slate-300">Mã NV: {displayAgentId}</div>
          <div className="text-[12px] text-slate-500 dark:text-slate-300">{displayTitle}</div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">{displayEmail}</div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white/60 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#bfd4ff] hover:bg-white/90 hover:text-[#2d6cdf] dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">-</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white/60 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#bfd4ff] hover:bg-white/90 hover:text-[#2d6cdf] dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
