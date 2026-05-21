import ApiSyncStatus from "./ApiSyncStatus";
import ResultsManager from "./ResultsManager";
import ExportDataPanel from "./ExportDataPanel";
import ResetRequestsPanel from "./ResetRequestsPanel";

const adminNav = [
  "Sync API",
  "Resultados oficiales",
  "Solicitudes de reset",
  "Export JSON",
  "Bitacora",
];

export default function AdminPanelIsland() {
  return (
    <div className="admin-dashboard">
      <aside className="admin-dashboard__sidebar" aria-label="Admin nav">
        <span className="admin-dashboard__eyebrow">Admin panel</span>
        <nav>
          {adminNav.map((item, index) => (
            <a key={item} href={index === 2 ? "#solicitudes" : "#herramientas"} className={index === 2 ? "is-active" : ""}>
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main className="admin-dashboard__main" id="solicitudes">
        <ResetRequestsPanel />
        <section className="admin-tools" id="herramientas" aria-label="Herramientas admin">
          <ApiSyncStatus />
          <ResultsManager />
          <ExportDataPanel />
        </section>
      </main>

      <aside className="admin-dashboard__preview" aria-label="Vista usuario">
        <span className="admin-dashboard__eyebrow">Vista usuario</span>
        <h2>Modal de solicitud</h2>
        <div className="admin-user-preview">
          <span>Solicitar desbloqueo</span>
          <strong>¿Te equivocaste?</strong>
          <p>Cuenta que necesitas cambiar y el admin aprueba o rechaza desde esta bandeja.</p>
          <button type="button" disabled>Enviar solicitud</button>
        </div>
        <div className="admin-rules-note">
          <strong>Reglas duras</strong>
          <p>Usuario nunca se desbloquea solo. Cada decision queda registrada.</p>
        </div>
      </aside>
    </div>
  );
}
