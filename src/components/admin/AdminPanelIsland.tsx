import ApiSyncStatus from "./ApiSyncStatus";
import ResultsManager from "./ResultsManager";
import ExportDataPanel from "./ExportDataPanel";
import ResetRequestsPanel from "./ResetRequestsPanel";

/**
 * F08 — Panel admin con bandeja de solicitudes de desbloqueo arriba
 * (es la acción más sensible y debe ser lo primero que ve el admin).
 */
export default function AdminPanelIsland() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-5)" }}>
      <ResetRequestsPanel />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "var(--sp-4)" }}>
        <ApiSyncStatus />
        <ResultsManager />
        <ExportDataPanel />
      </div>
    </div>
  );
}
