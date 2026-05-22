# Workflow Arreglo Secciones · Polla Mundialera SECPLAN 2026 · V2

Este archivo es la **versión actualizada** del workflow anterior. Resume todo el flujo de trabajo aplicado en `polla v29` para que otro asistente pueda continuar con contexto mínimo y máxima eficiencia en tokens.

## Contexto general

- Proyecto Astro 5 + React islands + CSS puro.
- Ruta local actual: `c:\Users\pablo\Desktop\polla mundialera\polla v29`
- Mapa maestro de referencia: `MAPA_MAESTRO_PROYECTO_ASTRO_ACTUALIZACION_V2.md` (este archivo + el V2 del mapa son la fuente).
- Principios duros:
  - Mantener matriz visual existente (tokens, fonts, easings, banderas, fotos).
  - No agregar assets nuevos salvo que la comanda lo pida.
  - No tocar `predictionStore.ts` ni shape de stores Zustand.
  - No revertir cambios ajenos del working tree.
- Cierre mínimo: `CI=true pnpm build` + `CI=true pnpm test` deben pasar.

## Workflow base aplicado a cada comanda

1. Leer el mapa maestro V2.
2. Leer la comanda específica.
3. Auditar archivos reales antes de editar (no asumir).
4. Hacer plan previo con decisiones cerradas (usar `AskUserQuestion` cuando la comanda deja ambigüedad).
5. Implementar **solo** los archivos de la sección pedida.
6. Correr `CI=true pnpm build` y `CI=true pnpm test`.
7. Revisar responsive y reduced motion.
8. No revertir cambios ajenos del working tree.

> **Nota tokens**: en Windows con pnpm sin TTY hay que prefijar `CI=true` para evitar el error `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`.

---

## Estado por sección (V2)

### Home — `/`

Comanda: `COMANDA_HOME_WIREFRAME_POLLA_MUNDIALERA_SECPLAN_2026.md`

- H1 `POLLA MUNDIALERA`. CTA `JUGAR` → `/personaje`. Ruta del jugador en 3 pasos. CTAs secundarios: Equipos, Reglas, Partido de la fecha. Copa 3D + ticker conservados.
- Archivos: `HomeView.astro`, `home.css`, `homeMotion.ts`.

### Equipos — `/equipos`

Comanda: `COMANDA_EQUIPOS_WIREFRAME_ALBUM_POLLA_MUNDIALERA_SECPLAN_2026.md`

- Álbum visual compacto. Header "EL ÁLBUM" + métricas "12 grupos / 48 selecciones". Cards compactas (imagen + nombre + confederación + frase + CTA "Ver ficha"). Grupos A+B al inicio, botón "Ver más grupos" revela 2 grupos por clic. Ficha en panel lateral desktop / bottom sheet mobile.
- Archivos: `EquiposView.astro`, `TeamGrid.astro`, `TeamCard.astro`, `TeamDetailPanel.astro`, `equiposMotion.ts`, `equipos.css`.

### Reglas — `/reglas`

Comanda: `COMANDA_REGLAS_WIREFRAME_TUTORIAL_POLLA_MUNDIALERA_SECPLAN_2026.md`

- Pantalla tutorial arcade autosuficiente. Sin `<details>` ni "Tabla detallada de puntajes". 5 cards son fuente completa; card 03 destaca y contiene los puntajes. CTA dinámico: sin jugador → "ELEGIR JUGADOR" `/personaje`; con jugador → "EMPEZAR A PREDECIR" `/predicciones`.
- Sello HUD CSS puro "Domina el juego / Y gana gloria".
- Archivos: `RulesView.astro`, `RulesBoard.astro`, `reglasMotion.ts`, `reglas.css`. `RulesCard`, `ScoringTable`, `LoneWolfExplainer` huérfanos.

### Jugador — `/personaje` 🆕 (esta sesión)

Comanda: `COMANDA_JUGADOR_WIREFRAME_SELECCION_POLLA_MUNDIALERA_SECPLAN_2026.md`

- Pantalla de selección de personaje tipo arcade deportivo: foto grande del personaje a la izquierda, grilla de 14 jugadores a la derecha, CTA único dinámico, modal breve de confirmación, franja inferior con copy de identidad + aviso.

Decisiones cerradas:

- CTA único dinámico en panel izquierdo: "CONFIRMAR SELECCIÓN" (dorado) → modal → guarda y redirige a `/predicciones`. Si reentra a `/personaje` con jugador ya confirmado, el botón se convierte en "IR A PREDICCIONES" (violeta, palette rules). Franja inferior nunca duplica CTA.
- Sin banderas decorativas en el header.
- Confetti se mantiene al confirmar (efecto wow arcade ya existente en `characterMotion.ts`).

Archivos tocados:

- `src/components/character-select/CharacterSelectIsland.tsx` — reescritura controlada. Eliminados: meta "Player selected"/P08, alias/nicks, descripción, stats bars, badge "Elegido", botón continue duplicado, header roster. `CharacterConfirmModal` cableado.
- `src/components/character-select/CharacterConfirmModal.tsx` — copy comanda §8, lock de scroll, cierre Escape, clases CSS centralizadas (`.character-modal*`).
- `src/components/character-select/CharacterScreenIsland.tsx` — simplificado, sin `onConfirm` prop (la island se encarga).
- `src/components/views/CharacterView.astro` — header limpio "Elige personaje" + subtítulo "Elige tu jugador antes de entrar a la cancha" + franja inferior con SVG escudo "TU IDENTIDAD. TU POLLA. TU LEGADO." + SVG info "Una vez confirmada tu elección, no podrás cambiar de jugador.".
- `src/styles/views/predicciones.css` líneas 114–559 — reescrito bloque `/personaje` (foto 4/5 hasta 360px, glow radial player-color, nombre `font-display` grande, CTA único dorado/violeta, cards limpias foto+nombre con borde dorado pulsante). Nuevos bloques `.character-bottom*` y `.character-modal*`.
- `src/scripts/views/characterMotion.ts` — limpiado: quitado observer `.fighter-roster__header`, añadido fade-in `.character-bottom`, mantiene confetti y cross-fade del portrait.

Archivos huérfanos (no se borran, out of scope): `characterStats.ts`, `CharacterCard.astro`, `CharacterSheet.astro`.

### Predicciones — `/predicciones` 🆕 (esta sesión)

Comanda: `COMANDA_PREDICCIONES_WIREFRAME_CABINA_POLLA_MUNDIALERA_SECPLAN_2026.md`

- Convertida en **cabina simple**: jugador activo compacto + título + tabs A-L + 2 paneles (matches 68% / clasificados 28%) + footer `[Atrás] · Grupo X · N/6 partidos completos · [Guardar y seguir · Siguiente grupo (Y)]`. Un solo random violeta en el panel derecho. "Confirmar y bloquear" SOLO en `review` con modal obligatorio.

Decisiones cerradas:

- Botón `RESULTADOS RANDOM` en violeta (`--c-violet` token existente).
- Botón "Cambiar" jugador eliminado por completo. Para cambiar usar navbar → Jugador.
- Pantalla review se mantiene tal cual (no rediseñada). El "Confirmar y bloquear" vive ahí, con modal nuevo.

Archivos tocados:

- `src/components/views/PredictionsView.astro` — bajada nueva: `Completa tu cartón · 72 partidos · 12 grupos`.
- `src/components/predictions/PredictionWizardIsland.tsx` — refactor mayor (de ~670 a ~370 líneas).
  - Eliminados: `ProgressBlocks`, `SingleMatchPredictionPanel`, `MatchContextPanel`, `PredictionStatusPanel` (4 cards sidecar), `match-context-mobile` details, botón Cambiar, Random grupo / Sugerir grupo / Detalles / Guardar predicción / Autocompletar / Resultado random.
  - Nuevo layout `.view-predicciones__cabin` con topbar (avatar + LUIS + "Jugador activo" pill) + GroupNavigator + `.cabin__matches` (header con barra dorada + grupo + países + lista de partidos como filas tipo cabina) + `.cabin__qualified` (trophy icon + selectores 1°/2° + botón violeta + hint).
  - `MatchSelector` rediseñado: filas `01 | 🇲🇽 MÉXICO | [2]:[1] | SUDÁFRICA 🇿🇦 | ✓` con check verde al estar `data-filled="true"`.
  - `applyGroupRandom` ahora también rellena 1°/2° del grupo (shuffle + setGroupPrediction).
  - Step "review" → `[← Volver a editar] [Confirmar y bloquear]` (rojizo) + `LockConfirmModal`.
- `src/components/predictions/LockConfirmModal.tsx` — **NUEVO**. Modal arcade rojizo con copy comanda §14. Cierre Escape + body lock.
- `src/components/predictions/GroupWinnersPicker.tsx` — wrapper con bandera real (`/flags/{id}.png`) + nombre uppercase + chevron, labels limpios "1° del grupo X" / "2° del grupo X" sin emoji.
- `src/styles/views/predicciones.css` — añadido bloque `.cabin__*` (~570 líneas) al final, antes de los media queries finales. `.lock-modal*` como variante danger de `.character-modal*`. Clases viejas (`progress-blocks`, `prediction-sidecar`, `prediction-checklist`, `match-context*`, `prediction-panel*`, `autofill-btn*`, `prediction-workbench__toolbar`, `match-context-mobile`) quedan dormidas (no se borran).
- `src/scripts/views/prediccionesMotion.ts` — selectores extendidos a `.cabin__matches`, `.view-predicciones__cabin`. Añadido fade-in para `.cabin__topbar` / `.cabin__qualified` / `.cabin__footer`.

Archivos huérfanos (siguen existiendo, no se renderizan): `ProgressBlocks.tsx`, `AutoFillControls.tsx`, `MatchPredictionRow.tsx`.

### Partido de la fecha — `/partido-fecha` 🆕 (esta sesión)

Comanda: `COMANDA_PARTIDO_FECHA_WIREFRAME_PREVIA_POLLA_MUNDIALERA_SECPLAN_2026.md`

- Convertido en **previa épica**: 3 columnas (México 32% rojo | VS+Countdown 28% center | Sudáfrica 32% azul) + franja "Lectura del partido" horizontal + sede cinematográfica integrada con degradado superior, viñetas laterales y overlay vertical (corrección crítica: ya no es `position: absolute`).

Decisiones cerradas:

- DTs eliminados del bloque "Lectura del partido".
- Iconos SVG inline minimalistas en los chips de metadata (calendar, clock, map-pin, trophy + dot pulsante "EN VIVO"). Sin emojis 📅 ⏰ 📍.
- Avatares de jugadores como silueta SVG (user-circle minimal) hereda color del lado.

Archivos tocados:

- `src/components/views/MatchDayView.astro` — quitado `.match-day-grid`. `StadiumPanel` ahora vive en flujo (no `absolute`). Orden: Header → MatchDayHero → KeyPlayerPanel → StadiumPanel.
- `src/components/match-day/MatchDayHero.astro` — chips con SVG inline. `vs-card__center` aloja tone + VS gigante (background-clip text rojo→blanco→azul + diagonal de energía blur) + `CountdownIsland variant="integrated"`. Paneles laterales con `--team-color` aplicando border, gradient, glow y coloreando name + portrait + role badge. Avatares silueta SVG.
- `src/components/match-day/KeyPlayerPanel.astro` — franja horizontal: icono clipboard + eyebrow "Lectura del partido" + summary + 2 bullets máx. **Sin DTs**.
- `src/components/match-day/StadiumPanel.astro` — eyebrow "Sede del partido" con SVG map-pin. Meta dividida en 3 spans con iconos SVG (city/country/capacity).
- `src/components/match-day/CountdownIsland.tsx` — nuevo prop `variant?: "default" | "integrated"`. Cuando es integrated no inyecta `<style>` (lo maneja el CSS centralizado).
- `src/styles/views/partido-fecha.css` — reescritura completa (~600 líneas). Quitado el hack `padding-bottom: calc(... + 260px)`. `.vs-card` grid `1fr 220-280px 1fr`. `.stadium-footer` rehecho con `min-height: clamp(220px, 28vh, 320px)`, `::before` con degradado superior fuerte que funde con el bloque previo + radial inferior rojo, `::after` con viñeta lateral. Responsive 1080/900/640.
- `src/scripts/views/partidoFechaMotion.ts` — quitada animación del grid huérfano. Añadida entrada en stagger del countdown integrado y fade-in de `.match-narrative`. Parallax stadium suave (50%→58%).

---

## Stores y persistencia

LocalStorage:

- `secplan2026::predictions` — incluye `participantId`, `characterId`, `predictions`, `groupPredictions`, `isLocked`, `confirmedAt`.
- `secplan2026::character` — store separado (poco usado).
- `secplan2026::audio`
- `secplan2026::reset-requests`

**Regla intocable**: no cambiar shape sin migración explícita.

## Comandos útiles (Windows pnpm)

```bash
CI=true pnpm build      # importante el CI=true para evitar TTY error
CI=true pnpm test
pnpm dev -- --host 127.0.0.1
```

URLs clave:

- `http://127.0.0.1:4321/`
- `http://127.0.0.1:4321/equipos`
- `http://127.0.0.1:4321/reglas`
- `http://127.0.0.1:4321/personaje`
- `http://127.0.0.1:4321/predicciones`
- `http://127.0.0.1:4321/partido-fecha`
- `http://127.0.0.1:4321/estadisticas`

## Próximos cuidados para Claude

- **Antes de editar**, leer SIEMPRE `MAPA_MAESTRO_PROYECTO_ASTRO_ACTUALIZACION_V2.md`. Ahí está el estado real.
- Para cada nueva comanda, auditar primero los archivos reales con Read + Grep (no asumir desde memoria).
- **No tocar `predictionStore.ts`** salvo migración explícita.
- **No agregar assets nuevos** si la comanda dice usar solo proporciones.
- **No borrar archivos huérfanos** (ProgressBlocks, AutoFillControls, MatchPredictionRow, CharacterCard, CharacterSheet, characterStats, ScoringTable, LoneWolfExplainer, RulesCard, StadiumScene). Quedan en disco para no romper imports laterales y porque borrarlos está fuera de scope de las comandas hasta hoy.
- **No borrar clases CSS dormidas** (`progress-blocks`, `prediction-sidecar`, `prediction-checklist`, `match-context*`, `prediction-panel*`, `autofill-btn*`, `match-context-mobile`, `match-day-grid`, `vs-card__hint`, `match-strip__sep`). Otros componentes podrían referenciarlas indirectamente.
- `predicciones.css` concentra estilos de `/personaje` Y `/predicciones` Y `.character-modal*` Y `.lock-modal*`. Cuidado al editar.
- En Windows, prefijar `CI=true` para `pnpm build/test`.
- Revisar mobile con cuidado: el widget flotante inferior puede tapar CTAs si quedan muy bajos.
- Confirmar build + test verdes como cierre mínimo.
- Si la comanda menciona "wireframe", el usuario espera que se use SOLO para proporciones/jerarquía, NO para estilo/assets/colores nuevos. Reusar matriz visual existente.
- Usar `AskUserQuestion` para clarificar decisiones donde la comanda calle (CTA dinámicos, iconos vs emojis, eliminar/conservar info accesoria, color de variante secundaria, etc).
