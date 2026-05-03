import { useNavigate } from "react-router-dom";

const ROLE_TITLE_FALLBACK = {
  staff: "Nhân viên",
  leader: "Leader",
  manager: "Manager",
  all: "All",
};

function resolveDisplayTitle(role, account) {
  const title = String(account?.title || "").trim();
  if (title) return title;

  const roleLabel = String(account?.roleLabel || "").trim();
  if (roleLabel) {
    if (/staff/i.test(roleLabel)) return "Nhân viên";
    if (/leader/i.test(roleLabel)) return "Leader";
    if (/manager/i.test(roleLabel)) return "Manager";
    if (/all/i.test(roleLabel)) return "All";
    return roleLabel;
  }

  return ROLE_TITLE_FALLBACK[role] || "Chưa có chức danh";
}

export default function AppHeaderClean({
  role = "leader",
  account = null,
  onLogout = null,
  theme = "light",
  onToggleTheme = null,
}) {
  const navigate = useNavigate();

  const displayName = account?.agentName || "Chưa có họ tên";
  const displayAgentId = account?.agentId || "Chưa có mã NV";
  const displayTitle = resolveDisplayTitle(role, account);
  const displayEmail = account?.email || `${displayAgentId}@demo.local`;

  return (
    <div className="sticky top-4 z-50 rounded-[24px] border border-[#d8e4ff]/30 bg-white/88 px-7 py-5 shadow-[0_18px_45px_rgba(39,83,163,0.15)] backdrop-blur-md transition-colors dark:border-slate-800/70 dark:bg-slate-950/58 dark:shadow-[0_18px_45px_rgba(0,0,0,0.28)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-[#ffd7c7]/70 bg-[#fff8f4]/80 px-4 py-3 transition-colors dark:border-[#4b2a24]/60 dark:bg-[#1d1820]/75">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ff7a00] text-lg font-bold text-white shadow-sm">
            GHN
          </div>
          <div>
            <div className="text-[24px] font-bold italic leading-none text-[#ff6a00]">GiaoHangNhanh</div>
            <div className="mt-1 text-[13px] font-semibold italic text-[#1380c9] dark:text-[#7ac5ff]">
              Giao siêu nhanh, giá siêu tốt
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[21px] font-semibold text-[#2d6cdf] dark:text-[#8fb2ff]">{displayName}</div>
          <div className="text-xs text-slate-500 dark:text-slate-300">Mã NV: {displayAgentId}</div>
          <div className="text-xs text-slate-500 dark:text-slate-300">{displayTitle}</div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">{displayEmail}</div>
          <div className="mt-2 flex items-center justify-end gap-2 text-[11px]">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white/70 px-3 py-1.5 font-semibold text-slate-600 transition hover:border-[#bfd4ff] hover:text-[#2d6cdf] dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-500"
              >
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
            )}
            <span className="text-slate-400 dark:text-slate-500">-</span>
            <button
              type="button"
              onClick={() => {
                if (onLogout) onLogout();
                navigate("/");
              }}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white/70 px-3 py-1.5 font-semibold text-slate-600 transition hover:border-[#bfd4ff] hover:text-[#2d6cdf] dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-500"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
