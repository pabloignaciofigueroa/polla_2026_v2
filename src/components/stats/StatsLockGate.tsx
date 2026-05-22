import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { usePredictionStore } from "@stores/predictionStore";

const TOTAL_PREDICTIONS = 72;
const TOTAL_CARTONS = 14;

const TABS = [
  { id: "resumen", label: "Resumen", target: "stats-hero" },
  { id: "comparar", label: "Comparar", target: "comparar" },
  { id: "tendencias", label: "Tendencias", target: "tendencias" },
  { id: "elegidas", label: "Más elegidas", target: "elegidas" },
  { id: "ranking", label: "Ranking Global", target: "ranking" },
  { id: "lone-wolf", label: "Mapa Lone Wolf", target: "lone-wolf" },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface IconProps {
  className?: string;
}

function LockIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10V7a5 5 0 0 1 10 0v3" />
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M12 14v3" />
    </svg>
  );
}

function ChartIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="m7 15 3-4 3 2 5-7" />
      <path d="M18 6h-4" />
    </svg>
  );
}

function UsersIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 18c0-2.2-1.8-4-4-4s-4 1.8-4 4" />
      <circle cx="12" cy="8" r="3" />
      <path d="M6 17c-1.8-.3-3-1.5-3-3.1 0-1.4 1-2.7 2.5-3.3" />
      <path d="M18 17c1.8-.3 3-1.5 3-3.1 0-1.4-1-2.7-2.5-3.3" />
    </svg>
  );
}

function StarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3 2.6 5.3 5.9.8-4.2 4.1 1 5.8-5.3-2.8L6.7 19l1-5.8-4.2-4.1 5.9-.8L12 3Z" />
    </svg>
  );
}

function TrophyIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 6H4v2a4 4 0 0 0 4 4" />
      <path d="M16 6h4v2a4 4 0 0 1-4 4" />
      <path d="M12 13v4" />
      <path d="M9 20h6" />
      <path d="M8 17h8" />
    </svg>
  );
}

function MapIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6 9 4l6 2 5-2v14l-5 2-6-2-5 2V6Z" />
      <path d="M9 4v14" />
      <path d="M15 6v14" />
    </svg>
  );
}

function ShieldIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" />
      <path d="m9 12 2 2 4-5" />
    </svg>
  );
}

function ArrowIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h13" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function ModuleHeader({
  title,
  icon,
  unlocked,
}: {
  title: string;
  icon: ReactNode;
  unlocked: boolean;
}) {
  return (
    <header className="stats-module__head">
      <div className="stats-module__title-wrap">
        <span className="stats-module__icon">{icon}</span>
        <h2>{title}</h2>
      </div>
      <span className={`stats-module__state${unlocked ? " is-open" : ""}`}>
        <LockIcon />
        {unlocked ? "Desbloqueado" : "Bloqueado"}
      </span>
    </header>
  );
}

export default function StatsLockGate() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("resumen");
  const [notice, setNotice] = useState("");

  const participantId = usePredictionStore((s) => s.participantId);
  const characterId = usePredictionStore((s) => s.characterId);
  const isLocked = usePredictionStore((s) => s.isLocked);
  const confirmedAt = usePredictionStore((s) => s.confirmedAt);

  useEffect(() => setHydrated(true), []);

  if (!hydrated) {
    return (
      <section className="stats-datacenter stats-datacenter--loading" aria-busy="true">
        <div className="stats-loading-panel" />
      </section>
    );
  }

  const hasPlayer = Boolean(participantId && characterId);
  const unlocked = hasPlayer && isLocked && Boolean(confirmedAt);
  const mode = !hasPlayer ? "no-player" : unlocked ? "unlocked" : "locked";
  const confirmedCartons = unlocked ? 1 : 0;
  const pendingCartons = TOTAL_CARTONS - confirmedCartons;
  const lockedCartons = 0;
  const progressValue = unlocked ? TOTAL_PREDICTIONS : 0;
  const progressPct = unlocked ? 100 : 0;

  const hero = {
    "no-player": {
      eyebrow: "Registro pendiente",
      titleA: "ELIGE TU JUGADOR.",
      titleB: "ENTRA AL DATA CENTER.",
      copy: "Primero elige tu jugador para entrar al juego.",
      cta: "ELEGIR JUGADOR",
      href: "/personaje",
      seal: "Data Center en espera",
    },
    locked: {
      eyebrow: "Data Center bloqueado",
      titleA: "COMPLETA TUS 72.",
      titleB: "DESBLOQUEA EL DATA CENTER.",
      copy: "Cuando confirmes tu cartón, podrás comparar tus predicciones con la comunidad, ver tendencias, ranking y resultados más elegidos.",
      cta: "IR A PREDICCIONES",
      href: "/predicciones",
      seal: "Data Center bloqueado",
    },
    unlocked: {
      eyebrow: "Data Center activo",
      titleA: "DATA CENTER",
      titleB: "DESBLOQUEADO.",
      copy: "Tu cartón ya está confirmado. La sala queda lista para comparar ranking, tendencias y lectura comunitaria cuando existan resultados reales.",
      cta: "REVISAR CARTÓN",
      href: "/predicciones",
      seal: "Data Center activo",
    },
  }[mode];

  const moduleFoot = unlocked
    ? "Vista habilitada. Datos comunitarios en cero hasta registrar resultados."
    : "Desbloquea al confirmar tu cartón.";

  function handleTabClick(event: MouseEvent<HTMLButtonElement>, tab: (typeof TABS)[number]) {
    event.preventDefault();
    setActiveTab(tab.id);
    document.getElementById(tab.target)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest",
    });

    if (!unlocked) {
      setNotice("Completa y confirma tu cartón para desbloquear esta estadística.");
      window.setTimeout(() => setNotice(""), 2600);
    }
  }

  return (
    <section className={`stats-datacenter stats-datacenter--${mode}`} data-unlocked={unlocked}>
      <section className="stats-datacenter__hero" id="stats-hero" aria-label="Estado del Data Center">
        <div className="stats-hero__seal" aria-hidden="true">
          <div className="stats-lock-mark">
            <LockIcon />
            <span>{hero.seal}</span>
          </div>
        </div>

        <div className="stats-hero__message">
          <p>{hero.eyebrow}</p>
          <h2>
            {hero.titleA}
            <span>{hero.titleB}</span>
          </h2>
          <small>{hero.copy}</small>
        </div>

        <aside className="stats-hero__progress">
          <span>Tu progreso</span>
          <strong>
            {progressValue} / {TOTAL_PREDICTIONS}
          </strong>
          <small>predicciones {unlocked ? "confirmadas" : "completadas"}</small>
          <div
            className="stats-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_PREDICTIONS}
            aria-valuenow={progressValue}
          >
            <span style={{ width: `${progressPct}%` }} />
            <i aria-hidden="true">
              {Array.from({ length: 36 }).map((_, index) => (
                <b key={index} />
              ))}
            </i>
          </div>
          <a className="stats-hero__cta fx-press" href={hero.href}>
            {hero.cta}
            <ArrowIcon />
          </a>
        </aside>
      </section>

      <nav className="stats-tabs" aria-label="Módulos de estadísticas">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`stats-tabs__tab fx-press${activeTab === tab.id ? " is-active" : ""}`}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={(event) => handleTabClick(event, tab)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {notice && (
        <p className="stats-tabs__notice" role="status" aria-live="polite">
          {notice}
        </p>
      )}

      <div className="stats-modules" aria-label="Vista previa de módulos estadísticos">
        <article className="stats-module stats-module--compare" id="comparar">
          <ModuleHeader title="TU CARTÓN VS COMUNIDAD" icon={<UsersIcon />} unlocked={unlocked} />
          <div className="stats-compare">
            <div className="stats-compare__side">
              <span>TÚ</span>
              <strong>0</strong>
              <small>PTS</small>
            </div>
            <div className="stats-compare__ring">
              <span>VS</span>
            </div>
            <div className="stats-compare__side">
              <span>COMUNIDAD</span>
              <strong>0</strong>
              <small>PTS</small>
            </div>
          </div>
          <p>{moduleFoot}</p>
        </article>

        <article className="stats-module stats-module--ranking" id="ranking">
          <ModuleHeader title="RANKING GLOBAL" icon={<TrophyIcon />} unlocked={unlocked} />
          <ol className="stats-ranking">
            {[1, 2, 3, 4, 5].map((pos) => (
              <li key={pos}>
                <span>{String(pos).padStart(2, "0")}</span>
                <i aria-hidden="true" />
                <strong>???</strong>
                <small>0 PTS</small>
              </li>
            ))}
          </ol>
          <p>{moduleFoot}</p>
        </article>

        <article className="stats-module stats-module--trends" id="tendencias">
          <ModuleHeader title="TENDENCIAS DE RESULTADOS" icon={<ChartIcon />} unlocked={unlocked} />
          <div className="stats-trends">
            {[
              { label: "Gana local", tone: "cyan" },
              { label: "Empate", tone: "gold" },
              { label: "Gana visitante", tone: "rose" },
            ].map((trend) => (
              <div className={`stats-trend stats-trend--${trend.tone}`} key={trend.label}>
                <span>{trend.label}</span>
                <strong>0%</strong>
                <div aria-hidden="true">
                  {Array.from({ length: 9 }).map((_, index) => (
                    <i key={index} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p>{moduleFoot}</p>
        </article>

        <article className="stats-module stats-module--picks" id="elegidas">
          <ModuleHeader title="PREDICCIONES MÁS ELEGIDAS" icon={<StarIcon />} unlocked={unlocked} />
          <div className="stats-picks">
            {[1, 2, 3, 4].map((pos) => (
              <div className="stats-pick" key={pos}>
                <span>{pos}</span>
                <strong>???</strong>
                <i aria-hidden="true" />
                <small>0%</small>
              </div>
            ))}
          </div>
          <p>{moduleFoot}</p>
        </article>

        <article className="stats-module stats-module--map" id="lone-wolf">
          <ModuleHeader title="MAPA LONE WOLF" icon={<MapIcon />} unlocked={unlocked} />
          <div className="stats-map" aria-label="Mapa Lone Wolf con cero cazadores activos">
            {[
              ["12%", "36%"],
              ["24%", "58%"],
              ["42%", "30%"],
              ["58%", "54%"],
              ["72%", "28%"],
              ["84%", "62%"],
            ].map(([left, top]) => (
              <span key={`${left}-${top}`} style={{ left, top }} />
            ))}
            <div className="stats-map__core">
              <strong>0</strong>
              <small>CAZADORES ACTIVOS</small>
            </div>
          </div>
          <p>{moduleFoot}</p>
        </article>

        <article className="stats-module stats-module--cartons" id="cartones">
          <ModuleHeader title="ESTADO DE CARTONES" icon={<ShieldIcon />} unlocked={unlocked} />
          <div className="stats-cartons">
            <div
              className="stats-donut"
              style={{ "--confirmed": `${(confirmedCartons / TOTAL_CARTONS) * 100}%` } as CSSProperties}
            >
              <strong>{confirmedCartons}</strong>
              <small>DE {TOTAL_CARTONS} CARTONES CONFIRMADOS</small>
            </div>
            <dl>
              <div>
                <dt>Confirmados</dt>
                <dd>{confirmedCartons}</dd>
              </div>
              <div>
                <dt>Pendientes</dt>
                <dd>{pendingCartons}</dd>
              </div>
              <div>
                <dt>Bloqueados</dt>
                <dd>{lockedCartons}</dd>
              </div>
            </dl>
          </div>
          <p>
            {confirmedCartons} de {TOTAL_CARTONS} cartones confirmados.
          </p>
        </article>
      </div>

      <footer className="stats-bottom-strip">
        <ShieldIcon />
        <strong>TUS DATOS, TU VENTAJA</strong>
        <span>
          Las estadísticas se habilitan únicamente después de confirmar tu cartón. Así mantenemos
          la competencia justa hasta el final.
        </span>
        <div aria-hidden="true">
          <ChartIcon />
          <LockIcon />
          <MapIcon />
        </div>
      </footer>
    </section>
  );
}
