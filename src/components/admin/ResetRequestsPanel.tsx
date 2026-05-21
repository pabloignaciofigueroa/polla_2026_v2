import { useMemo, useState } from "react";
import {
  useResetRequestStore,
  type ResetRequest,
  type ResetRequestStatus,
} from "@stores/resetRequestStore";

/**
 * F08 — Bandeja admin de solicitudes de desbloqueo.
 *
 * Lista todas las solicitudes con filtros por estado. Para cada solicitud
 * pendiente, permite aprobar (libera el cartón del usuario) o rechazar.
 * Las solicitudes resueltas quedan visibles en la bitácora.
 */

const STATUS_ORDER: ResetRequestStatus[] = ["pendiente", "aprobada", "rechazada"];

function statusColor(s: ResetRequestStatus) {
  return s === "pendiente" ? "#ffd166" : s === "aprobada" ? "#6ee7b7" : "#ff3b3b";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("es-CL", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ResetRequestsPanel() {
  const requests = useResetRequestStore((s) => s.requests);
  const approve = useResetRequestStore((s) => s.approve);
  const reject = useResetRequestStore((s) => s.reject);

  const [filter, setFilter] = useState<"todas" | ResetRequestStatus>("todas");
  const [noteByRequest, setNoteByRequest] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (filter === "todas") {
      return [...requests].sort((a, b) => {
        if (a.status !== b.status) {
          return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
    }
    return requests
      .filter((r) => r.status === filter)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [requests, filter]);

  const pending = requests.filter((r) => r.status === "pendiente").length;

  return (
    <section className="reset-panel">
      <header className="reset-panel__head">
        <div>
          <span className="reset-panel__eyebrow">Bandeja</span>
          <h2 className="reset-panel__title">Solicitudes de desbloqueo</h2>
          <p className="reset-panel__sub">
            Aprobar libera el cartón del usuario. Todo queda registrado.
          </p>
        </div>
        <div className="reset-panel__stats">
          <span className="reset-panel__chip reset-panel__chip--gold">{pending} pendientes</span>
          <span className="reset-panel__chip">{requests.length} totales</span>
        </div>
      </header>

      <div className="reset-panel__filters" role="tablist" aria-label="Filtros">
        {(["todas", ...STATUS_ORDER] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={`reset-panel__filter${filter === f ? " is-active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="reset-panel__empty">
          {filter === "pendiente"
            ? "No hay solicitudes pendientes. Día tranquilo, admin."
            : "Sin solicitudes en este filtro."}
        </div>
      ) : (
        <ul className="reset-panel__list">
          {filtered.map((r) => (
            <RequestRow
              key={r.id}
              request={r}
              note={noteByRequest[r.id] ?? ""}
              onNoteChange={(value) =>
                setNoteByRequest((s) => ({ ...s, [r.id]: value }))
              }
              onApprove={() => approve(r.id, noteByRequest[r.id])}
              onReject={() => reject(r.id, noteByRequest[r.id])}
            />
          ))}
        </ul>
      )}

      <style>{`
        .reset-panel {
          padding: var(--sp-5);
          background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
          border: 1px solid rgba(110, 231, 183, 0.2);
          border-radius: var(--r-lg);
          display: flex; flex-direction: column; gap: var(--sp-4);
        }
        .reset-panel__head {
          display: flex; justify-content: space-between; align-items: flex-end;
          flex-wrap: wrap; gap: var(--sp-3);
        }
        .reset-panel__eyebrow {
          font-family: var(--font-arcade);
          font-size: 0.65rem;
          letter-spacing: var(--ls-wide);
          color: var(--admin-accent);
          text-transform: uppercase;
        }
        .reset-panel__title {
          margin: 0;
          font-family: var(--font-display);
          font-size: var(--fs-xl);
          line-height: 1;
          color: #fff;
          text-transform: uppercase;
        }
        .reset-panel__sub {
          margin: 4px 0 0;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: rgba(229, 231, 235, 0.65);
        }
        .reset-panel__stats {
          display: flex; gap: 0.5rem;
        }
        .reset-panel__chip {
          padding: 0.35rem 0.7rem;
          border-radius: var(--r-pill);
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: rgba(229, 231, 235, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .reset-panel__chip--gold {
          background: rgba(255, 209, 102, 0.1);
          border-color: rgba(255, 209, 102, 0.4);
          color: #ffd166;
        }
        .reset-panel__filters {
          display: flex; gap: 0.4rem; flex-wrap: wrap;
        }
        .reset-panel__filter {
          padding: 0.4rem 0.8rem;
          border-radius: var(--r-sm);
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(229, 231, 235, 0.7);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          cursor: pointer;
        }
        .reset-panel__filter.is-active {
          background: rgba(110, 231, 183, 0.12);
          border-color: rgba(110, 231, 183, 0.35);
          color: var(--admin-accent);
        }
        .reset-panel__empty {
          padding: var(--sp-5);
          border: 1px dashed rgba(255,255,255,0.1);
          border-radius: var(--r-md);
          text-align: center;
          font-family: var(--font-mono);
          font-size: 0.86rem;
          color: rgba(229,231,235,0.5);
        }
        .reset-panel__list {
          margin: 0; padding: 0; list-style: none;
          display: flex; flex-direction: column; gap: 0.75rem;
        }
      `}</style>
    </section>
  );
}

function RequestRow({
  request,
  note,
  onNoteChange,
  onApprove,
  onReject,
}: {
  request: ResetRequest;
  note: string;
  onNoteChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const color = statusColor(request.status);
  const isPending = request.status === "pendiente";

  return (
    <li className="reset-row" style={{ borderColor: `${color}44` }}>
      <div className="reset-row__main">
        <header className="reset-row__head">
          <span className="reset-row__id">{request.id}</span>
          <span
            className="reset-row__status"
            style={{ background: `${color}22`, color, borderColor: `${color}55` }}
          >
            {request.status}
          </span>
          <time className="reset-row__time">{formatDate(request.createdAt)}</time>
          {request.resolvedAt && (
            <time className="reset-row__time">
              · resuelta {formatDate(request.resolvedAt)}
            </time>
          )}
        </header>

        <div className="reset-row__user">
          <span className="reset-row__avatar">{initialsFor(request.participantName)}</span>
          <strong>{request.participantName}</strong>
          {request.snapshot && (
            <span className="reset-row__snapshot">
              cartón {request.snapshot.filledCount} / {request.snapshot.totalMatches} bloqueado
            </span>
          )}
        </div>

        <blockquote className="reset-row__reason">"{request.reason}"</blockquote>

        {request.resolvedNote && (
          <p className="reset-row__note">
            <strong>Nota admin:</strong> {request.resolvedNote}
          </p>
        )}

        {isPending && (
          <label className="reset-row__notefield">
            <span>Nota (opcional)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => onNoteChange(e.currentTarget.value)}
              placeholder="Motivo de aprobación o rechazo…"
              maxLength={140}
            />
          </label>
        )}
      </div>

      <div className="reset-row__side">
        {isPending ? (
          <>
            <button type="button" className="reset-row__btn reset-row__btn--approve" onClick={onApprove}>
              ✓ Aprobar
            </button>
            <button type="button" className="reset-row__btn reset-row__btn--reject" onClick={onReject}>
              ✕ Rechazar
            </button>
          </>
        ) : (
          <div className="reset-row__resolved">Resuelta · ver bitácora</div>
        )}
      </div>

      <style>{`
        .reset-row {
          background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
          border: 1px solid;
          border-radius: var(--r-md);
          padding: var(--sp-4);
          display: grid;
          grid-template-columns: 1fr 200px;
          gap: var(--sp-4);
          align-items: start;
        }
        @media (max-width: 720px) {
          .reset-row { grid-template-columns: 1fr; }
        }
        .reset-row__main { display: flex; flex-direction: column; gap: 0.55rem; }
        .reset-row__head {
          display: flex; gap: 0.55rem; align-items: center; flex-wrap: wrap;
        }
        .reset-row__id {
          font-family: var(--font-mono); font-size: 0.7rem;
          color: rgba(229,231,235,0.4);
        }
        .reset-row__status {
          padding: 3px 8px; border-radius: 6px; border: 1px solid;
          font-family: var(--font-arcade);
          font-size: 0.55rem; letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .reset-row__time {
          font-family: var(--font-mono); font-size: 0.7rem;
          color: rgba(229,231,235,0.55);
        }
        .reset-row__user {
          display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
        }
        .reset-row__avatar {
          width: 36px; height: 36px; border-radius: 8px;
          display: grid; place-items: center;
          background: linear-gradient(135deg, #ffd166, #c49a2a);
          color: #1a0f00; font-family: var(--font-arcade); font-size: 0.7rem;
        }
        .reset-row__user strong {
          font-family: var(--font-display); font-size: 1.25rem;
          letter-spacing: 0.01em; color: #fff;
        }
        .reset-row__snapshot {
          font-family: var(--font-mono); font-size: 0.7rem;
          color: rgba(229,231,235,0.4);
        }
        .reset-row__reason {
          margin: 0;
          padding: 0.6rem 0.8rem;
          border-left: 2px solid rgba(255,255,255,0.15);
          background: rgba(0,0,0,0.3);
          border-radius: 0 var(--r-sm) var(--r-sm) 0;
          font-size: 0.84rem;
          line-height: 1.5;
          color: rgba(229,231,235,0.85);
        }
        .reset-row__note {
          margin: 0;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: rgba(229,231,235,0.6);
        }
        .reset-row__notefield {
          display: flex; flex-direction: column; gap: 4px;
          font-family: var(--font-arcade);
          font-size: 0.55rem;
          letter-spacing: 0.08em;
          color: rgba(229,231,235,0.55);
          text-transform: uppercase;
        }
        .reset-row__notefield input {
          padding: 0.55rem 0.75rem;
          border-radius: var(--r-sm);
          background: rgba(0,0,0,0.45);
          border: 1px solid rgba(255,255,255,0.1);
          color: #fff;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          outline: none;
        }
        .reset-row__notefield input:focus {
          border-color: var(--admin-accent);
        }
        .reset-row__side {
          display: flex; flex-direction: column; gap: 0.5rem;
        }
        .reset-row__btn {
          padding: 0.75rem 1rem;
          border-radius: var(--r-md);
          border: none;
          font-family: var(--font-display);
          font-size: 0.95rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 160ms;
        }
        .reset-row__btn:hover { transform: translateY(-1px); }
        .reset-row__btn--approve {
          background: var(--admin-accent);
          color: #04221a;
          box-shadow: 0 4px 0 #2c8064;
        }
        .reset-row__btn--reject {
          background: #ff3b3b;
          color: #fff;
          box-shadow: 0 4px 0 #aa2424;
        }
        .reset-row__resolved {
          padding: 0.7rem 0.9rem;
          border-radius: var(--r-sm);
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: rgba(229,231,235,0.6);
          text-align: center;
        }
      `}</style>
    </li>
  );
}
