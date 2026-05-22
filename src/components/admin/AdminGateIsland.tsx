import { FormEvent, useEffect, useState } from "react";
import AdminPanelIsland from "./AdminPanelIsland";
import { useAdminActivityStore } from "@stores/adminActivityStore";

const ADMIN_PASSWORD_HASH = "497b6b4803158e4fa640e159d83d02f2140a40d2aad4ea419f72861d7e9ba96a";
const SESSION_KEY = "polla-secplan-admin-unlocked-v1";

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" />
      <path d="m9 12 2 2 4-5" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10V7a5 5 0 0 1 10 0v3" />
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M12 14v3" />
    </svg>
  );
}

export default function AdminGateIsland() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const addEntry = useAdminActivityStore((state) => state.addEntry);

  useEffect(() => {
    setUnlocked(sessionStorage.getItem(SESSION_KEY) === "true");
    setReady(true);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsChecking(true);

    try {
      const candidateHash = await sha256Hex(password.trim());

      if (candidateHash !== ADMIN_PASSWORD_HASH) {
        setError("Contraseña incorrecta. Intenta nuevamente.");
        addEntry({
          type: "login",
          message: "Intento fallido de acceso admin",
          severity: "warning",
        });
        return;
      }

      sessionStorage.setItem(SESSION_KEY, "true");
      addEntry({
        type: "login",
        message: "Sesión admin iniciada",
        severity: "success",
      });
      setPassword("");
      setUnlocked(true);
    } catch {
      setError("No se pudo validar el acceso en este navegador.");
    } finally {
      setIsChecking(false);
    }
  }

  function lockAdmin() {
    sessionStorage.removeItem(SESSION_KEY);
    addEntry({
      type: "login",
      message: "Sesión admin bloqueada manualmente",
      severity: "info",
    });
    setUnlocked(false);
  }

  if (!ready) {
    return null;
  }

  if (unlocked) {
    return <AdminPanelIsland onLock={lockAdmin} />;
  }

  return (
    <section className="admin-login-shell" aria-label="Acceso restringido al panel admin">
      <form className="admin-gate" onSubmit={handleSubmit}>
        <div className="admin-gate__badge" aria-hidden="true">
          <ShieldIcon />
        </div>

        <div className="admin-gate__copy">
          <p className="admin-gate__eyebrow">Acceso restringido</p>
          <h1 className="admin-gate__title">ADMIN PANEL</h1>
          <p className="admin-gate__subtitle">
            Sistema en modo seguro. Solo el administrador puede modificar datos.
          </p>
        </div>

        <label className="admin-gate__field">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.currentTarget.value);
              if (error) setError("");
            }}
            autoComplete="current-password"
            autoFocus
          />
        </label>

        {error && <p className="admin-gate__error">{error}</p>}

        <button type="submit" className="admin-gate__submit" disabled={isChecking || password.length === 0}>
          <LockIcon />
          {isChecking ? "Validando..." : "Desbloquear"}
        </button>

        <div className="admin-gate__status">
          <span />
          Sistema privado · Polla Mundialera SECPLAN 2026
        </div>
      </form>
    </section>
  );
}
