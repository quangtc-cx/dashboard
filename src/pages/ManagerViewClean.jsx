import ExecutiveViewClean from "./ExecutiveViewClean";

export default function ManagerViewClean({ managerSession, onLogout, theme, onToggleTheme }) {
  return (
    <ExecutiveViewClean
      role="manager"
      account={managerSession}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  );
}
