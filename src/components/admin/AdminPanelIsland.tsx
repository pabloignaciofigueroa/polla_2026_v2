import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { getBackendMode } from "@services/backend/backendMode";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { MATCHES } from "@data/worldcup/matches";
import { usePredictionStore } from "@stores/predictionStore";
import { useResetRequestStore, type ResetRequest } from "@stores/resetRequestStore";
import {
  useAdminActivityStore,
  type AdminActivityEntry,
  type AdminActivitySeverity,
} from "@stores/adminActivityStore";
import { useUIStore, type ToastKind } from "@stores/uiStore";

const ADMIN_ACTOR = "Admin SECPLAN";
const TOTAL_PLAYERS = PARTICIPANTS_MOCK.length;
const TOTAL_MATCHES = MATCHES.length;
const TOTAL_PREDICTION_CAPACITY = TOTAL_PLAYERS * TOTAL_MATCHES;

type ConfirmTone = "safe" | "warning" | "danger";

interface AdminPanelIslandProps {
  onLock: () => void;
}

interface ConfirmAction {
  title: string;
  copy: string;
  confirmLabel: string;
  tone?: ConfirmTone;
  requireWord?: string;
  onConfirm: () => void;
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    dashboard: (
      <>
        <path d="M4 5h7v7H4z" />
        <path d="M13 5h7v4h-7z" />
        <path d="M13 11h7v8h-7z" />
        <path d="M4 14h7v5H4z" />
      </>
    ),
    users: (
      <>
        <path d="M16 18c0-2.2-1.8-4-4-4s-4 1.8-4 4" />
        <circle cx="12" cy="8" r="3" />
        <path d="M6 17c-1.8-.3-3-1.5-3-3.1 0-1.4 1-2.7 2.5-3.3" />
        <path d="M18 17c1.8-.3 3-1.5 3-3.1 0-1.4-1-2.7-2.5-3.3" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v4" />
        <path d="M12 18v4" />
        <path d="M2 12h4" />
        <path d="M18 12h4" />
      </>
    ),
    clipboard: (
      <>
        <path d="M9 4h6l1 2h3v15H5V6h3l1-2Z" />
        <path d="M9 10h6" />
        <path d="M9 14h6" />
        <path d="M9 18h4" />
      </>
    ),
    bell: (
      <>
        <path d="M6 9a6 6 0 0 1 12 0c0 7 2 7 2 9H4c0-2 2-2 2-9Z" />
        <path d="M10 21h4" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z" />
        <path d="M8 6H4v2a4 4 0 0 0 4 4" />
        <path d="M16 6h4v2a4 4 0 0 1-4 4" />
        <path d="M12 13v4" />
        <path d="M9 20h6" />
      </>
    ),
    database: (
      <>
        <ellipse cx="12" cy="5" rx="7" ry="3" />
        <path d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5" />
        <path d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
      </>
    ),
    sync: (
      <>
        <path d="M18 7a7 7 0 0 0-12-1l-2 2" />
        <path d="M4 4v4h4" />
        <path d="M6 17a7 7 0 0 0 12 1l2-2" />
        <path d="M20 20v-4h-4" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M8 16v-5" />
        <path d="M12 16V8" />
        <path d="M16 16v-3" />
      </>
    ),
    lock: (
      <>
        <path d="M7 10V7a5 5 0 0 1 10 0v3" />
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M12 14v3" />
      </>
    ),
    file: (
      <>
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h6" />
      </>
    ),
    alert: (
      <>
        <path d="M12 3 22 20H2L12 3Z" />
        <path d="M12 9v5" />
        <path d="M12 17h.01" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h13" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] ?? paths.dashboard}
    </svg>
  );
}

function formatDateTime(iso?: string): string {
  if (!iso) return "--:--";
  return new Date(iso).toLocaleString("es-CL", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatClock(date: Date): string {
  return date.toLocaleString("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function severityToToast(severity: AdminActivitySeverity): ToastKind {
  if (severity === "danger") return "error";
  if (severity === "warning") return "warning";
  if (severity === "success") return "success";
  return "info";
}

function downloadJson(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function StatusPill({
  children,
  tone = "ok",
}: {
  children: ReactNode;
  tone?: "ok" | "warn" | "danger" | "muted";
}) {
  return <span className={`admin-status admin-status--${tone}`}>{children}</span>;
}

function Panel({
  id,
  icon,
  title,
  children,
  actions,
  className = "",
}: {
  id?: string;
  icon: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`admin-card ${className}`} id={id}>
      <header className="admin-card__head">
        <div>
          <span className="admin-card__icon">
            <Icon name={icon} />
          </span>
          <h2>{title}</h2>
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

function MetricRows({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <dl className="admin-metric-rows">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AdminPanelIsland({ onLock }: AdminPanelIslandProps) {
  const [clock, setClock] = useState(() => new Date());
  const [notice, setNotice] = useState("");
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmWord, setConfirmWord] = useState("");
  const [requestNotes, setRequestNotes] = useState<Record<string, string>>({});

  const predictionState = usePredictionStore();
  const requests = useResetRequestStore((state) => state.requests);
  const approveRequest = useResetRequestStore((state) => state.approve);
  const rejectRequest = useResetRequestStore((state) => state.reject);
  const entries = useAdminActivityStore((state) => state.entries);
  const addEntry = useAdminActivityStore((state) => state.addEntry);
  const clearEntries = useAdminActivityStore((state) => state.clearEntries);
  const pushToast = useUIStore((state) => state.pushToast);

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const backendMode = getBackendMode();
  const supabaseConfigured = Boolean(
    import.meta.env.PUBLIC_SUPABASE_URL && import.meta.env.PUBLIC_SUPABASE_ANON_KEY,
  );
  const jsonLocalActive = backendMode === "mock";
  const officialResultsLoaded = MATCHES.filter(
    (match) =>
      typeof match.officialHomeScore === "number" &&
      typeof match.officialAwayScore === "number",
  ).length;
  const confirmedCartons = predictionState.isLocked && predictionState.confirmedAt ? 1 : 0;
  const confirmedPct = Math.round((confirmedCartons / TOTAL_PLAYERS) * 100);
  const pendingRequests = requests.filter((request) => request.status === "pendiente");
  const approvedRequests = requests.filter((request) => request.status === "aprobada").length;
  const rejectedRequests = requests.filter((request) => request.status === "rechazada").length;
  const incompleteCartons = TOTAL_PLAYERS - confirmedCartons;
  const localPredictionEntries = Object.keys(predictionState.predictions).length;
  const lastSync = entries.find((entry) => entry.type === "sync");
  const lastBackup = entries.find((entry) => entry.type === "backup" || entry.type === "export");
  const lastScoreRun = entries.find((entry) => entry.type === "scoring");

  const latestActivity = useMemo(() => entries.slice(0, 5), [entries]);
  const latestRequests = useMemo(() => requests.slice(0, 3), [requests]);

  function flash(message: string, severity: AdminActivitySeverity = "info") {
    setNotice(message);
    pushToast(severityToToast(severity), message);
    window.setTimeout(() => setNotice(""), 2800);
  }

  function logAction(input: {
    type: string;
    message: string;
    severity?: AdminActivitySeverity;
  }) {
    addEntry(input);
    flash(input.message, input.severity ?? "info");
  }

  function openConfirm(action: ConfirmAction) {
    setConfirmWord("");
    setConfirmAction(action);
  }

  function runConfirmedAction() {
    if (!confirmAction) return;
    if (confirmAction.requireWord && confirmWord.trim() !== confirmAction.requireWord) return;
    confirmAction.onConfirm();
    setConfirmAction(null);
    setConfirmWord("");
  }

  function approveUnlock(request: ResetRequest) {
    const note = requestNotes[request.id] ?? "";
    openConfirm({
      title: "Aprobar desbloqueo",
      copy: `Liberarás la solicitud ${request.id} de ${request.participantName}. La decisión quedará registrada en bitácora.`,
      confirmLabel: "Aprobar desbloqueo",
      tone: "warning",
      onConfirm: () => {
        approveRequest(request.id, note);
        logAction({
          type: "request",
          message: `Solicitud ${request.id} aprobada para ${request.participantName}`,
          severity: "success",
        });
      },
    });
  }

  function rejectUnlock(request: ResetRequest) {
    const note = requestNotes[request.id] ?? "";
    openConfirm({
      title: "Rechazar solicitud",
      copy: `Rechazarás la solicitud ${request.id} de ${request.participantName}. Puedes dejar nota en la fila antes de confirmar.`,
      confirmLabel: "Rechazar",
      tone: "danger",
      onConfirm: () => {
        rejectRequest(request.id, note);
        logAction({
          type: "request",
          message: `Solicitud ${request.id} rechazada para ${request.participantName}`,
          severity: "warning",
        });
      },
    });
  }

  function exportPredictions() {
    downloadJson(`secplan2026-predicciones-${Date.now()}.json`, {
      participantId: predictionState.participantId,
      characterId: predictionState.characterId,
      predictions: predictionState.predictions,
      groupPredictions: predictionState.groupPredictions,
      confirmedAt: predictionState.confirmedAt,
      isLocked: predictionState.isLocked,
      exportedAt: new Date().toISOString(),
    });
    logAction({
      type: "export",
      message: "Predicciones exportadas como JSON",
      severity: "success",
    });
  }

  function backupAll() {
    downloadJson(`secplan2026-backup-${Date.now()}.json`, {
      predictions: {
        participantId: predictionState.participantId,
        characterId: predictionState.characterId,
        predictions: predictionState.predictions,
        groupPredictions: predictionState.groupPredictions,
        confirmedAt: predictionState.confirmedAt,
        isLocked: predictionState.isLocked,
      },
      resetRequests: requests,
      adminActivity: entries,
      backendMode,
      createdAt: new Date().toISOString(),
    });
    logAction({
      type: "backup",
      message: "Backup local completo generado",
      severity: "success",
    });
  }

  function simulateAction(type: string, message: string, severity: AdminActivitySeverity = "info") {
    logAction({ type, message, severity });
  }

  function resetLocalData() {
    openConfirm({
      title: "Reset local",
      copy: "Esta acción borra el cartón local del navegador y queda registrada en bitácora.",
      confirmLabel: "Reset local",
      tone: "danger",
      requireWord: "RESET",
      onConfirm: () => {
        predictionState.reset();
        logAction({
          type: "reset",
          message: "Predicciones locales reseteadas",
          severity: "danger",
        });
      },
    });
  }

  function clearActivity() {
    openConfirm({
      title: "Limpiar bitácora",
      copy: "Se limpiará la bitácora local del panel admin en este navegador.",
      confirmLabel: "Limpiar bitácora",
      tone: "danger",
      requireWord: "RESET",
      onConfirm: () => {
        clearEntries();
        flash("Bitácora local limpiada", "warning");
      },
    });
  }

  const kpis = [
    {
      icon: "users",
      label: "Jugadores registrados",
      value: TOTAL_PLAYERS.toString(),
      meta: "Ver detalle",
      href: "#jugadores",
      tone: "ok",
    },
    {
      icon: "clipboard",
      label: "Cartones confirmados",
      value: `${confirmedCartons} / ${TOTAL_PLAYERS}`,
      meta: `${confirmedPct}% completado`,
      href: "#predicciones",
      tone: confirmedCartons > 0 ? "ok" : "warn",
    },
    {
      icon: "target",
      label: "Predicciones cargadas",
      value: TOTAL_MATCHES.toString(),
      meta: "Partidos totales",
      href: "#predicciones",
      tone: TOTAL_MATCHES === 72 ? "ok" : "danger",
    },
    {
      icon: "bell",
      label: "Solicitudes pendientes",
      value: pendingRequests.length.toString(),
      meta: "Ver bandeja",
      href: "#solicitudes",
      tone: pendingRequests.length > 0 ? "warn" : "ok",
    },
    {
      icon: "trophy",
      label: "Resultados oficiales",
      value: `${officialResultsLoaded} / ${TOTAL_MATCHES}`,
      meta: `${Math.round((officialResultsLoaded / TOTAL_MATCHES) * 100)}% cargados`,
      href: "#resultados",
      tone: officialResultsLoaded > 0 ? "ok" : "warn",
    },
    {
      icon: "shield",
      label: "Estado sistema",
      value: "OK",
      meta: "Todo funcionando",
      href: "#estado",
      tone: "ok",
    },
  ];

  const navItems = [
    ["Dashboard", "dashboard", "#dashboard"],
    ["Jugadores", "users", "#jugadores"],
    ["Predicciones", "target", "#predicciones"],
    ["Solicitudes", "bell", "#solicitudes"],
    ["Resultados oficiales", "trophy", "#resultados"],
    ["Base de datos", "database", "#base-datos"],
    ["Exportar / Backup", "file", "#backup"],
    ["Bitácora", "clock", "#bitacora"],
    ["Sistema", "shield", "#estado"],
  ];

  return (
    <section className="admin-control" id="dashboard">
      <header className="admin-control__header">
        <div>
          <p className="admin-control__eyebrow">Control privado</p>
          <h1>ADMIN PANEL</h1>
          <span>Centro de control · Polla Mundialera SECPLAN 2026</span>
        </div>
        <aside className="admin-session">
          <span className="admin-session__avatar">
            <Icon name="shield" />
          </span>
          <div>
            <strong>Admin SECPLAN</strong>
            <small>Sesión activa</small>
          </div>
          <button type="button" className="admin-action admin-action--ghost" onClick={onLock}>
            Bloquear
          </button>
        </aside>
      </header>

      <section className="admin-tech-strip" aria-label="Estado técnico">
        <div>
          <span>Sesión activa</span>
          <strong>admin@secplan.cl</strong>
        </div>
        <div>
          <span>Modo actual</span>
          <strong>{backendMode.toUpperCase()}</strong>
        </div>
        <div>
          <span>Supabase</span>
          <strong className={supabaseConfigured ? "is-ok" : "is-danger"}>
            {supabaseConfigured ? "Configurado" : "No configurado"}
          </strong>
        </div>
        <div>
          <span>JSON local</span>
          <strong className={jsonLocalActive ? "is-ok" : "is-muted"}>
            {jsonLocalActive ? "Activo" : "Standby"}
          </strong>
        </div>
        <div>
          <span>Última sync</span>
          <strong>{formatDateTime(lastSync?.createdAt)}</strong>
        </div>
        <div>
          <span>Estado sistema</span>
          <strong className="is-ok">OK</strong>
        </div>
      </section>

      {notice && (
        <p className="admin-notice" role="status" aria-live="polite">
          {notice}
        </p>
      )}

      <section className="admin-kpis" aria-label="Indicadores rápidos">
        {kpis.map((kpi) => (
          <a key={kpi.label} className={`admin-kpi admin-kpi--${kpi.tone}`} href={kpi.href}>
            <Icon name={kpi.icon} />
            <span>{kpi.label}</span>
            <strong>{kpi.value}</strong>
            <small>
              {kpi.meta}
              <Icon name="arrow" />
            </small>
          </a>
        ))}
      </section>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="Menú admin">
          <span className="admin-sidebar__label">Dashboard</span>
          <nav>
            {navItems.map(([label, icon, href], index) => (
              <a key={label} href={href} className={index === 0 ? "is-active" : ""}>
                <Icon name={icon} />
                {label}
              </a>
            ))}
          </nav>

          <div className="admin-danger-zone">
            <strong>Zona peligrosa</strong>
            <button type="button" onClick={resetLocalData}>
              <Icon name="alert" />
              Reset local
            </button>
            <button
              type="button"
              onClick={() =>
                openConfirm({
                  title: "Limpiar caché",
                  copy: "Se registrará una limpieza de caché visual. No se borrarán cartones ni solicitudes.",
                  confirmLabel: "Limpiar caché",
                  tone: "warning",
                  onConfirm: () => simulateAction("cache", "Caché visual revisada", "warning"),
                })
              }
            >
              <Icon name="sync" />
              Limpiar caché
            </button>
            <button
              type="button"
              onClick={() =>
                openConfirm({
                  title: "Forzar recálculo",
                  copy: "Se registrará un recálculo de puntajes. En esta versión no modifica datos reales.",
                  confirmLabel: "Recalcular",
                  tone: "warning",
                  onConfirm: () => simulateAction("scoring", "Recalculo de puntajes registrado", "warning"),
                })
              }
            >
              <Icon name="target" />
              Forzar recálculo
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-card-grid">
            <Panel
              id="estado"
              icon="shield"
              title="Estado del sistema"
              actions={<StatusPill>OK</StatusPill>}
            >
              <MetricRows
                rows={[
                  ["Modo de datos", backendMode.toUpperCase()],
                  ["Supabase", supabaseConfigured ? <StatusPill>Configurado</StatusPill> : <StatusPill tone="danger">No configurado</StatusPill>],
                  ["JSON local", <StatusPill>{jsonLocalActive ? "Activo" : "Standby"}</StatusPill>],
                  ["Conexión API", <StatusPill tone="warn">Pendiente</StatusPill>],
                  ["Última sincronización", formatDateTime(lastSync?.createdAt)],
                  ["Errores detectados", "0"],
                ]}
              />
              <div className="admin-card__actions">
                <button
                  type="button"
                  className="admin-action"
                  onClick={() => simulateAction("diagnostic", "Diagnóstico del sistema revisado", "info")}
                >
                  Ver diagnóstico
                </button>
                <button
                  type="button"
                  className="admin-action"
                  onClick={() =>
                    openConfirm({
                      title: "Sincronizar ahora",
                      copy: "Se registrará una sincronización local. No se conectará a servicios externos en esta versión.",
                      confirmLabel: "Sincronizar",
                      tone: "safe",
                      onConfirm: () => simulateAction("sync", "Sincronización local revisada", "success"),
                    })
                  }
                >
                  Sincronizar ahora
                </button>
              </div>
            </Panel>

            <Panel id="jugadores" icon="users" title="Jugadores">
              <div className="admin-player-strip">
                {PARTICIPANTS_MOCK.slice(0, 8).map((participant) => (
                  <span key={participant.id} title={participant.name} style={{ "--player-color": participant.color } as CSSProperties}>
                    {participant.initials}
                  </span>
                ))}
                <i>+{Math.max(0, TOTAL_PLAYERS - 8)}</i>
              </div>
              <MetricRows
                rows={[
                  ["Total registrados", TOTAL_PLAYERS],
                  ["Confirmados", confirmedCartons],
                  ["Pendientes", TOTAL_PLAYERS - confirmedCartons],
                  ["Incompletos", incompleteCartons],
                ]}
              />
              <div className="admin-card__actions">
                <a className="admin-action" href="#jugadores">Ver jugadores</a>
                <button
                  type="button"
                  className="admin-action"
                  onClick={() => simulateAction("players", "Recordatorio de pendientes registrado", "info")}
                >
                  Recordar pendientes
                </button>
              </div>
            </Panel>

            <Panel id="predicciones" icon="target" title="Predicciones">
              <MetricRows
                rows={[
                  ["Partidos disponibles", TOTAL_MATCHES],
                  ["Cartones confirmados", confirmedCartons],
                  ["Cartones incompletos", incompleteCartons],
                  ["Con errores", 0],
                  ["Total predicciones", `${confirmedCartons * localPredictionEntries} / ${TOTAL_PREDICTION_CAPACITY}`],
                ]}
              />
              <div className="admin-card__actions">
                <button type="button" className="admin-action" onClick={() => simulateAction("predictions", "Cartones revisados", "info")}>
                  Revisar cartones
                </button>
                <button type="button" className="admin-action" onClick={exportPredictions}>
                  Exportar predicciones
                </button>
              </div>
            </Panel>

            <Panel id="solicitudes" icon="lock" title="Solicitudes de desbloqueo">
              <MetricRows
                rows={[
                  ["Pendientes", pendingRequests.length],
                  ["Aprobadas", approvedRequests],
                  ["Rechazadas", rejectedRequests],
                  ["En revisión", pendingRequests.length],
                ]}
              />
              {requests.length === 0 ? (
                <div className="admin-empty">
                  <Icon name="bell" />
                  <strong>No hay solicitudes pendientes</strong>
                  <span>Cuando lleguen solicitudes de desbloqueo aparecerán aquí.</span>
                </div>
              ) : (
                <ul className="admin-requests">
                  {requests.map((request) => (
                    <li key={request.id} className={`admin-request admin-request--${request.status}`}>
                      <div>
                        <span>{request.id}</span>
                        <strong>{request.participantName}</strong>
                        <small>{formatDateTime(request.createdAt)}</small>
                        <p>{request.reason}</p>
                      </div>
                      {request.status === "pendiente" ? (
                        <div className="admin-request__controls">
                          <input
                            type="text"
                            value={requestNotes[request.id] ?? ""}
                            onChange={(event) =>
                              setRequestNotes((state) => ({
                                ...state,
                                [request.id]: event.currentTarget.value,
                              }))
                            }
                            placeholder="Nota admin"
                            maxLength={140}
                          />
                          <button type="button" onClick={() => approveUnlock(request)}>Aprobar</button>
                          <button type="button" className="is-danger" onClick={() => rejectUnlock(request)}>Rechazar</button>
                        </div>
                      ) : (
                        <StatusPill tone={request.status === "aprobada" ? "ok" : "danger"}>{request.status}</StatusPill>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel id="resultados" icon="trophy" title="Resultados oficiales">
              <MetricRows
                rows={[
                  ["Resultados cargados", `${officialResultsLoaded} / ${TOTAL_MATCHES}`],
                  ["Pendientes por cargar", TOTAL_MATCHES - officialResultsLoaded],
                  ["Última actualización", "--:--"],
                  ["Fuente actual", "Manual"],
                ]}
              />
              <div className="admin-card__actions">
                <button
                  type="button"
                  className="admin-action"
                  onClick={() =>
                    openConfirm({
                      title: "Cargar resultados",
                      copy: "Se registrará una carga de resultados manual. No sobrescribe datos reales en esta versión.",
                      confirmLabel: "Cargar resultados",
                      tone: "warning",
                      onConfirm: () => simulateAction("results", "Carga de resultados manual registrada", "warning"),
                    })
                  }
                >
                  Cargar resultados
                </button>
                <button type="button" className="admin-action" onClick={() => simulateAction("results", "Resultados oficiales revisados", "info")}>
                  Actualizar
                </button>
              </div>
            </Panel>

            <Panel id="ranking" icon="chart" title="Puntajes y ranking">
              <MetricRows
                rows={[
                  ["Último cálculo", formatDateTime(lastScoreRun?.createdAt)],
                  ["Ranking actualizado", lastScoreRun ? "Sí" : "No"],
                  ["Lone Wolf calculado", "No"],
                  ["Inconsistencias", 0],
                ]}
              />
              <div className="admin-card__actions">
                <button
                  type="button"
                  className="admin-action"
                  onClick={() =>
                    openConfirm({
                      title: "Recalcular puntajes",
                      copy: "Se registrará el recálculo. En esta versión no altera puntajes reales.",
                      confirmLabel: "Recalcular",
                      tone: "warning",
                      onConfirm: () => simulateAction("scoring", "Recalculo de puntajes registrado", "warning"),
                    })
                  }
                >
                  Recalcular puntajes
                </button>
                <button type="button" className="admin-action" onClick={() => simulateAction("ranking", "Inconsistencias revisadas", "success")}>
                  Ver inconsistencias
                </button>
              </div>
            </Panel>

            <Panel id="base-datos" icon="database" title="Base de datos">
              <MetricRows
                rows={[
                  ["Conexión", backendMode.toUpperCase()],
                  ["Tablas activas", "12"],
                  ["Registros totales", "256"],
                  ["Uso estimado", "1.2 MB"],
                ]}
              />
              <div className="admin-card__actions">
                <button type="button" className="admin-action" onClick={() => simulateAction("database", "Estructura de datos revisada", "info")}>
                  Ver estructura
                </button>
              </div>
            </Panel>

            <Panel id="backup" icon="file" title="Backup y exportación">
              <MetricRows
                rows={[
                  ["Último backup", formatDateTime(lastBackup?.createdAt)],
                  ["Backups disponibles", entries.filter((entry) => entry.type === "backup").length],
                  ["Exportaciones realizadas", entries.filter((entry) => entry.type === "export").length],
                ]}
              />
              <div className="admin-card__actions">
                <button type="button" className="admin-action" onClick={exportPredictions}>Exportar JSON</button>
                <button type="button" className="admin-action" onClick={backupAll}>Backup completo</button>
              </div>
            </Panel>

            <Panel
              id="bitacora"
              icon="clock"
              title="Bitácora de actividad"
              actions={<button type="button" className="admin-action admin-action--ghost" onClick={clearActivity}>Limpiar</button>}
            >
              <ActivityList entries={latestActivity} />
            </Panel>
          </div>
        </main>

        <aside className="admin-monitor" aria-label="Panel de monitoreo">
          <Panel icon="alert" title="Alertas del sistema" className="admin-card--monitor">
            <div className="admin-alert-ok">
              <Icon name="check" />
              <strong>Todo en orden</strong>
              <span>No hay alertas críticas.</span>
            </div>
          </Panel>

          <Panel icon="bell" title="Solicitudes recientes" className="admin-card--monitor">
            {latestRequests.length === 0 ? (
              <div className="admin-empty admin-empty--small">
                <Icon name="bell" />
                <strong>No hay solicitudes pendientes</strong>
                <span>Cuando lleguen aparecerán aquí.</span>
              </div>
            ) : (
              <ul className="admin-side-list">
                {latestRequests.map((request) => (
                  <li key={request.id}>
                    <strong>{request.participantName}</strong>
                    <span>{request.status} · {formatDateTime(request.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel icon="file" title="Info rápida" className="admin-card--monitor">
            <MetricRows
              rows={[
                ["Predicciones por cartón", TOTAL_MATCHES],
                ["Partidos torneo", TOTAL_MATCHES],
                ["Jugadores permitidos", TOTAL_PLAYERS],
                ["Entorno", import.meta.env.MODE],
                ["Reloj sistema", formatClock(clock)],
              ]}
            />
          </Panel>
        </aside>
      </div>

      <footer className="admin-quick-tools">
        <strong>Herramientas rápidas</strong>
        <button type="button" onClick={() => simulateAction("sync", "Sincronización de datos revisada", "success")}>
          <Icon name="sync" />
          Sincronizar datos
        </button>
        <button type="button" onClick={() => simulateAction("results", "Resultados cargados revisados", "info")}>
          <Icon name="trophy" />
          Cargar resultados
        </button>
        <button type="button" onClick={exportPredictions}>
          <Icon name="file" />
          Exportar JSON
        </button>
        <button type="button" onClick={backupAll}>
          <Icon name="database" />
          Backup completo
        </button>
      </footer>

      {confirmAction && (
        <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title">
          <div className={`admin-modal__panel admin-modal__panel--${confirmAction.tone ?? "safe"}`}>
            <span className="admin-modal__icon">
              <Icon name={confirmAction.tone === "danger" ? "alert" : "shield"} />
            </span>
            <h2 id="admin-confirm-title">{confirmAction.title}</h2>
            <p>{confirmAction.copy}</p>
            {confirmAction.requireWord && (
              <label className="admin-modal__field">
                Escribe {confirmAction.requireWord} para confirmar
                <input
                  type="text"
                  value={confirmWord}
                  onChange={(event) => setConfirmWord(event.currentTarget.value)}
                  autoFocus
                />
              </label>
            )}
            <div className="admin-modal__actions">
              <button type="button" className="admin-action admin-action--ghost" onClick={() => setConfirmAction(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className={`admin-action admin-action--${confirmAction.tone === "danger" ? "danger" : "primary"}`}
                disabled={Boolean(confirmAction.requireWord && confirmWord.trim() !== confirmAction.requireWord)}
                onClick={runConfirmedAction}
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ActivityList({ entries }: { entries: AdminActivityEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="admin-empty admin-empty--small">
        <Icon name="clock" />
        <strong>Sin actividad registrada</strong>
        <span>Las acciones críticas aparecerán aquí.</span>
      </div>
    );
  }

  return (
    <ol className="admin-activity">
      {entries.map((entry) => (
        <li key={entry.id} className={`admin-activity__item admin-activity__item--${entry.severity}`}>
          <time>{formatDateTime(entry.createdAt)}</time>
          <strong>{entry.message}</strong>
          <span>{entry.actor}</span>
        </li>
      ))}
    </ol>
  );
}
