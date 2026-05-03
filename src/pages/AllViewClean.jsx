import ExecutiveViewClean from "./ExecutiveViewClean";

export default function AllViewClean({ allSession, onLogout, theme, onToggleTheme }) {
  return (
    <ExecutiveViewClean
      role="all"
      account={allSession}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  );
}
