/**
 * F07 — Fallback SVG dorado para el trofeo del hero.
 *
 * Se monta cuando:
 *   - Three.js no carga (red, WebGL deshabilitado, GPU bloqueada)
 *   - El ErrorBoundary de TrophySceneSafe atrapa una excepción
 *   - El navegador prefiere movimiento reducido (`prefers-reduced-motion`)
 *
 * Es una copa arcade ORIGINAL, no réplica del trofeo oficial FIFA.
 * Misma sensación premium, cero riesgo de marca.
 */

import type { CSSProperties } from "react";

interface Props {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export default function TrophyFallback({ size = 420, className, style }: Props) {
  return (
    <div
      className={className ? `trophy-fallback ${className}` : "trophy-fallback"}
      style={style}
      role="img"
      aria-label="Copa Polla Mundialera SECPLAN 2026"
    >
      <svg
        viewBox="0 0 200 280"
        width={size}
        height={(size * 280) / 200}
        style={{ display: "block", margin: "0 auto" }}
      >
        <defs>
          <linearGradient id="cupGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff4c2" />
            <stop offset=".4" stopColor="#ffd166" />
            <stop offset="1" stopColor="#9c7314" />
          </linearGradient>
          <linearGradient id="cupSide" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a570d" />
            <stop offset=".5" stopColor="#ffe082" />
            <stop offset="1" stopColor="#7a570d" />
          </linearGradient>
          <radialGradient id="cupGlow" cx=".5" cy=".4" r=".6">
            <stop offset="0" stopColor="#fff" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="100" cy="110" r="100" fill="url(#cupGlow)" opacity=".6">
          <animate attributeName="opacity" values=".5;.85;.5" dur="3.6s" repeatCount="indefinite" />
        </circle>

        <path d="M40 60 Q5 75 25 130 Q40 135 50 110" fill="none" stroke="url(#cupSide)" strokeWidth="9" strokeLinecap="round" />
        <path d="M160 60 Q195 75 175 130 Q160 135 150 110" fill="none" stroke="url(#cupSide)" strokeWidth="9" strokeLinecap="round" />

        <path d="M50 40 H150 L142 150 Q100 175 58 150 Z" fill="url(#cupGold)" stroke="#5a3f08" strokeWidth="2" />
        <rect x="44" y="32" width="112" height="14" rx="3" fill="url(#cupGold)" stroke="#5a3f08" strokeWidth="2" />

        <circle cx="100" cy="90" r="22" fill="#5a3f08" />
        <polygon
          points="100,72 105,86 120,86 108,95 113,108 100,100 87,108 92,95 80,86 95,86"
          fill="#ffe082"
        />

        <path d="M85 150 H115 L110 175 H90 Z" fill="url(#cupGold)" stroke="#5a3f08" strokeWidth="2" />
        <rect x="65" y="175" width="70" height="14" rx="3" fill="url(#cupGold)" stroke="#5a3f08" strokeWidth="2" />
        <rect x="55" y="189" width="90" height="18" rx="4" fill="url(#cupGold)" stroke="#5a3f08" strokeWidth="2" />
        <rect x="45" y="207" width="110" height="22" rx="4" fill="#3d2a07" stroke="#5a3f08" strokeWidth="2" />
        <text
          x="100"
          y="223"
          textAnchor="middle"
          fontFamily="Bebas Neue, sans-serif"
          fontSize="14"
          fill="#ffd166"
          letterSpacing="1"
        >
          MUNDIAL 2026
        </text>

        <path d="M70 50 Q80 100 78 145" stroke="#fff" strokeWidth="3" opacity=".7" fill="none" strokeLinecap="round" />
      </svg>

      <style>{`
        .trophy-fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          filter: drop-shadow(0 30px 60px rgba(255, 209, 102, 0.35));
        }
        @media (prefers-reduced-motion: no-preference) {
          .trophy-fallback svg {
            animation: trophyFloat 4.8s ease-in-out infinite;
          }
        }
        @keyframes trophyFloat {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50%      { transform: translateY(-12px) rotate(1deg); }
        }
      `}</style>
    </div>
  );
}
