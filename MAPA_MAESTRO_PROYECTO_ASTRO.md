# MAPA MAESTRO DEL PROYECTO ASTRO

> Radiografía técnica del proyecto **Polla Mundialera SECPLAN 2026**.
> Generado automáticamente como referencia obligatoria antes de cualquier modificación.
> Objetivo: gastar menos tokens, tocar menos archivos, equivocarse menos.

---

## Última actualización del mapa

- **Fecha:** 2026-05-20 (revisión post-WOW)
- **Versión/carpeta analizada:** `polla v13` (commit `f98f5cd` snapshot + aplicación de `polla_repo/CHANGES.md`).
- **Estado:** mapa actualizado tras aplicar la "Revisión WOW" de Claude Design.
- **Cambios detectados desde mapa anterior:**
  - **Editados:** TopBar (8 entradas, sin "Ver otros"), Stats/Rules/MatchDay views, predictionStore (+`unlockForEdit`), TrophyIntro, MatchDayHero/Stadium/KeyPlayer, CharacterSelectIsland, PredictionWizardIsland, AdminPanelIsland, CSS reglas y partido-fecha, motion scripts.
  - **Archivos nuevos:** `ResetRequestsPanel`, `RequestUnlockModal`, `ProgressBlocks`, `StatsLockGate`, `RulesBoard`, `TrophyFallback`, `TrophySceneSafe`, `resetRequestStore`, `keyPlayers`.
  - **Huérfanos pendientes de limpieza:** `CharacterCard.astro`, `CharacterSheet.astro`, `PredictionLockNotice.astro`, `RankingGate.astro` (ya no se importan).
- **Archivos clave para releer si la estructura cambia:** `src/pages/`, `src/components/views/`, `src/components/layout/TopBar.astro`, `src/data/equipos.ts`.

---

## 1. Resumen ejecutivo del proyecto

- **Nombre:** `polla-mundialera-secplan-2026` (v0.1.0, privado, hobby + laboratorio técnico).
- **Tipo:** Sitio **Astro por pantallas** (NO landing scroll). Cada sección es una ruta autónoma con identidad visual propia.
- **Tipo Astro:** **Astro + React** (islands). 5.x estático con adapter Vercel.
- **Propósito:** Polla del Mundial 2026 con 14 amigos (SECPLAN). El usuario predice 72 partidos de fase de grupos + 1° y 2° de los 12 grupos. Anti-copia: nadie ve predicciones ajenas hasta confirmar las propias.
- **Estado por sección:** Inicio + Predicciones + Equipos están full; Reglas, Estadísticas, Partido-Fecha, Ranking, Admin están en distintos grados de implementación con esqueletos animados.
- **Persistencia actual:** LocalStorage con Zustand persist (`secplan2026::*`). Supabase preparado pero no conectado.

---

## 2. Tecnologías detectadas

| Capa | Tech | Versión |
|---|---|---|
| Framework base | Astro | ^5.1.1 (`output: "static"`) |
| Adapter | @astrojs/vercel | ^8.1.0 (`imageService: true`) |
| Islands | React 18 + @astrojs/react | ^18.3.1 / ^4.2.1 |
| Animación 2D | GSAP (core, sin plugins de pago) | ^3.12.5 |
| Animación 3D | Three.js + @react-three/fiber + @react-three/drei | 0.170 / 8.17 / 9.115 |
| Confetti | canvas-confetti | ^1.9.3 |
| Audio | Howler.js | ^2.2.4 |
| Lottie (preparado, no usado aún) | lottie-web | ^5.12.2 |
| Scroll suave | Lenis | ^1.1.18 |
| Estado | Zustand + persist | ^5.0.2 |
| Validación | Zod | ^3.23.8 |
| Backend (stubs) | @supabase/supabase-js | ^2.46.1 |
| IDs | nanoid | ^5.0.9 |
| Estilos | CSS puro (sin Tailwind/SCSS) | — |
| Tipos | TypeScript strict | ^5.7.2 |
| Tests | Vitest (scoring engine) + Playwright (preparado) | ^2.1.8 / ^1.49.1 |
| Linter | ESLint + eslint-plugin-astro + eslint-plugin-react | 9.x |
| Formatter | Prettier + prettier-plugin-astro | 3.4 / 0.14 |
| Imágenes | Sharp (devDep, usado por `scripts/prepare-team-assets.mjs`) | ^0.33.5 |
| Package manager | pnpm (`pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`) | — |
| Node | `>=18.20.0` | — |

**Integraciones Astro activas:** `react()` solamente.
**Vite SSR no-external:** `three`, `@react-three/fiber`, `@react-three/drei` (necesario para que las islands 3D se hidraten correctamente).

---

## 3. Scripts disponibles

```bash
pnpm install               # instalar dependencias
pnpm dev / pnpm start      # astro dev (puerto 4321, host expuesto)
pnpm build                 # astro build → .vercel/output
pnpm preview               # servir build local
pnpm test                  # vitest (scoringEngine)
pnpm test:watch            # vitest --watch
pnpm test:e2e              # playwright (no hay specs aún)
pnpm lint                  # eslint en src/**/*.{ts,tsx,astro}
pnpm format                # prettier --write
pnpm assets:teams          # node scripts/prepare-team-assets.mjs (optimiza imágenes de equipos a webp/png)
```

---

## 4. Estructura general de carpetas

```txt
polla v13/
├── src/
│   ├── pages/              # 9 rutas .astro
│   ├── layouts/            # MainLayout + GameLayout
│   ├── components/         # ~60 componentes (.astro + .tsx)
│   │   ├── layout/         # TopBar, AppShell, PageTransition, SectionFrame
│   │   ├── views/          # 9 contenedores (HomeView, EquiposView, ...)
│   │   ├── common/         # Button, CTAButton, GlassCard, Modal, Toast, MuteToggle, FlagRibbon, Badge
│   │   ├── intro/          # TrophyIntro + TrophyScene (Three) + ArcadeStartPanel
│   │   ├── character-select/ # CharacterCard, CharacterSheet, CharacterScreen/Select Island, ConfirmModal
│   │   ├── equipos/        # TeamCard, TeamGrid, TeamDetailPanel, TeamMotionFrame
│   │   ├── predictions/    # PredictionWizardIsland (566L) + AutoFill/GroupNavigator/Picker/Review/Row + LockNotice
│   │   ├── rules/          # RulesCard, ScoringTable, LoneWolfExplainer
│   │   ├── stats/          # DataCenter/AutoFillExplanation/OddsProbability/CommunityTrend
│   │   ├── match-day/      # MatchDayHero, TeamVsTeamCard, StadiumPanel, KeyPlayerPanel, StadiumScene(Three), Countdown
│   │   ├── ranking/        # RankingGate, RankingIsland, PodiumScene(Three), OtherPredictionsTable, ScoreBreakdownCard
│   │   └── admin/          # AdminGateIsland (99L), AdminPanelIsland, ApiSyncStatus, ExportDataPanel, ResultsManager
│   ├── data/               # equipos.ts + JSON + worldcup/ + secplan/ + odds/ + rules/
│   ├── features/           # Lógica pura: scoring, auth-gate, autofill, predictions, ranking, realtime
│   ├── services/           # backend/, storage/, api/
│   ├── stores/             # Zustand: predictionStore, characterStore, audioStore, uiStore
│   ├── lib/                # three/ (trophyMaterial, stadiumGeometry) + audio/ (soundBank)
│   ├── styles/             # global.css, tokens.css, layout.css, typography.css + views/*.css (8 archivos)
│   ├── scripts/            # pageTransitions.ts + commonMotion.ts + equiposCard3D.ts + views/*Motion.ts (7)
│   └── env.d.ts
│
├── public/                 # Assets servidos
│   ├── flags/              # 48 banderas .png (códigos 3 letras: ARG, BRA, MEX...)
│   ├── players/            # 14 fotos jpg de participantes SECPLAN
│   ├── backgrounds/        # 7 .avif (uno por sección)
│   ├── assets/equipos/optimized/  # 144 archivos (png + webp + webp@2x para 48 equipos)
│   ├── assets/equipos/asset-report.json
│   └── favicon.svg
│
├── ESTADIUMS/              # 12 .avif RAW de estadios (NO se sirven, material crudo)
├── PLAYERS/                # 14 .png RAW de personajes SECPLAN (NO se sirven; optimizados a public/players/*.jpg)
├── banderas_paises/        # 48 .png RAW con nombres en español (NO se sirven; optimizadas a public/flags/*.png con código)
├── backgrounds_usuario/    # 7 .avif RAW por sección (NO se sirven; copiados a public/backgrounds)
├── jugadores_equipos/      # 48 .png RAW de jugadores estrella (NO se sirven todavía)
│
├── scripts/
│   └── prepare-team-assets.mjs    # pipeline sharp → public/assets/equipos/optimized
│
├── astro.config.mjs
├── tsconfig.json           # paths alias @components, @data, @features, @stores, @styles, @scripts, @lib, @assets
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── .prettierrc / .npmrc / .gitignore / .env.example
├── README.md
├── equipos_mundial_2026_info.json          # COPIA de src/data — fuente original
├── polla_secplan_fixture_fase_grupos_mundial_2026.json # Fixture oficial 72 partidos
├── COMANDO_MAPA_MAESTRO_ASTRO_TOKEN_EFICIENTE.md       # este protocolo
├── INSTRUCCION_ASTRO_POLLA_MUNDIALERA_SECPLAN_2026_V2_NO_SCROLL.md
├── ajuste_seccion_equipos_album_sidebar.md
├── comando_unificar_ver_otros_estadisticas_polla_mundialera.md
├── instruccion_reorden_header_polla_mundialera.md
└── menu_arcade_seleccion_personaje.md
```

---

## 5. Páginas y rutas

Todas las páginas usan `MainLayout` y delegan en un `*View.astro`. No hay rutas dinámicas.

| Ruta pública | Archivo | Layout | `section=` | Componentes principales | Datos / assets relacionados |
|---|---|---|---|---|---|
| `/` | `src/pages/index.astro` | MainLayout | `home` | `HomeView` → `TrophyIntro` (3D) + ticker | `TEAMS` (24 primeros), `/flags/*.png` |
| `/equipos` | `src/pages/equipos.astro` | MainLayout | `equipos` | `EquiposView` → `TeamGrid` + `TeamDetailPanel` | `src/data/equipos.ts` + `/assets/equipos/optimized/*` |
| `/personaje` | `src/pages/personaje.astro` | MainLayout | `predicciones` (sí, comparte) | `CharacterView` → `CharacterScreenIsland` (React) | `PARTICIPANTS_MOCK`, `/players/*.jpg`, `CHARACTER_STATS` |
| `/predicciones` | `src/pages/predicciones.astro` | MainLayout | `predicciones` | `PredictionsView` → `PredictionWizardIsland` (React, 566L) | `MATCHES`, `GROUPS`, `mockOdds`, `predictionStore` |
| `/reglas` | `src/pages/reglas.astro` | MainLayout | `reglas` | `RulesView` → `RulesCard` + `ScoringTable` + `LoneWolfExplainer` | `SCORING_RULES`, textos quemados |
| `/estadisticas` | `src/pages/estadisticas.astro` | MainLayout | `estadisticas` | `StatsView` → `AutoFillExplanation` + `DataCenterIsland` | `mockOdds`, `oddsSnapshots` |
| `/partido-fecha` | `src/pages/partido-fecha.astro` | MainLayout | `partido-fecha` | `MatchDayView` → Hero + Countdown + StadiumPanel + KeyPlayer + StadiumScene (3D) | `getFeaturedMatch()`, `STADIUMS`, `TEAM_INFO` |
| `/ranking` | `src/pages/ranking.astro` | MainLayout | `ranking` | `RankingView` → `PodiumScene` (3D) + `RankingIsland` | `predictionStore`, `rankingEngine`. **⚠ Ruta interna**: tras la Revisión WOW ya NO aparece en el header. El contenido (podio + tabla otros + ranking) se renderiza también dentro de `/estadisticas` vía `StatsLockGate`. Se mantiene viva para compatibilidad de enlaces. |
| `/admin` | `src/pages/admin.astro` | MainLayout | `admin` | `AdminView` → `AdminGateIsland` (React, 99L) | export JSON, results manager, sync mock |

**`GameLayout.astro`** es un alias actual del MainLayout — reservado para futuras experiencias fullscreen (no se usa).

---

## 6. Layouts

| Layout | Función | Usado por | Importa | Observaciones |
|---|---|---|---|---|
| `src/layouts/MainLayout.astro` | Shell global de la app. Carga `global.css`, monta `TopBar` + `AppShell`, dispara `initPageTransitions` y `initCommonMotion` al boot. | TODAS las páginas (9) | `@styles/global.css`, `TopBar`, `AppShell`, `@scripts/pageTransitions`, `@scripts/commonMotion` | Define `<html lang="es" data-section={section}>` — el `data-section` es el switch global para tematizar cada vista. |
| `src/layouts/GameLayout.astro` | Wrapper que reenvía a MainLayout. Pensado para modo fullscreen futuro (wizard aislado, etc.). | Nadie actualmente | `MainLayout` | Si lo modificas, asegúrate de no romper MainLayout. |

---

## 7. Componentes

### 7.1 layout/ (estructurales globales)

| Componente | Ruta | Tipo | Función | Riesgo |
|---|---|---|---|---|
| `TopBar.astro` (260L) | `src/components/layout/TopBar.astro` | Astro | Header persistente con `NAV_ITEMS` (9 entradas), responsive con menú mobile (max-width 960), estilos scoped + script vanilla para toggle. El item "Ver otros" tiene `locked: true`. | **ALTO** — global, define la navegación entera |
| `AppShell.astro` | `src/components/layout/AppShell.astro` | Astro | Define `--section-accent` por `data-section` en CSS. | **ALTO** — global |
| `PageTransition.astro` | — | Astro | Slot/contenedor con id `#page-transition` (lo usa GSAP). | Bajo |
| `SectionFrame.astro` | — | Astro | Marco de sección reutilizable. | Bajo |

### 7.2 views/ (contenedores de sección — 9 archivos)

Cada `*View.astro` importa su propia CSS, sus componentes y dispara su `*Motion.ts`. Son los puntos de entrada por sección.

| View | Líneas | Importa CSS | Motion script | Islands React |
|---|---|---|---|---|
| `HomeView.astro` | 90 | `home.css` | `homeMotion` | `TrophyIntro` (3D) |
| `EquiposView.astro` | 35 | `equipos.css` | `equiposMotion` | — (todo es Astro) |
| `CharacterView.astro` | 27 | `predicciones.css` | `prediccionesMotion` | `CharacterScreenIsland` |
| `PredictionsView.astro` | 27 | `predicciones.css` | `prediccionesMotion` | `PredictionWizardIsland` |
| `RulesView.astro` | 53 | `reglas.css` | `reglasMotion` | — |
| `StatsView.astro` | 59 | `estadisticas.css` | `estadisticasMotion` | `DataCenterIsland` |
| `MatchDayView.astro` | 36 | `partido-fecha.css` | `partidoFechaMotion` | `CountdownIsland`, `StadiumScene` |
| `RankingView.astro` | 21 | `ranking.css` | `rankingMotion` | `RankingIsland`, `PodiumScene` |
| `AdminView.astro` | 19 | `admin.css` | `adminMotion` | `AdminGateIsland` |

### 7.3 Componentes por sección (resumido)

| Sección | Carpeta | Archivos clave |
|---|---|---|
| Intro / Home | `components/intro/` | `TrophyIntro.astro` (wrapper minimal), **`TrophySceneSafe.tsx` 🆕** (lazy + ErrorBoundary + reduced-motion + WebGL detection), **`TrophyFallback.tsx` 🆕** (SVG dorado original), `TrophyScene.tsx` (R3F, 127L), `ArcadeStartPanel.astro` |
| Equipos (álbum) | `components/equipos/` | `TeamCard.astro` (68L), `TeamGrid.astro`, `TeamDetailPanel.astro` (100L), `TeamMotionFrame.astro` (73L) |
| Selección personaje | `components/character-select/` | `CharacterSelectIsland.tsx` (rediseñado: 5 columnas, glow lateral, sin velos negros, idle animation), `CharacterScreenIsland.tsx`, `CharacterConfirmModal.tsx`. ⚠ Huérfanos sin importadores: `CharacterCard.astro`, `CharacterSheet.astro` |
| Predicciones (wizard) | `components/predictions/` | `PredictionWizardIsland.tsx` (**566L** ⚠ — ahora con redirect a `/estadisticas` al confirmar + lock-notice inline + `RequestUnlockModal`), **`ProgressBlocks.tsx` 🆕** (barra 5 bloques: 01 Grupos · 02 Clasificados · 03/04 V2 · 05 Confirmar), **`RequestUnlockModal.tsx` 🆕** (solicitar desbloqueo al admin), `AutoFillControls.tsx`, `GroupNavigator.tsx`, `GroupWinnersPicker.tsx`, `MatchPredictionRow.tsx`, `ReviewPredictions.tsx`. ⚠ Huérfano: `PredictionLockNotice.astro` |
| Reglas | `components/rules/` | **`RulesBoard.astro` 🆕** (tablero arcade de 5 cards con stagger animation — protagonista de la vista), `RulesCard.astro`, `ScoringTable.astro`, `LoneWolfExplainer.astro` (estos 3 últimos en `<details>` colapsable legacy) |
| Estadísticas | `components/stats/` | **`StatsLockGate.tsx` 🆕** (gate anti-copia de sección madre — wraps todo el contenido sensible), `DataCenterIsland.tsx`, `AutoFillExplanation.astro`, `OddsProbabilityPanel.tsx`, `CommunityTrendChart.tsx`. **Importa también desde `@components/ranking/`**: `OtherPredictionsTable` y `RankingIsland` (consumido bajo el gate). |
| Partido fecha | `components/match-day/` | `MatchDayHero.astro` (rediseñado: composición VS con jugadores clave de cada lado), `StadiumPanel.astro` (footer cinematográfico), `KeyPlayerPanel.astro` (narrativa + DTs), `StadiumScene.tsx` (R3F, complemento pequeño), `CountdownIsland.tsx`, `TeamVsTeamCard.astro` (legacy, sin importadores en MatchDayView) |
| Ranking | `components/ranking/` | `RankingIsland.tsx`, `PodiumScene.tsx` (R3F), `OtherPredictionsTable.tsx`, `ScoreBreakdownCard.tsx`. ⚠ Huérfano: `RankingGate.astro` |
| Admin | `components/admin/` | **`ResetRequestsPanel.tsx` 🆕** (bandeja de solicitudes de desbloqueo — sale primero en el panel), `AdminGateIsland.tsx` (99L), `AdminPanelIsland.tsx`, `ApiSyncStatus.tsx`, `ExportDataPanel.tsx`, `ResultsManager.tsx` |
| Comunes | `components/common/` | `Button.astro`, `CTAButton.astro`, `Badge.astro`, `GlassCard.astro`, `FlagRibbon.astro`, `Modal.tsx`, `Toast.tsx`, `MuteToggle.tsx` |

**Riesgo de modificar:**
- **ALTO:** `TopBar.astro`, `AppShell.astro`, `MainLayout.astro`, `pageTransitions.ts`, `tokens.css`, `predictionStore.ts`, `scoringEngine.ts`.
- **MEDIO:** Componentes islands grandes (`PredictionWizardIsland`, `CharacterSelectIsland`, `AdminGateIsland`), `equipos.css` (1095L), `predicciones.css` (1226L).
- **BAJO:** Cards, badges, helpers de cada sección individual.

---

## 8. Secciones visibles del sitio

### Sección: Inicio (`/`)
- **Archivo principal:** `src/components/views/HomeView.astro`
- **Componentes:** `TrophyIntro` (wrapper) → `TrophyScene.tsx` (R3F)
- **Textos principales:** "POLLA MUNDIALERA SECPLAN 2026", eyebrow "SECPLAN · 2026", subtítulo "El Mundial es solo una excusa..." (quemado en el JSX). Stats 48/12/72/16 (quemados).
- **CTAs:** "Jugar" → `/predicciones`, "Ver reglas" → `/reglas`.
- **Imágenes/assets:** `/flags/*.png` (24 banderas en ticker), trofeo 3D generado.
- **Animaciones:** `homeMotion.ts` (151L) — letras una por una, eyebrow, subtítulo, CTA bounce + pulso, trofeo flotando, ticker scroll.
- **Estilos:** `src/styles/views/home.css` (398L).
- **Datos:** `TEAMS.slice(0, 24)` de `@data/worldcup/teams`.
- **Archivos recomendados para modificar el HERO:** `HomeView.astro` (estructura/texto) → `home.css` (estética) → `homeMotion.ts` (animación).
- **Evitar:** `TopBar`, `MainLayout`, `tokens.css`.

### Sección: Equipos / Álbum (`/equipos`)
- **Archivo principal:** `EquiposView.astro`
- **Componentes:** `TeamGrid.astro` → `TeamCard.astro` (×48 agrupados A-L) + `TeamDetailPanel.astro` (panel sidebar)
- **Textos:** "El Album", subtítulo de selecciones, datos del `equipos_mundial_2026_info.json` por equipo (título, info secundaria, tags, formación).
- **Imágenes:** `public/assets/equipos/optimized/{slug}.{png,webp,webp@2x}` — 48 equipos × 3 archivos = 144.
- **Animaciones:** `equiposMotion.ts` (**293L** ⚠ — animación más larga del proyecto), `equiposCard3D.ts` (92L) — efecto 3D tilt en cards.
- **Estilos:** `src/styles/views/equipos.css` (**1095L** ⚠).
- **Datos:** `src/data/equipos.ts` (213L) que lee `src/data/equipos_mundial_2026_info.json` (926L).
- **Archivos recomendados:** `TeamCard.astro` para layout de card, `equipos_mundial_2026_info.json` para contenido por equipo, `equipos.css` para estética.

### Sección: Jugador / Selección de personaje (`/personaje`)
- **Archivo principal:** `CharacterView.astro`
- **Componentes:** `CharacterScreenIsland.tsx` → `CharacterSelectIsland.tsx` (420L) → `CharacterCard.astro` + `CharacterConfirmModal.tsx`
- **Datos:** `PARTICIPANTS_MOCK` en `secplan/participants.ts` (14 personajes reales: Carlos, Chelo, Daniel, Eric, Gonzalo, Humberto, Isaias, Luis, Luis Renato, Marcos, Narigon, Pancho, Ratinha, Tanke). `CHARACTER_STATS` (speed/power/luck/vision).
- **Imágenes:** `/players/*.jpg` (14 archivos).
- **Estilo:** `src/styles/views/predicciones.css` (compartido con wizard).
- **Animación:** `prediccionesMotion.ts`.

### Sección: Predicciones / Wizard (`/predicciones`)
- **Archivo principal:** `PredictionsView.astro`
- **Componente core:** `PredictionWizardIsland.tsx` (**566L** ⚠ — el archivo más grande del proyecto).
- **Sub-componentes:** `GroupNavigator`, `GroupWinnersPicker`, `MatchPredictionRow`, `AutoFillControls`, `ReviewPredictions`, `PredictionLockNotice.astro`.
- **Estado:** `src/stores/predictionStore.ts` (Zustand persist en localStorage namespace `secplan2026::*`).
- **Lógica:** `features/predictions/`, `features/autofill/` (random + probability desde cuotas), `features/scoring/`, `features/auth-gate/`.
- **Datos:** `MATCHES` (72), `GROUPS` (A-L), `mockOdds`, `oddsSnapshots`.
- **Estilo:** `src/styles/views/predicciones.css` (**1226L** ⚠ — el CSS más grande).
- **Animación:** `prediccionesMotion.ts`.

### Sección: Reglas (`/reglas`)
- **Archivo principal:** `RulesView.astro` (textos quemados en el JSX).
- **Componentes:** `RulesCard.astro`, `ScoringTable.astro`, `LoneWolfExplainer.astro`.
- **Datos:** `src/data/rules/scoringRules.ts` (5 reglas: exact/trend/lone-wolf/group-first/group-second), `src/data/rules/achievements.ts`.
- **Estilo:** `src/styles/views/reglas.css` (144L).
- **Animación:** `reglasMotion.ts` (19L).
- **IMPORTANTE:** Lone Wolf SUSTITUYE al exacto (5 pts), no se suma. Codificado en `scoringEngine.ts` y testeado en `scoring.test.ts`.

### Sección: Estadísticas / Data center (`/estadisticas`)
- **Archivo principal:** `StatsView.astro` (textos amigables quemados).
- **Componentes:** `AutoFillExplanation.astro`, `DataCenterIsland.tsx` (11L wrapper), `OddsProbabilityPanel.tsx` (58L), `CommunityTrendChart.tsx`.
- **Datos:** `src/data/odds/mockOdds.ts` (69L), `oddsSnapshots.ts`.
- **Lógica:** `features/autofill/oddsToProbability.ts`.
- **Estilo:** `src/styles/views/estadisticas.css` (299L).

### Sección: Partido de la fecha (`/partido-fecha`)
- **Archivo principal:** `MatchDayView.astro`.
- **Componentes:** `MatchDayHero.astro`, `TeamVsTeamCard.astro`, `StadiumPanel.astro`, `KeyPlayerPanel.astro`, `CountdownIsland.tsx`, `StadiumScene.tsx` (R3F).
- **Datos:** `getFeaturedMatch()` → primer partido `scheduled` en `MATCHES`. `STADIUMS` (16). `TEAM_INFO`.
- **3D:** `src/lib/three/stadiumGeometry.ts`.
- **Estilo:** `src/styles/views/partido-fecha.css` (102L).
- **Animación:** `partidoFechaMotion.ts` (32L).

### Sección: Ranking / Ver otros (`/ranking`)
- **Archivo principal:** `RankingView.astro`.
- **Componentes:** `PodiumScene.tsx` (R3F), `RankingIsland.tsx`, `RankingGate.astro`, `OtherPredictionsTable.tsx`, `ScoreBreakdownCard.tsx`.
- **Lógica:** `features/ranking/rankingEngine.ts` + `auth-gate/visibilityRules.ts` (gate anti-copia).
- **Estilo:** `src/styles/views/ranking.css` (168L).
- **NAV:** marcado como `locked: true` en TopBar — visible hasta que `confirmAll()` corra en el store.

### Sección: Admin (`/admin`)
- **Archivo principal:** `AdminView.astro`.
- **Componentes:** `AdminGateIsland.tsx` (99L) → `AdminPanelIsland.tsx` → `ApiSyncStatus`, `ExportDataPanel`, `ResultsManager`.
- **Estilo:** `src/styles/views/admin.css` (225L).
- **Servicios:** todo `src/services/` (storage, backend, api).

---

## 9. Assets e imágenes

### 9.1 Servidos por Astro (`public/`)

| Asset | Ruta pública | Tipo | Cantidad | Uso | Observaciones |
|---|---|---|---|---|---|
| Banderas | `/flags/{ID3}.png` | PNG | 48 | `FlagRibbon.astro`, ticker HomeView, `TeamCard` (indirecto) | IDs en 3 letras (`ARG`, `BRA`, `MEX`...) — vienen de `TEAMS.id`. |
| Participantes | `/players/{slug}.jpg` | JPG | 14 | `PARTICIPANTS_MOCK.imagePath` → CharacterCard | Slugs lowercase: carlos, chelo, daniel, ratinha, tanke, narigon... |
| Backgrounds | `/backgrounds/{seccion}.avif` | AVIF | 7 | Fondos por vista (referenciados desde CSS) | inicio/predicciones/reglas/estadisticas/partido-fecha/ranking/admin |
| Equipos optimizados | `/assets/equipos/optimized/{slug}.{png,webp,webp@2x}` | PNG+WebP | 144 (48×3) | `TeamCard` vía `team.image / imageRetina / fallbackImage` | Generados por `pnpm assets:teams`. |
| Reporte | `/assets/equipos/asset-report.json` | JSON | 1 | log del pipeline | No tocar manualmente. |
| Favicon | `/favicon.svg` | SVG | 1 | `<link rel="icon">` en MainLayout | — |

### 9.2 RAW en la raíz del proyecto (NO se sirven)

> Material crudo, fuente de los assets optimizados. Si actualizas un equipo, debes editar la fuente RAW y re-correr `pnpm assets:teams`.

| Carpeta | Contenido | Cantidad | ¿Se sirve? | Destino procesado |
|---|---|---|---|---|
| `ESTADIUMS/` | Fotos `.avif` de estadios Mundial 2026 | 12 | **NO** | No hay pipeline aún — pendiente integrar a `StadiumPanel`. |
| `PLAYERS/` | `.png` de personajes SECPLAN (CARLOS, CHELO, daniel, ...) | 14 | **NO** | Manual → `public/players/*.jpg`. |
| `banderas_paises/` | `.png` con nombres en español (Argentina.png, Brasil.png...) | 48 | **NO** | Manual → `public/flags/{COD}.png`. |
| `backgrounds_usuario/` | `.avif` numerados por sección (01_incio...07_admin) | 7 | **NO** | Manual → `public/backgrounds/{seccion}.avif`. |
| `jugadores_equipos/` | `.png` de jugadores estrella por país | 48 | **NO** | Pendiente — no consumido aún por la UI. |

**Modelos 3D:** No hay archivos GLB/GLTF físicos. Todo el 3D es **geometría procedural** generada en TS:
- `src/lib/three/trophyMaterial.ts` — copa del Home.
- `src/lib/three/stadiumGeometry.ts` — estadio del Partido Fecha.
- `TrophyScene.tsx`, `StadiumScene.tsx`, `PodiumScene.tsx` (R3F).

**Sonidos:** No hay archivos `.mp3/.wav`. `src/lib/audio/soundBank.ts` define el bank; Howler.js está instalado pero el `MuteToggle` opera sobre un sistema mute con stores. **Pendiente:** subir samples reales.

**Lottie:** instalado pero sin `.json` activos.

---

## 10. Textos y datos

| Archivo | Ruta | Qué contiene | Secciones que lo usan | Riesgo de edición |
|---|---|---|---|---|
| `equipos_mundial_2026_info.json` | `src/data/` (y copia en raíz) | 48 selecciones con `titulo`, `informacion_secundaria/terciaria`, `especial.tipo/fortaleza/riesgo/tags/tono_visual`, `formaciones`. **Fuente de verdad de la sección Equipos.** | Equipos | **MEDIO** — si cambias schema rompes `equipos.ts`. |
| `polla_secplan_fixture_fase_grupos_mundial_2026.json` | raíz | Fixture oficial 72 partidos (fechas, lugares, equipos por grupo). | Predicciones, MatchDay (vía `officialFixture.ts`) | **ALTO** — fuente de los IDs de partidos. |
| `worldcup/teams.ts` | `src/data/worldcup/` | 48 equipos con `id`, `name`, `shortName`, `jsonName` (matching con fixture), `flagEmoji`, `confederation`, `fifaRank`, `isHost`. | TODAS | **ALTO** |
| `worldcup/groups.ts` | `src/data/worldcup/` | Mapeo GROUPS A-L → 4 teamIds. Construido desde el fixture. | Predicciones, Equipos | ALTO |
| `worldcup/matches.ts` | `src/data/worldcup/` | `MATCHES[]` + `getFeaturedMatch()`. Derivado del fixture oficial. | MatchDay, Predicciones | ALTO |
| `worldcup/officialFixture.ts` | `src/data/worldcup/` | Lectura del JSON crudo + helpers (id, group code, venue). | matches/groups | ALTO |
| `worldcup/stadiums.ts` | `src/data/worldcup/` | 16 estadios con id/nombre/ciudad/país/aforo. | MatchDay, 3D | MEDIO |
| `worldcup/schedule.ts` | `src/data/worldcup/` | 7 hitos del calendario (inaugural, fin grupos, ro32...). | Posiblemente Stats/Home | BAJO |
| `worldcup/teamInfo.ts` | `src/data/worldcup/` | `TEAM_INFO` (coach, jugadores clave, alineación, estilo por confederación). **TODOS los valores son "Por confirmar"** salvo el estilo. | MatchDay → `KeyPlayerPanel` | BAJO |
| `worldcup/matchInsights.ts` | `src/data/worldcup/` | Insights por partido. | MatchDay | BAJO |
| **`worldcup/keyPlayers.ts` 🆕** | `src/data/worldcup/` | 33 selecciones con 3 jugadores clave c/u (nombre + rol POR/DEF/MED/DEL). Equipos sin entry caen al fallback "Figura por confirmar". | MatchDay (`MatchDayHero` consume `getKeyPlayers(teamId)`) | BAJO |
| `secplan/participants.ts` | `src/data/secplan/` | 14 participantes reales con alias, color, characterId, imagen. | Character select | **ALTO** — base del juego. |
| `secplan/characterStats.ts` | `src/data/secplan/` | Stats RPG (speed/power/luck/vision) por characterId. | Character card | BAJO |
| `secplan/aliases.ts` | `src/data/secplan/` | 6 alias antiguos (c1-c6) — ⚠ **probablemente obsoleto** (los aliases reales viven en `participants.ts`). | — | Bajo, candidato a eliminar |
| `odds/mockOdds.ts` | `src/data/odds/` | Cuotas mock por partido. | Predicciones (autofill probabilístico) + Stats | MEDIO |
| `odds/oddsSnapshots.ts` | `src/data/odds/` | Snapshots históricos de cuotas. | Stats | BAJO |
| `rules/scoringRules.ts` | `src/data/rules/` | 5 reglas de puntaje (exact 3, trend 1, lone-wolf 5, group-first 1, group-second 3). | Reglas, Scoring | ALTO |
| `rules/achievements.ts` | `src/data/rules/` | Logros (pendiente de uso). | — | BAJO |

**Textos quemados:** Sí — los headers y subtítulos de cada vista están en JSX/Astro directo (`HomeView.astro`, `EquiposView.astro`, `RulesView.astro`, `StatsView.astro`). Para cambiar copy, hay que editar el `.astro` correspondiente.

---

## 11. Estilos y sistema visual

### 11.1 Tokens globales

| Archivo | Ruta | Función | Afecta a | Riesgo |
|---|---|---|---|---|
| `tokens.css` | `src/styles/` (175L) | Variables CSS: tipografía (Bebas, Inter, JetBrains, Press Start 2P), tamaños fluidos `clamp()`, paleta por sección (`--home-*`, `--pred-*`, etc.), spacing, radios, sombras, easings sincronizados con GSAP, z-index, layout (topbar 68px, content-max 1280). Modo reducido de movimiento. | **TODO** | **MUY ALTO** — tocar con cuidado quirúrgico. |
| `global.css` | `src/styles/` (119L) | Importa tokens + typography + layout. Reset, scroll-behavior smooth, overflow-x hidden, background base. | TODO | ALTO |
| `typography.css` | `src/styles/` (82L) | Defaults de fuentes y headings. | TODO | MEDIO |
| `layout.css` | `src/styles/` (181L) | Helpers de layout global. | TODO | MEDIO |

### 11.2 Estilos por vista (8 archivos)

| Archivo | Líneas | Sección | Riesgo |
|---|---|---|---|
| `views/home.css` | 398 | Inicio | MEDIO |
| `views/equipos.css` | **1095** ⚠ | Equipos | ALTO (mucho que mantener) |
| `views/predicciones.css` | **1226** ⚠ | Predicciones + Character select | ALTO |
| `views/estadisticas.css` | 299 | Estadísticas | MEDIO |
| `views/partido-fecha.css` | 102 | Partido Fecha | BAJO |
| `views/reglas.css` | 144 | Reglas | BAJO |
| `views/ranking.css` | 168 | Ranking | BAJO |
| `views/admin.css` | 225 | Admin | BAJO |

### 11.3 Sistema de tematización

- `<html data-section="home|equipos|predicciones|...">` se inyecta desde `MainLayout`.
- `AppShell.astro` mapea `data-section` → `--section-accent` (la variable usada por TopBar, transiciones GSAP y micro-elementos).
- Cada vista define un wrapper `.view-{seccion}` con `data-section` que aplica su paleta local.

### 11.4 Patrones detectados

- **CSS por componente:** uso de `<style>` scoped en `.astro` cuando es muy local (ej. TopBar tiene 200L de CSS interno).
- **Estilos inline:** mínimos (algunos en MatchDay para `grid-template-columns`).
- **Animaciones CSS:** sí — keyframes `brand-spin`, `link-pulse` en TopBar; resto en GSAP.

---

## 12. Animaciones

| Script | Ruta | Librería/Técnica | Sección | Qué hace | Riesgo |
|---|---|---|---|---|---|
| `pageTransitions.ts` | `src/scripts/` (122L) | GSAP timeline | TODAS | Intercepta clicks internos y hace exit/enter transition con fade + slide + blur. Bootstrap desde `MainLayout`. | **ALTO** |
| `commonMotion.ts` | `src/scripts/` (25L) | GSAP | TODAS | Hover universal en `.interactive` (y: -3). | BAJO |
| `equiposCard3D.ts` | `src/scripts/` (92L) | Math/CSS transforms | Equipos | Efecto 3D tilt en hover sobre `TeamCard`. | MEDIO |
| `homeMotion.ts` | `src/scripts/views/` (151L) | GSAP | Inicio | Letras una por una, eyebrow, subtítulo, CTA bounce + pulso, trofeo flotando, ticker. | MEDIO |
| `equiposMotion.ts` | `src/scripts/views/` (**293L** ⚠) | GSAP | Equipos | Entrada por grupo + cards con stagger. Animación más larga del proyecto. | MEDIO |
| `prediccionesMotion.ts` | `src/scripts/views/` (40L) | GSAP | Predicciones + Personaje | Header + wizard entrance. | BAJO |
| `reglasMotion.ts` | `src/scripts/views/` (19L) | GSAP | Reglas | Entrada de cards. | BAJO |
| `estadisticasMotion.ts` | `src/scripts/views/` (17L) | GSAP | Estadísticas | Entrada de strip + paneles. | BAJO |
| `partidoFechaMotion.ts` | `src/scripts/views/` (32L) | GSAP | Partido Fecha | Hero + countdown. | BAJO |
| `rankingMotion.ts` | `src/scripts/views/` (29L) | GSAP | Ranking | Podio + tabla. | BAJO |
| `adminMotion.ts` | `src/scripts/views/` (17L) | GSAP | Admin | Entrada panel. | BAJO |

**Animaciones 3D (React Three Fiber):**
- Trofeo girando — `TrophyScene.tsx` (127L) + `trophyMaterial.ts`.
- Estadio — `StadiumScene.tsx` (58L) + `stadiumGeometry.ts`.
- Podio 3D — `PodiumScene.tsx` (48L).

**Confetti:** `canvas-confetti` disparado al confirmar predicciones (en `PredictionWizardIsland.tsx`).

**Brand-spin / link-pulse:** keyframes CSS en `TopBar.astro` (logo girando y link activo pulsando).

---

## 13. Navegación y CTAs

| Elemento | Archivo | Destino | Tipo | Observación |
|---|---|---|---|---|
| Logo ⚽ + "SECPLAN 2026" | `TopBar.astro` | `/` | Anchor con scale hover | Brand persistente |
| TopBar NAV (**8 links**) | `TopBar.astro` | `/`, `/equipos`, `/reglas`, `/personaje`, `/predicciones`, `/partido-fecha`, `/estadisticas`, `/admin` | Anchors con `data-section-link` | **⚠ Cambio WOW:** "Ver otros" (`/ranking`) sale del nav. Ahora **`/estadisticas` tiene `locked: true`** (badge dorado) — el ranking + predicciones ajenas viven dentro de Estadísticas bajo `StatsLockGate`. La ruta `/ranking` sigue funcionando como URL directa para compatibilidad. |
| Toggle menú mobile | `TopBar.astro` (`#topbar-mobile-toggle`) | — | Botón hamburguesa | Solo visible <960px, abre el nav vertical |
| CTA "Jugar" | `HomeView.astro` (`.view-home__cta`) | `/predicciones` | Anchor primario | El más prominente del site |
| CTA secundario "Ver reglas" | `HomeView.astro` | `/reglas` | Anchor secundario | — |
| Click en TeamCard | `TeamCard.astro` | (abre `TeamDetailPanel`) | `role="button"` con `data-team-id` | Detalle modal-like |
| `pageTransitions.ts` | global | — | Intercepta todos los links internos | Es lo que da continuidad GSAP entre rutas |

---

## 14. Formularios, estado y lógica

### 14.1 Stores Zustand

| Store | Archivo | Persiste | Función |
|---|---|---|---|
| `predictionStore` | `src/stores/predictionStore.ts` (canónico — todos los islands lo importan) | localStorage `secplan2026::predictions` | Predicciones por partido, 1°/2° por grupo, `confirmedAt`, `isLocked`. **🆕 expone `unlockForEdit()`** que el admin invoca tras aprobar una solicitud para liberar el cartón sin borrar predicciones |
| **`resetRequestStore` 🆕** | `src/stores/resetRequestStore.ts` | localStorage `secplan2026::reset-requests` | Cola de solicitudes de desbloqueo (`pendiente` / `aprobada` / `rechazada`). Bitácora completa con timestamps. Usuario → `submit()`, admin → `approve()` / `reject()` |
| `characterStore` | `src/stores/characterStore.ts` | localStorage | Personaje seleccionado |
| `audioStore` | `src/stores/audioStore.ts` | localStorage | Mute toggle, volúmenes |
| `uiStore` | `src/stores/uiStore.ts` | — / localStorage | Estado de UI (modals, toasts vía `pushToast`, ...) |

> ⚠ **Atención:** `predictionStore` aparece duplicado en `stores/` y en `features/predictions/`. El canónico es `@stores/predictionStore` (todos los importadores reales lo usan). El de `features/predictions/` es legacy — pendiente eliminar.

### 14.2 Lógica pura (`src/features/`)

| Carpeta | Archivos | Función |
|---|---|---|
| `scoring/` | `scoringEngine.ts`, `scoringTypes.ts`, `loneWolf.ts`, `scoring.test.ts` (12 tests vitest) | Cálculo de puntos. Lone Wolf sustituye. **NO TOCAR sin correr tests.** |
| `auth-gate/` | `confirmationGate.ts`, `visibilityRules.ts` | Anti-copia. `canViewRanking`, `canViewOtherPredictions`, etc. |
| `autofill/` | `randomAutofill.ts`, `probabilityAutofill.ts`, `oddsToProbability.ts` | 🎲 Random + 📊 Estadística para el wizard. |
| `predictions/` | `predictionStore.ts`, `predictionValidation.ts`, `predictionLock.ts` | Lock + validación. |
| `ranking/` | `rankingEngine.ts`, `rankingTypes.ts` | Cálculo del ranking final. |
| `realtime/` | `realtimeClient.ts`, `mockRealtimeClient.ts`, `supabaseRealtimeClient.ts` | Stubs para realtime futuro. |

### 14.3 Servicios (`src/services/`)

| Carpeta | Archivos | Función |
|---|---|---|
| `backend/` | `backendMode.ts`, `mockBackend.ts`, `supabaseClient.ts` | Switch entre mock y Supabase (env var `PUBLIC_BACKEND_MODE`). |
| `storage/` | `localStorageService.ts`, `syncQueue.ts` | Lectura/escritura tolerante + cola de sync. |
| `api/` | `fixtureProvider.ts`, `resultsProvider.ts`, `oddsProvider.ts`, `normalizedMatchData.ts` | Providers para datos externos (mock hoy). |

### 14.4 Lógica de admin

| Componente | Estado | Datos que modifica | Riesgo |
|---|---|---|---|
| `AdminGateIsland.tsx` (99L) | Gate por contraseña (sospecho hardcoded — revisar) | desbloquea panel | ALTO |
| **`ResetRequestsPanel.tsx` 🆕** | `resetRequestStore` | Aprueba/rechaza solicitudes de desbloqueo (llama `approve` / `reject`). Lista filtrable por estado, bitácora persistida | ALTO — afecta cartones de usuarios |
| `AdminPanelIsland.tsx` | — | Container que monta `ResetRequestsPanel` arriba + grid de paneles `ApiSyncStatus`/`ResultsManager`/`ExportDataPanel` | BAJO |
| `ExportDataPanel.tsx` (48L) | — | exporta state completo a JSON | BAJO |
| `ResultsManager.tsx` (10L) | sube resultados oficiales | scoringEngine | ALTO si conectado |
| `ApiSyncStatus.tsx` | mock | — | BAJO |

---

## 15. Mapa rápido: qué tocar según el cambio que quiero hacer

| Quiero cambiar | Primero revisar | Luego revisar | Evitar tocar |
|---|---|---|---|
| **Hero del Inicio (textos)** | `src/components/views/HomeView.astro` | `src/styles/views/home.css` | TopBar, tokens, MainLayout |
| **Animación del Home** | `src/scripts/views/homeMotion.ts` | `home.css` | `pageTransitions.ts` |
| **Trofeo 3D** | `src/components/intro/TrophyScene.tsx` | `src/lib/three/trophyMaterial.ts` | otras vistas |
| **Trofeo fallback (SVG/reduced-motion/sin WebGL)** | `src/components/intro/TrophyFallback.tsx` | `TrophySceneSafe.tsx` (gating) | `TrophyScene.tsx` |
| **Wrapper de seguridad del trofeo (ErrorBoundary)** | `src/components/intro/TrophySceneSafe.tsx` | `TrophyIntro.astro` | `pageTransitions.ts` |
| **Cards de Equipos** | `src/components/equipos/TeamCard.astro` | `src/styles/views/equipos.css`, `src/data/equipos.ts` | `TopBar`, layout |
| **Datos de un equipo (texto/tags)** | `src/data/equipos_mundial_2026_info.json` | `src/data/equipos.ts` (si cambias schema) | otros JSON |
| **Imágenes de equipos** | `public/assets/equipos/optimized/` (regenerar con `pnpm assets:teams`) | `scripts/prepare-team-assets.mjs` | tocar directo los WebP sin regenerar |
| **Selección de personaje** | `src/components/character-select/CharacterSelectIsland.tsx` | `src/data/secplan/participants.ts`, `public/players/` | tokens.css |
| **Lista de participantes SECPLAN** | `src/data/secplan/participants.ts` | `public/players/*.jpg` | `aliases.ts` (obsoleto) |
| **Wizard predicciones** | `src/components/predictions/PredictionWizardIsland.tsx` (566L) | sub-componentes en la misma carpeta + `predictionStore` | `scoringEngine.ts` |
| **Barra de progreso del wizard (5 bloques)** | `src/components/predictions/ProgressBlocks.tsx` | `predictionStore` (filledCount, groupPredictions) | `pageTransitions.ts` |
| **Solicitar desbloqueo (vista usuario)** | `src/components/predictions/RequestUnlockModal.tsx` | `resetRequestStore` + `predictionStore.unlockForEdit` + `useUIStore.pushToast` | TopBar |
| **Bandeja admin de solicitudes** | `src/components/admin/ResetRequestsPanel.tsx` | `resetRequestStore.{approve,reject}` | `AdminGateIsland` |
| **Gate Estadísticas (sección madre)** | `src/components/stats/StatsLockGate.tsx` | `predictionStore` (isLocked + confirmedAt + filledCount) | tokens.css |
| **Tablero arcade Reglas** | `src/components/rules/RulesBoard.astro` | `SCORING_RULES` en `@data/rules/scoringRules.ts` | otras vistas |
| **Reglas de puntaje** | `src/data/rules/scoringRules.ts` | `src/features/scoring/scoringEngine.ts` + tests `scoring.test.ts` | UI sin correr tests |
| **Textos de Reglas** | `src/components/views/RulesView.astro` | `RulesCard.astro` | `scoringRules.ts` (es código) |
| **Cuotas / autofill estadístico** | `src/data/odds/mockOdds.ts` | `features/autofill/oddsToProbability.ts` | scoringEngine |
| **Animación de la copa / 3D** | `src/components/intro/TrophyScene.tsx`, `src/lib/three/*` | shaders en `trophyMaterial.ts` | otras vistas |
| **Botón CTA** | `src/components/common/CTAButton.astro` / `Button.astro` | `tokens.css` (solo si cambias paleta) | predictionStore |
| **Menú mobile** | `src/components/layout/TopBar.astro` (script + CSS @media <960) | `tokens.css` (`--topbar-h`) | JSON de datos |
| **Logo y branding** | `src/components/layout/TopBar.astro` (`.topbar__brand`) | `tokens.css` colors | otras vistas |
| **Estadios / partido fecha** | `src/components/views/MatchDayView.astro` | `src/data/worldcup/stadiums.ts`, `StadiumScene.tsx`, `stadiumGeometry.ts` | scoringEngine |
| **Ranking podio** | `src/components/ranking/PodiumScene.tsx` | `RankingIsland.tsx`, `rankingEngine.ts` | tokens.css |
| **Anti-copia (gate)** | `src/features/auth-gate/visibilityRules.ts` | `confirmationGate.ts`, `predictionStore` (`isLocked`) | tokens.css |
| **Transición entre páginas** | `src/scripts/pageTransitions.ts` | `MainLayout.astro` (boot) | TopBar |
| **Paleta de una sección** | `src/styles/tokens.css` (`--{section}-*`) | `AppShell.astro` (mapeo) | views.css individuales |
| **Fondos por sección** | `public/backgrounds/{seccion}.avif` + `src/styles/views/{seccion}.css` | — | otros assets |
| **Admin / export JSON** | `src/components/admin/ExportDataPanel.tsx` | `AdminGateIsland.tsx` | services/backend |

---

## 16. Riesgos técnicos detectados

### A. Archivos demasiado grandes (>400 líneas)

- **Riesgo:** `src/components/predictions/PredictionWizardIsland.tsx` (566L).
  **Consecuencia:** Un solo componente concentra wizard, autofill, validación, lock, navegación. Difícil de modificar quirúrgicamente.
  **Recomendación:** Antes de tocarlo, leer estado y handlers. Considerar extraer sub-hooks en V2.

- **Riesgo:** `src/components/character-select/CharacterSelectIsland.tsx` (420L).
  **Consecuencia:** Misma situación.
  **Recomendación:** Igual que el anterior.

- **Riesgo:** `src/styles/views/predicciones.css` (1226L) + `equipos.css` (1095L).
  **Consecuencia:** CSS gigante por vista. Cambios estéticos requieren leer todo para evitar regresiones.
  **Recomendación:** Buscar por bloque (`.view-predicciones__...`) antes de editar.

- **Riesgo:** `src/scripts/views/equiposMotion.ts` (293L).
  **Consecuencia:** Animación más larga, con timeline compleja por grupo.
  **Recomendación:** Cambios incrementales con `defaults` controlados.

### B. Carpetas RAW duplicadas en la raíz

- **Riesgo:** Existen `ESTADIUMS/`, `PLAYERS/`, `banderas_paises/`, `backgrounds_usuario/`, `jugadores_equipos/` con material crudo que no se sirve.
  **Consecuencia:** Inflan el repo, confusión sobre cuál es la fuente vigente (especialmente banderas: español vs código 3 letras), `jugadores_equipos/` ni siquiera está integrado.
  **Recomendación:** No editar imágenes directamente en `public/` sin actualizar la fuente RAW. Documentar el pipeline. Considerar mover RAW a `assets-raw/` o fuera del repo.

### C. Archivo de datos duplicado

- **Riesgo:** `equipos_mundial_2026_info.json` existe en **raíz** Y en `src/data/`.
  **Consecuencia:** Una de las dos copias está desactualizada. `src/data/equipos.ts` importa la copia interna.
  **Recomendación:** Eliminar la de raíz o convertirla en symlink/single source.

### D. Stores potencialmente duplicados

- **Riesgo:** `predictionStore.ts` aparece en `src/stores/` y `src/features/predictions/`.
  **Consecuencia:** Riesgo de drift entre lógica y store.
  **Recomendación:** Verificar cuál es importado realmente (`grep "predictionStore"`), eliminar el otro o documentarlo.

### E. Datos legacy en `secplan/aliases.ts`

- **Riesgo:** `ALIASES` (6 entradas c1-c6) parece pre-dato de los 14 participantes reales.
  **Consecuencia:** Confusión sobre el origen del alias mostrado.
  **Recomendación:** Verificar si alguien lo importa; si no, eliminar.

### F. Textos quemados en vistas

- **Riesgo:** Subtítulos, eyebrows, copys de Home/Equipos/Reglas/Stats están dentro del JSX `.astro`.
  **Consecuencia:** Cambio de copy = edit de código.
  **Recomendación:** Si se quiere i18n o edición vía datos, mover a `src/data/copy/` por sección.

### G. Falta de tests fuera de scoring

- **Riesgo:** Solo `scoring.test.ts` (12 tests). Sin tests para autofill, ranking, gate.
  **Consecuencia:** Modificaciones en wizard/autofill pueden romper sin alarma.
  **Recomendación:** Cubrir al menos `randomAutofill`, `probabilityAutofill`, `visibilityRules`.

### H. Modelos/sonidos no presentes

- **Riesgo:** `lottie-web` y `howler` instalados, sin assets reales (`.json`/`.mp3`).
  **Consecuencia:** Bundles cargan librerías que no se usan en producción.
  **Recomendación:** Diferir imports (`optimizeDeps.include` ya está) o remover hasta tener assets.

### I. Admin gate

- **Riesgo:** `AdminGateIsland.tsx` (99L) probablemente tiene contraseña client-side.
  **Consecuencia:** No es seguro para datos sensibles. Acceptable para mock, no para Supabase real.
  **Recomendación:** Cuando se conecte Supabase, mover gate a backend (RLS o función).

---

## 17. Protocolo para futuras modificaciones

1. **Leer primero este mapa** (`MAPA_MAESTRO_PROYECTO_ASTRO.md`).
2. **Buscar la sección correspondiente** en §15 ("Mapa rápido").
3. **Leer SOLO los archivos marcados como relevantes** (evitar leer el proyecto entero).
4. **Confirmar dependencias antes de modificar** (¿quién importa este archivo? `grep`).
5. **Modificar el mínimo número de archivos** — preferir cambio puntual a refactor.
6. **No tocar `tokens.css`, `MainLayout.astro`, `TopBar.astro`, `pageTransitions.ts`** salvo que sea estrictamente necesario.
7. **Antes de tocar `scoringEngine.ts`** → correr `pnpm test`.
8. **Antes de tocar assets de equipos** → regenerar con `pnpm assets:teams` (no editar `optimized/` a mano).
9. **Reportar exactamente** qué archivos se modificaron y si hay riesgo de romper otra sección.
10. **No repetir lectura completa del proyecto** salvo que la estructura del árbol cambie sustancialmente. Re-leer este mapa primero.

---

## 18. Pendientes de revisión manual

Cosas que detecté pero que conviene que un humano confirme antes de actuar:

- [ ] **🆕 Huérfanos tras revisión WOW (sin importadores, listos para limpiar):**
  - `src/components/character-select/CharacterCard.astro`
  - `src/components/character-select/CharacterSheet.astro`
  - `src/components/predictions/PredictionLockNotice.astro` (el nuevo wizard inlinea el lock-notice como JSX)
  - `src/components/ranking/RankingGate.astro`
  - `src/components/match-day/TeamVsTeamCard.astro` (no se importa desde el nuevo `MatchDayView`)
- [ ] **🆕 Confirmar limpieza eventual de `polla_repo/`** (carpeta-fuente del ZIP "Revisión WOW"). Ya está ignorada por `.gitignore`. Puede borrarse local cuando se valide en navegador.
- [ ] **🆕 Bloques 03 (Llaves) y 04 (Campeón) en `ProgressBlocks`** quedan locked hasta V2 (cruces de octavos + campeón final).
- [ ] **Duplicidad de `predictionStore`** entre `src/stores/` (canónico, todos importan de aquí) y `src/features/predictions/` (legacy). Eliminar la versión legacy.
- [ ] **`equipos_mundial_2026_info.json` duplicado** entre raíz y `src/data/`. Definir fuente única.
- [ ] **`src/data/secplan/aliases.ts`** parece obsoleto. ¿Eliminar?
- [ ] **`jugadores_equipos/` (48 PNG)** sin integración a la UI. Ahora que existe `keyPlayers.ts` con nombres curados, evaluar si las imágenes complementan el `MatchDayHero` (avatares en vez de role-only).
- [ ] **`ESTADIUMS/` (12 AVIF) + `stadiums_footers/`** sin integración. El nuevo `StadiumPanel` usa silueta CSS pura — evaluar si las fotos reales aportan.
- [ ] **`GameLayout.astro`** no se usa. ¿Mantener o borrar?
- [ ] **Sonidos**: Howler instalado pero sin samples. ¿Tener un sound bank real o quitar la dep?
- [ ] **Lottie**: instalado sin uso.
- [ ] **Markdowns sueltos en la raíz** (`ajuste_seccion_equipos_album_sidebar.md`, `instruccion_reorden_header_polla_mundialera.md`, etc.) — comandos antiguos. Considerar mover a `docs/` o eliminar los ya aplicados.
- [ ] **Tests**: ampliar cobertura más allá de `scoring`. En particular el nuevo flujo `resetRequestStore` + `unlockForEdit` merece tests.
- [ ] **Texto quemado en views**: evaluar mover copy a archivos de datos.

---

## 19. Glosario de archivos críticos

> Los archivos que SIEMPRE deben revisarse antes de modificar y NUNCA tocarse sin razón clara.

| Archivo | Por qué es crítico |
|---|---|
| `src/layouts/MainLayout.astro` | Shell global; toca todas las páginas. |
| `src/components/layout/TopBar.astro` | Navegación global + estilos scoped grandes. |
| `src/components/layout/AppShell.astro` | Mapea `data-section` → paleta accent. |
| `src/styles/tokens.css` | Variables CSS de TODO el sistema visual. |
| `src/styles/global.css` | Reset + imports. |
| `src/scripts/pageTransitions.ts` | Intercepta navegación; un bug aquí rompe el flujo entero. |
| `src/features/scoring/scoringEngine.ts` | Lógica de puntaje. Tests obligatorios. |
| `src/features/auth-gate/visibilityRules.ts` + `confirmationGate.ts` | El corazón del anti-copia. |
| `src/stores/predictionStore.ts` | Persistencia + lock de predicciones. Expone `unlockForEdit()` para el flujo de reset. |
| `src/stores/resetRequestStore.ts` | Cola de solicitudes de desbloqueo. Las decisiones del admin se persisten aquí — el cliente del usuario observa el estado y desbloquea cuando ve `aprobada`. |
| `src/data/worldcup/teams.ts` | 48 equipos — base de IDs en todo el proyecto. |
| `src/data/worldcup/officialFixture.ts` + `matches.ts` + `groups.ts` | Estructura del Mundial 2026. |
| `src/data/secplan/participants.ts` | 14 amigos reales — base del juego. |
| `src/data/rules/scoringRules.ts` | Reglas de puntaje. |
| `astro.config.mjs` | Config Vite + adapter Vercel. |
| `tsconfig.json` | Path aliases @components/@data/@features/... — si cambias, hay que actualizar imports. |
| `package.json` | Scripts + deps. |

---

> **Regla de oro**: este mapa es la radiografía inicial. Para cada futura modificación: primero releer este archivo, luego entrar a los específicos. Menos tokens, menos errores, menos archivos tocados.
