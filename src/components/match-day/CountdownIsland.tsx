import { useEffect, useState } from "react";

interface Props {
  kickoffISO: string;
  variant?: "default" | "integrated";
}

function diffParts(target: number) {
  const now = Date.now();
  let s = Math.max(0, Math.floor((target - now) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600);  s -= h * 3600;
  const m = Math.floor(s / 60);    s -= m * 60;
  return { d, h, m, s };
}

export default function CountdownIsland({ kickoffISO, variant = "default" }: Props) {
  const target = new Date(kickoffISO).getTime();
  const [parts, setParts] = useState(() => diffParts(target));

  useEffect(() => {
    const id = setInterval(() => setParts(diffParts(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const className =
    variant === "integrated" ? "countdown countdown--integrated" : "countdown";

  return (
    <div className={className}>
      {[
        { label: "DÍAS", value: parts.d },
        { label: "HRS", value: parts.h },
        { label: "MIN", value: parts.m },
        { label: "SEG", value: parts.s },
      ].map((p) => (
        <div key={p.label} className="countdown__cell">
          <div className="countdown__value-wrap">
            <div key={p.value} className="countdown__value">
              {p.value.toString().padStart(2, "0")}
            </div>
          </div>
          <div className="countdown__label">{p.label}</div>
        </div>
      ))}
      {variant === "default" && (
        <style>{`
          .countdown {
            display: flex;
            gap: var(--sp-3);
            justify-content: center;
            padding: var(--sp-4) 0;
          }
          .countdown__cell {
            text-align: center;
            min-width: 80px;
            padding: var(--sp-3);
            background: rgba(0, 0, 0, 0.4);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: var(--r-md);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
            transition: border-color var(--dur-base) var(--ease-out);
          }
          .countdown__cell:hover {
            border-color: rgba(255, 209, 102, 0.45);
          }
          .countdown__value-wrap {
            position: relative;
            height: 2.6rem;
            overflow: hidden;
            line-height: 1;
          }
          .countdown__value {
            font-family: var(--font-display);
            font-size: var(--fs-2xl);
            color: white;
            letter-spacing: var(--ls-wide);
            animation: countdown-flip 360ms var(--ease-out);
          }
          @keyframes countdown-flip {
            from { transform: translateY(-100%); opacity: 0; filter: blur(4px); }
            to { transform: translateY(0); opacity: 1; filter: blur(0); }
          }
          .countdown__label {
            font-family: var(--font-mono);
            font-size: var(--fs-xs);
            letter-spacing: var(--ls-mega);
            color: rgba(255, 232, 235, 0.55);
            margin-top: 4px;
          }
          @media (prefers-reduced-motion: reduce) {
            .countdown__value { animation: none; }
          }
        `}</style>
      )}
    </div>
  );
}
