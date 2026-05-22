# Mapa Maestro Proyecto Astro - Actualizado V1

Mapa operativo corto del estado actual del proyecto tras el hardcopy Cloud Design y la eliminacion del SVG fallback de la copa.

## Resumen tecnico

- App: Astro 5 + React islands + CSS puro.
- Persistencia: Zustand + LocalStorage (`secplan2026::*`).
- Build: estatico con adapter Vercel.
- Estado funcional: build OK, tests de scoring OK.
- Rama local: `main`, con commits locales aun no pusheados.
- Principio actual: mantener imagenes/backgrounds conseguidos y mejorar layout sin tocar reglas de negocio.

## Rutas principales

| Ruta | Entrada | Estado actual |
|---|---|---|
| `/` | `HomeView.astro` | Hero con fondo AVIF, stats, ticker y copa 3D. Sin SVG fallback. |
| `/personaje` | `CharacterView.astro` | Seleccion arcade con protagonista grande y grilla de 14 fotos reales. |
| `/predicciones` | `PredictionsView.astro` | Wizard por grupos, progreso por bloques, partidos con marcador rapido y sidecar de estado. |
| `/reglas` | `RulesView.astro` | Tablero tutorial de 5 cards + detalles colapsables. |
| `/estadisticas` | `StatsView.astro` | Data Center con tabs visuales, gate anti-copia y paneles de comunidad/ranking. |
| `/admin` | `AdminView.astro` | Gate admin + dashboard con sidebar, solicitudes, herramientas y preview usuario. |
| `/partido-fecha` | `MatchDayView.astro` | Hero VS + countdown + key player + footer con foto real del estadio del proximo partido. Sin 3D. |
| `/equipos` | `EquiposView.astro` | Album de equipos con assets optimizados. |
| `/ranking` | `RankingView.astro` | Ruta interna/compatibilidad; ranking vive tambien en Estadisticas. |

## Arquitectura visual por seccion

### Inicio

Archivos clave:

- `src/components/views/HomeView.astro`
- `src/components/intro/TrophyIntro.astro`
- `src/components/intro/TrophySceneSafe.tsx`
- `src/components/intro/TrophyScene.tsx`
- `src/styles/views/home.css`

Estado:

- El trofeo es solo 3D procedural con React Three Fiber.
- `TrophyFallback.tsx` fue eliminado.
- Si WebGL no esta disponible, `TrophySceneSafe` retorna `null`; el hero queda con fondo, glow y layout.
- El fondo `/backgrounds/inicio.avif` se mantiene.

### Jugador

Archivos clave:

- `CharacterSelectIsland.tsx`
- `CharacterScreenIsland.tsx`
- `src/data/secplan/participants.ts`
- `src/data/secplan/characterStats.ts`
- `src/styles/views/predicciones.css`

Estado:

- Usa fotos reales nuevas desde `/players/*.png` (originales espectaculares en `PLAYERS/` raiz, copiadas a `public/players/`).
- Layout: protagonista grande + grilla compacta.
- Mantiene `selectCharacter`, `participantId`, `characterId` e `isLocked`.

### Predicciones

Archivos clave:

- `PredictionWizardIsland.tsx`
- `ProgressBlocks.tsx`
- `GroupNavigator.tsx`
- `GroupWinnersPicker.tsx`
- `ReviewPredictions.tsx`
- `src/stores/predictionStore.ts`
- `src/styles/views/predicciones.css`

Estado:

- Logica de predicciones intacta: 72 partidos, grupos A-L, marcadores, random, sugerido, clasificados, confirmar/bloquear.
- Visual: progreso superior, navegacion A-L, lista de partidos, sidecar de estado/checklist.
- Al confirmar, redirige a `/estadisticas`.

### Estadisticas

Archivos clave:

- `StatsView.astro`
- `StatsLockGate.tsx`
- `DataCenterIsland.tsx`
- `OtherPredictionsTable.tsx`
- `RankingIsland.tsx`
- `src/styles/views/estadisticas.css`

Estado:

- Es la seccion madre para "Ver otros".
- Mantiene gate anti-copia: si el usuario no bloqueo su carton, no ve datos sensibles.
- Layout Cloud: tabs, bloque "Tu carton vs comunidad", bloque de estado bloqueado.

### Admin

Archivos clave:

- `AdminGateIsland.tsx`
- `AdminPanelIsland.tsx`
- `ResetRequestsPanel.tsx`
- `ApiSyncStatus.tsx`
- `ResultsManager.tsx`
- `ExportDataPanel.tsx`
- `src/stores/resetRequestStore.ts`
- `src/styles/views/admin.css`

Estado:

- Dashboard con sidebar, bandeja principal y preview de solicitud.
- Mantiene gate por password.
- Las solicitudes de desbloqueo se almacenan en LocalStorage.

### Partido de la fecha

Archivos clave:

- `src/components/views/MatchDayView.astro`
- `src/components/match-day/MatchDayHero.astro`
- `src/components/match-day/StadiumPanel.astro`
- `src/components/match-day/KeyPlayerPanel.astro`
- `src/components/match-day/CountdownIsland.tsx`
- `src/data/worldcup/stadiums.ts` (`getStadiumImagePath`)
- `src/styles/views/partido-fecha.css`

Estado:

- Hero VS (equipos + key players) arriba, grid countdown + narrativa al medio.
- Ya **no hay 3D**: `StadiumScene.tsx` quedo huerfano y se removio del flujo.
- `StadiumPanel` ahora pinta la foto real del estadio del proximo partido como background (`public/stadiums/<venueId>.jpg`) con overlay vertical oscuro para legibilidad del texto.
- Sin silueta CSS de cancha/luces: ese ruido se elimino para no competir con la foto.

### Reglas

Archivos clave:

- `RulesView.astro`
- `RulesBoard.astro`
- `ScoringTable.astro`
- `LoneWolfExplainer.astro`
- `src/styles/views/reglas.css`

Estado:

- Primera pantalla como tutorial arcade.
- Detalles de puntaje y Lone Wolf quedan disponibles en bloque colapsable.

## Datos y assets

- Backgrounds servidos: `public/backgrounds/*.avif`
- Fotos jugadores: `public/players/*.png` (espectaculares, fuente en `PLAYERS/` raiz)
- Footers estadios: `public/stadiums/*.jpg` (fuente en `stadiums_footers/` raiz, mapeo `venueId.toLowerCase().jpg`)
- Banderas: `public/flags/*.png`
- Equipos optimizados: `public/assets/equipos/optimized/*`
- Fixture oficial: `src/data/worldcup/matches.ts` y JSON fuente en raiz.
- Participantes: `src/data/secplan/participants.ts`

No tocar directamente assets optimizados si se puede regenerar por script.

## Stores y persistencia

LocalStorage:

- `secplan2026::predictions`
- `secplan2026::character`
- `secplan2026::audio`
- `secplan2026::reset-requests`

Regla: no cambiar shape del store sin migracion explicita. El flujo actual depende de `isLocked`, `confirmedAt`, `participantId`, `characterId`, `predictions` y `groupPredictions`.

## Riesgos conocidos

- `PredictionWizardIsland.tsx` sigue siendo el componente mas delicado: tocar con cuidado.
- `predicciones.css` concentra estilos de `/personaje` y `/predicciones`.
- La copa ya no tiene fallback visual. Si WebGL falla, no aparece copa.
- `MAPA_MAESTRO_PROYECTO_ASTRO.md` original puede quedar mas largo y menos actualizado que este V1 corto.
- Si falta una foto en `public/stadiums/<venueId>.jpg`, el footer de `/partido-fecha` queda con background-color de respaldo (`#050810`) + el overlay oscuro: legible pero sin imagen. Solucion: agregar la imagen con el nombre correcto.
- Hay commits locales pendientes de push.

## Validacion rapida recomendada

```bash
pnpm build
pnpm test
pnpm dev
```

Revisar en navegador:

- `/` debe mostrar solo copa 3D, sin silueta SVG atras.
- `/personaje` debe mostrar protagonista + grilla.
- `/predicciones` debe permitir editar marcadores y navegar grupos.
- `/estadisticas` debe respetar bloqueo/desbloqueo.
- `/admin` debe mostrar dashboard al desbloquear sesion.

## Ultimos commits utiles

- `5335e22 remove trophy svg fallback`
- `c4a357a implement cloud visual layout pass`
- `2d1ae49 checkpoint cloud hardcopy current state`

