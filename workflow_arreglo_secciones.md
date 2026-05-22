# Workflow Arreglo Secciones - Polla Mundialera SECPLAN 2026

Este archivo resume el flujo de trabajo realizado para que otro asistente pueda continuar sin perder contexto.

## Contexto General

- Proyecto Astro 5 + React islands + CSS puro.
- Ruta local: `c:\Users\pablo\Desktop\polla mundialera\polla v24`
- Mapa maestro usado como fuente: `MAPA_MAESTRO_PROYECTO_ASTRO_ACTUALIZADO_V1.md`
- Principio aplicado: mantener matriz visual existente, no agregar assets nuevos, no cambiar stores ni reglas de negocio.
- Validaciones usadas en cada bloque: `pnpm build`, `pnpm test`, revisión visual con dev server y Playwright cuando correspondía.

## Workflow Base Aplicado

1. Leer el mapa maestro actualizado.
2. Leer la comanda específica de la sección.
3. Auditar archivos reales antes de editar.
4. Hacer plan previo con decisiones cerradas.
5. Implementar solo los archivos de la sección.
6. Correr build/test.
7. Revisar responsive y flujos críticos.
8. No revertir cambios ajenos del working tree.

## Home

Comanda usada:

- `COMANDA_HOME_WIREFRAME_POLLA_MUNDIALERA_SECPLAN_2026.md`

Objetivo:

- Convertir Home en primera pantalla tipo juego.
- H1 `POLLA MUNDIALERA`.
- CTA principal `JUGAR` hacia `/personaje`.
- Agregar ruta del jugador con 3 pasos.
- Agregar CTAs secundarios: Equipos, Reglas, Partido de la fecha.
- Mantener copa 3D, datos rápidos y ticker.

Cambios principales:

- `src/components/views/HomeView.astro`
- `src/styles/views/home.css`
- `src/scripts/views/homeMotion.ts`

También se ajustó el flujo:

- `src/components/character-select/CharacterSelectIsland.tsx`
  - Elegir tarjeta solo previsualiza.
  - `selectCharacter()` se ejecuta solo al confirmar.
- `src/components/predictions/PredictionWizardIsland.tsx`
  - Si no hay jugador confirmado, muestra gate y CTA a `/personaje`.
- `src/components/stats/StatsLockGate.tsx`
  - Copy del gate alineado con la comanda.

Validación:

- `pnpm build` OK.
- `pnpm test` OK.

## Equipos

Comanda usada:

- `COMANDA_EQUIPOS_WIREFRAME_ALBUM_POLLA_MUNDIALERA_SECPLAN_2026.md`

Objetivo:

- Convertir `/equipos` en álbum visual compacto.
- Header con `EL ÁLBUM`, métricas `12 grupos` / `48 selecciones`.
- Cards compactas con imagen, nombre, confederación, frase y CTA `Ver ficha`.
- Mostrar Grupo A y B al inicio.
- Botón `Ver más grupos` revela 2 grupos por clic.
- Mantener ficha en panel lateral desktop y bottom sheet mobile.

Archivos tocados:

- `src/components/views/EquiposView.astro`
- `src/components/equipos/TeamGrid.astro`
- `src/components/equipos/TeamCard.astro`
- `src/components/equipos/TeamDetailPanel.astro`
- `src/scripts/views/equiposMotion.ts`
- `src/styles/views/equipos.css`

Decisiones:

- Sin copa 3D nueva en Equipos.
- Usar fondo/glow/estadio con CSS existente.
- Ficha mantiene panel lateral.
- Card no muestra grupo, chips, formación ni descripción larga.
- `informacion_secundaria` se movió al payload del panel, sin cambiar el shape fuente de `teams`.

Validación:

- `pnpm build` OK.
- `pnpm test` OK.
- Playwright:
  - Desktop: A+B y botón visibles.
  - Tablet: A+B y botón visibles.
  - Mobile: scroll permitido.
  - `Ver más grupos` revela C-D.
  - Card abre panel.
  - Escape cierra panel.

## Reglas

Comanda usada:

- `COMANDA_REGLAS_WIREFRAME_TUTORIAL_POLLA_MUNDIALERA_SECPLAN_2026.md`

Objetivo:

- Convertir `/reglas` en pantalla tutorial arcade autosuficiente.
- Mantener copy:
  - `TUTORIAL · NIVEL 1`
  - `ANTES DE JUGAR, ENTIENDE LAS REGLAS.`
  - `5 reglas clave para dominar la polla mundialera.`
- Eliminar desplegable `Tabla detallada de puntajes`.
- Las 5 cards son la fuente completa de reglas.
- Card 03 destaca y contiene todos los puntajes.
- CTA dinámico:
  - Sin jugador: `ELEGIR JUGADOR` hacia `/personaje`.
  - Con jugador: `EMPEZAR A PREDECIR` hacia `/predicciones`.

Archivos tocados:

- `src/components/views/RulesView.astro`
- `src/components/rules/RulesBoard.astro`
- `src/scripts/views/reglasMotion.ts`
- `src/styles/views/reglas.css`

Cambios principales:

- Se eliminaron imports desde `RulesView.astro`:
  - `RulesCard`
  - `ScoringTable`
  - `LoneWolfExplainer`
- Se eliminó el bloque `<details class="rules-detail">`.
- Se agregó sello HUD CSS puro: `Domina el juego / Y gana gloria`.
- `RulesBoard.astro` concentra las 5 reglas.
- `reglasMotion.ts` lee `secplan2026::predictions` para decidir CTA.
- `reglas.css` fue rehecho para hero, cards, card 03, CTA, responsive y reduced motion.

Validación:

- `pnpm build` OK.
- `pnpm test` OK.
- Playwright:
  - Desktop: 5 cards en una fila; card 03 más ancha.
  - Tablet 1024x768: entra en primer pantallazo con CTA visible.
  - Mobile: scroll vertical, cards en orden 01 a 05.
  - No existe `details` ni `.rules-detail`.
  - Card 03 muestra 5 filas de puntaje.
  - CTA sin jugador: `/personaje`.
  - CTA con `participantId` y `characterId`: `/predicciones`.

## Favicon y Nombre de Tab

También se trabajó el favicon y título del browser:

- Favicon: `favicon_copa_mundialera.ico`
- Copia pública: `public/favicon_copa_mundialera.ico`
- Nombre de tab esperado: `POLLA SECPLAN 2026`

Revisar en:

- `src/layouts/MainLayout.astro`

## Incidente Revisado

Se investigó una pérdida visual en `Personajes` y `Predicciones`.

Conclusión importante:

- Cambiar nombre del browser tab o favicon no debería romper Personajes ni Predicciones.
- La causa debía buscarse en cambios de layout/scripts/stores, no en metadata del browser.

Se usó el mapa maestro para orientar la auditoría.

## Estado del Working Tree

El repositorio ya venía con muchos cambios no relacionados antes de estos trabajos.

Regla seguida:

- No revertir cambios ajenos.
- Tocar solo archivos de la sección pedida.
- Ignorar cambios no relacionados.

Archivos relacionados con trabajos recientes:

- Home:
  - `src/components/views/HomeView.astro`
  - `src/styles/views/home.css`
  - `src/scripts/views/homeMotion.ts`
- Jugador/Predicciones/Stats gates:
  - `src/components/character-select/CharacterSelectIsland.tsx`
  - `src/components/predictions/PredictionWizardIsland.tsx`
  - `src/components/stats/StatsLockGate.tsx`
  - `src/scripts/views/characterMotion.ts`
- Equipos:
  - `src/components/views/EquiposView.astro`
  - `src/components/equipos/TeamGrid.astro`
  - `src/components/equipos/TeamCard.astro`
  - `src/components/equipos/TeamDetailPanel.astro`
  - `src/scripts/views/equiposMotion.ts`
  - `src/styles/views/equipos.css`
- Reglas:
  - `src/components/views/RulesView.astro`
  - `src/components/rules/RulesBoard.astro`
  - `src/scripts/views/reglasMotion.ts`
  - `src/styles/views/reglas.css`
- Layout/favicon:
  - `src/layouts/MainLayout.astro`
  - `public/favicon_copa_mundialera.ico`

## Comandos Útiles

```bash
pnpm build
pnpm test
pnpm dev -- --host 127.0.0.1
```

URLs clave:

- `http://127.0.0.1:4321/`
- `http://127.0.0.1:4321/equipos`
- `http://127.0.0.1:4321/reglas`
- `http://127.0.0.1:4321/personaje`
- `http://127.0.0.1:4321/predicciones`
- `http://127.0.0.1:4321/estadisticas`

## Próximos Cuidados Para Claude

- Antes de editar, leer siempre `MAPA_MAESTRO_PROYECTO_ASTRO_ACTUALIZADO_V1.md`.
- Para cada nueva comanda, auditar primero los archivos reales.
- No tocar `predictionStore.ts` salvo que el usuario pida explícitamente migración o cambio de store.
- No agregar assets nuevos si la comanda dice usar solo proporciones de referencia.
- Revisar mobile con cuidado: el widget flotante inferior puede tapar CTAs si quedan muy bajos.
- Mantener `pnpm build` y `pnpm test` como cierre mínimo.
