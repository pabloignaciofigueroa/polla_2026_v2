# COMANDA — ADMIN / CONTROL PANEL
## Proyecto: POLLA MUNDIALERA SECPLAN 2026

Actúa como diseñador UX/UI senior y desarrollador frontend especializado en Astro. Esta comanda toma como referencia el wireframe visual generado para la sección **ADMIN**, pero NO debe copiar una estética nueva ni inventar un sistema visual ajeno.

La estética, animaciones, assets, CSS, JS, componentes, tokens, fondos y comportamiento base deben salir de la matriz Astro existente de la página **Polla Mundialera SECPLAN 2026**.

El wireframe solo define:

- arquitectura de información;
- jerarquía visual;
- distribución de paneles;
- proporciones generales;
- densidad de datos;
- flujo operativo del administrador;
- módulos/islands necesarios;
- estados de sistema;
- acciones críticas protegidas.

No innovar visualmente fuera de lo que ya existe. Adaptar esta arquitectura al lenguaje actual del sitio.

---

# 1. OBJETIVO DE LA SECCIÓN ADMIN

La sección **Admin** debe funcionar como el centro de control privado de la Polla Mundialera SECPLAN 2026.

A diferencia de las secciones públicas, aquí sí puede existir más información, más scroll, más cards, más botones y más módulos, porque esta pantalla no está pensada para jugadores comunes. Está pensada para el administrador del sistema.

El objetivo es que el administrador pueda revisar, diagnosticar, sincronizar, exportar y corregir datos sin depender constantemente de Codex, Cloud Code o revisión manual de archivos JSON.

La pantalla debe responder rápidamente estas preguntas:

1. ¿Está funcionando el sistema?
2. ¿Cuántos jugadores hay registrados?
3. ¿Cuántos cartones están confirmados?
4. ¿Cuántas predicciones están cargadas?
5. ¿Hay solicitudes de desbloqueo pendientes?
6. ¿Cuántos resultados oficiales están cargados?
7. ¿Está activo Supabase, JSON local, mock data o API?
8. ¿Hay errores, inconsistencias o datos pendientes?
9. ¿Qué acciones críticas puedo ejecutar con seguridad?
10. ¿Qué ocurrió recientemente en la bitácora?

La sección debe sentirse como:

> Cabina VAR + data center + panel arcade deportivo.

No debe sentirse como una página técnica abandonada ni como un panel genérico de oficina.

---

# 2. PRINCIPIO GENERAL

Esta sección puede ser informativa y densa, pero debe estar ordenada.

No se busca minimalismo extremo. Se busca control.

La lógica visual debe ser:

```txt
Estado general arriba
KPIs rápidos visibles
Menú admin lateral
Dashboard operativo central
Alertas / solicitudes / bitácora lateral
Herramientas y acciones críticas abajo
```

El administrador debe poder abrir esta pantalla en desktop y entender de inmediato el estado general del torneo.

---

# 3. ANÁLISIS DEL WIREFRAME REFERENCIAL

La imagen referencial creada muestra una estructura mucho más correcta que la versión actual.

## Elementos principales del wireframe

### 3.1 Navbar superior

Se mantiene la navegación actual del sitio:

- Inicio
- Equipos
- Reglas
- Jugador
- Predicciones
- Partido de la fecha
- Estadísticas
- Admin

La pestaña **Admin** debe estar activa con color propio verde/cian, coherente con la sección administrativa.

A la derecha puede aparecer un pequeño estado:

```txt
Admin SECPLAN
Sesión activa
```

Este estado no debe ser protagonista, pero sí debe confirmar que el panel está desbloqueado.

---

### 3.2 Header Admin

El wireframe muestra un encabezado fuerte:

```txt
ADMIN PANEL
Centro de control · Polla Mundialera SECPLAN 2026
```

Debe mantenerse esta jerarquía:

- Título grande.
- Subtítulo operativo.
- Ícono de candado o escudo.
- Identidad de sesión privada.

El header no debe ocupar demasiado alto. Debe presentar el sistema y dejar espacio para las cards.

Proporción recomendada:

```txt
Navbar: 6% a 8% del alto visible
Header admin: 12% a 16%
KPIs: 12% a 14%
Dashboard: resto de la pantalla + scroll permitido
```

---

### 3.3 Banda de estado técnico

En el centro superior del wireframe aparece una banda de estado con:

```txt
Modo activo: MOCK
Supabase: NO CONFIGURADO
JSON local: ACTIVO
Última sync: --:--
```

Este bloque es clave y debe existir.

Debe permitir ver rápidamente si el sistema está funcionando en modo:

- Mock;
- JSON local;
- Supabase;
- API;
- manual;
- error.

No debe esconderse dentro de otra card.

---

### 3.4 Fecha y hora

El wireframe incluye fecha y hora del sistema:

```txt
Fecha y hora
11 JUN 2025 · 10:35:42
```

Mantenerlo si ya existe reloj o lógica temporal. Es útil para sincronización y trazabilidad.

No debe competir con los KPIs.

---

# 4. KPIs SUPERIORES OBLIGATORIOS

Debajo del header debe existir una fila de indicadores rápidos.

El wireframe muestra 6 KPIs. Esta es una buena proporción para desktop.

## KPIs recomendados

### 4.1 Jugadores registrados

```txt
JUGADORES REGISTRADOS
14
Ver todos los jugadores
```

Función:

- Permite saber cuántos usuarios/personajes existen.
- Puede enlazar a módulo o sección de jugadores.

---

### 4.2 Cartones confirmados

```txt
CARTONES CONFIRMADOS
0 / 14
0% completados
```

Función:

- Informa cuántos jugadores ya bloquearon sus predicciones.
- Es uno de los datos más importantes del sistema.

---

### 4.3 Predicciones cargadas

```txt
PREDICCIONES CARGADAS
72
Partidos totales
```

Función:

- Verifica que la base de partidos esté completa.
- Debe avisar si no son 72.

---

### 4.4 Solicitudes pendientes

```txt
SOLICITUDES PENDIENTES
0
Ver bandeja
```

Función:

- Permite detectar si un jugador pidió desbloqueo.
- Debe tener prioridad visual media-alta.

---

### 4.5 Resultados oficiales

```txt
RESULTADOS OFICIALES
0 / 72
0% cargados
```

Función:

- Indica cuántos resultados reales del Mundial se han cargado.
- Debe ser clave cuando empiece el torneo.

---

### 4.6 Estado sistema

```txt
ESTADO SISTEMA
OK
Todo funcionando
```

Función:

- Resumen rápido del sistema.
- Si hay error, debe cambiar visualmente a alerta.

---

# 5. LAYOUT PRINCIPAL DESKTOP

La estructura principal del wireframe se divide en tres zonas:

```txt
┌──────────────┬──────────────────────────────┬──────────────────────┐
│ Menú admin   │ Dashboard operativo           │ Alertas / bitácora    │
└──────────────┴──────────────────────────────┴──────────────────────┘
```

## Proporciones recomendadas

```txt
Menú lateral: 16% a 18% del ancho
Dashboard central: 54% a 58% del ancho
Panel derecho: 24% a 28% del ancho
Gap entre columnas: 16px a 24px
```

Debe mantenerse legible en desktop. En tablet puede pasar a dos columnas. En mobile puede apilarse.

---

# 6. MENÚ LATERAL ADMIN

El menú lateral debe funcionar como navegación interna del panel.

Debe contener:

```txt
Dashboard
Jugadores
Predicciones
Solicitudes
Resultados oficiales
Base de datos
Exportar / Backup
Bitácora
Sistema
Acciones críticas
```

## Reglas visuales

- El item activo debe destacarse claramente.
- Acciones críticas deben estar separadas y visualmente diferenciadas.
- No mezclar navegación normal con acciones destructivas.
- El menú debe quedar fijo o semipersistente en desktop si la página hace scroll.

## Acciones críticas

El bloque **Acciones críticas** debe estar al final y debe abrir un panel o desplegable con confirmación.

No ejecutar acciones destructivas con un solo click.

---

# 7. DASHBOARD OPERATIVO CENTRAL

El centro debe mostrar las cards operativas principales.

## 7.1 Card Estado del sistema

Contenido recomendado:

```txt
ESTADO DEL SISTEMA
Modo de datos: MOCK
Supabase: No configurado
JSON local: Activo
Conexión API: Pendiente
Última sincronización: --:--
Errores detectados: 0
```

Botones:

```txt
Ver diagnóstico
Sincronizar ahora
```

Uso:

- Permite saber si la app está trabajando con datos mock, JSON local o Supabase.
- Debe ser la card técnica más importante.

---

## 7.2 Card Jugadores

Contenido recomendado:

```txt
JUGADORES
Confirmados: 0
Pendientes: 14
Incompletos: 0
Últimos registrados:
- Luis
- Carla
- Pedro
```

Visual recomendado:

- Donut o gráfico circular simple.
- Listado corto de últimos registros.
- Estado por color: confirmado / pendiente / incompleto.

Botón:

```txt
Ver todos los jugadores
```

---

## 7.3 Card Predicciones

Contenido recomendado:

```txt
PREDICCIONES
Partidos totales: 72
Cartones confirmados: 0
Incompletos: 14
Con errores: 0
```

Botones:

```txt
Revisar cartones
Exportar predicciones
```

Uso:

- Permite revisar si hay cartones incompletos o errores de carga.

---

## 7.4 Card Resultados oficiales

Contenido recomendado:

```txt
RESULTADOS OFICIALES
Resultados cargados: 0 / 72
Última actualización: --:--
Fuente: Manual / API / pendiente
Estado: Pendiente
```

Botones:

```txt
Cargar resultados
Actualizar
```

Uso:

- Esta card será crítica durante el Mundial.
- Debe permitir cargar o actualizar resultados oficiales.

---

## 7.5 Card Puntajes y Ranking

Contenido recomendado:

```txt
PUNTAJES Y RANKING
Último cálculo: --:--
Ranking actualizado: No
Lone Wolf calculado: No
Inconsistencias: 0
```

Botones:

```txt
Recalcular puntajes
Ver inconsistencias
```

Uso:

- Debe servir para casos como:
  - “Mi predicción fue Lone Wolf y solo me dio 3 puntos.”
  - “El ranking no se actualizó.”
  - “Hay diferencias entre resultados y puntajes.”

---

# 8. PANEL DERECHO: SOLICITUDES, BITÁCORA, SISTEMA

El panel derecho debe ser una columna de monitoreo rápido.

## 8.1 Solicitudes de desbloqueo

Contenido recomendado:

```txt
SOLICITUDES DE DESBLOQUEO
Pendientes: 0
Aprobadas: 0
Rechazadas: 0
Total: 0
```

Botón:

```txt
Abrir bandeja
```

Regla:

- Si existen pendientes, la card debe destacarse.
- El administrador debe poder entrar rápidamente.

---

## 8.2 Últimas acciones / Bitácora

Contenido recomendado:

```txt
ÚLTIMAS ACCIONES
10:35 Sesión admin iniciada
10:28 Sincronización revisada
10:15 Sistema iniciado en modo MOCK
```

Botón:

```txt
Ver bitácora completa
```

Regla:

- Toda acción crítica debe quedar registrada.
- Mostrar fecha/hora, acción y responsable si existe.

---

## 8.3 Información del sistema

Contenido recomendado:

```txt
INFORMACIÓN DEL SISTEMA
Versión: 1.0.0
Servidor: Activo
Entorno: Desarrollo / Producción
Uptime: 02:35:42
```

Uso:

- Permite saber en qué ambiente está corriendo la app.
- Útil para soporte y diagnóstico.

---

# 9. FRANJA INFERIOR DE HERRAMIENTAS

El wireframe muestra una franja inferior con dos bloques importantes:

## 9.1 Backup y exportación

Contenido recomendado:

```txt
BACKUP Y EXPORTACIÓN
Exportar JSON
Exportar cartones
Exportar ranking
Guardar respaldo
```

Regla:

- Exportar debe ser seguro y no destructivo.
- Guardar respaldo puede pedir confirmación.

---

## 9.2 Herramientas rápidas

Contenido recomendado:

```txt
HERRAMIENTAS RÁPIDAS
Reset local
Recalcular todo
Ver logs
Limpiar caché
```

Regla:

- Reset local, recalcular todo y limpiar caché deben pedir confirmación modal.
- Diferenciar acciones normales de acciones peligrosas.

---

# 10. LOGIN ADMIN

Antes de acceder al dashboard debe mantenerse una pantalla restringida.

## Login recomendado

```txt
ADMIN PANEL
Acceso restringido

Contraseña
[____________]

[DESBLOQUEAR]

Sistema en modo seguro.
Solo el administrador puede modificar datos.
```

## Reglas de login

- No debe mostrar dashboard si no está desbloqueado.
- Debe mantener el fondo del estadio y el estilo admin.
- Puede ser simple, pero no abandonado.
- Si la clave falla, mostrar mensaje claro y no técnico.

---

# 11. MODAL DE SOLICITUD DE DESBLOQUEO

El panel admin debe contemplar un flujo para solicitudes de desbloqueo.

## Estructura del modal

```txt
SOLICITUD DE DESBLOQUEO

Jugador: Luis
Motivo: Me equivoqué en un marcador
Estado: Pendiente
Fecha: 12 junio · 10:35

Cartón: bloqueado
Predicciones afectadas: Grupo A

Cada decisión queda registrada en bitácora.

[Rechazar] [Aprobar desbloqueo]
```

## Reglas

- Aprobar desbloqueo debe pedir confirmación.
- Rechazar debe permitir registrar motivo breve.
- Toda acción debe guardarse en bitácora.
- No desbloquear automáticamente sin registro.

---

# 12. ACCIONES CRÍTICAS Y SEGURIDAD

Todas las acciones que puedan modificar datos deben tener confirmación modal.

## Acciones críticas

```txt
Reset local
Desbloquear cartón
Recalcular puntajes
Importar resultados
Sobrescribir JSON
Limpiar base
Limpiar caché
Guardar respaldo
```

## Modal obligatorio

```txt
¿Confirmas esta acción?
Esta operación puede modificar datos y quedará registrada en bitácora.

[Cancelar] [Confirmar]
```

Para acciones altamente destructivas, pedir una segunda confirmación o escribir una palabra clave.

Ejemplo:

```txt
Escribe RESET para confirmar.
```

---

# 13. ESTADOS VISUALES

El panel debe usar estados claros.

## Estados recomendados

```txt
OK
Pendiente
Error
Mock
Activo
No configurado
Sincronizando
Bloqueado
Confirmado
Incompleto
```

## Reglas de color

Usar la paleta existente del sitio, sin inventar una estética nueva.

Sugerencia funcional:

- Verde/cian: OK / activo / confirmado.
- Amarillo/dorado: pendiente / advertencia.
- Rojo/naranjo: error / crítico / reset.
- Gris: inactivo / sin datos.

No abusar de rojo. Reservarlo para acciones peligrosas o errores reales.

---

# 14. RESPONSIVE

## Desktop

Prioridad máxima.

- Layout de 3 columnas.
- KPIs en fila.
- Menú lateral visible.
- Panel derecho visible.
- Scroll permitido.

## Tablet

- KPIs pueden pasar a 3 columnas.
- Dashboard central y panel derecho pueden apilarse.
- Menú lateral puede transformarse en tabs o drawer.

## Mobile

- Apilar todo.
- KPIs en 1 o 2 columnas.
- Menú admin como acordeón.
- Acciones críticas al final.
- Mantener legibilidad, aunque haya scroll largo.

---

# 15. WORKFLOW OBLIGATORIO PARA CODEX / CLOUD CODE

Antes de editar:

1. Revisar estructura del proyecto Astro.
2. Identificar página o ruta Admin.
3. Identificar componente de login admin.
4. Identificar componente de dashboard admin.
5. Identificar componentes de cards/islands existentes.
6. Identificar CSS actual de la sección Admin.
7. Identificar si existen stores, JSON, mock data, Supabase, API o localStorage.
8. Explicar qué archivos controlan cada parte.
9. Proponer archivos a modificar antes de cambiar código.
10. No tocar secciones públicas salvo que sea necesario para navegación o estado global.

---

# 16. ARCHIVOS A BUSCAR

Buscar archivos relacionados con:

```txt
admin
Admin
AdminPanel
AdminDashboard
AdminLogin
requests
unlock
reset
predictions
players
results
ranking
stats
supabase
mock
json
storage
localStorage
sync
backup
export
logs
bitacora
system
```

Posibles archivos:

```txt
src/pages/admin.astro
src/pages/Admin.astro
src/components/admin/AdminPanel.astro
src/components/admin/AdminLogin.astro
src/components/admin/AdminDashboard.astro
src/components/admin/AdminSidebar.astro
src/components/admin/AdminKpiCard.astro
src/components/admin/AdminStatusCard.astro
src/components/admin/AdminRequests.astro
src/components/admin/AdminLogs.astro
src/data/*.json
src/lib/supabase.*
src/lib/storage.*
src/lib/admin.*
src/styles/admin.css
src/styles/sections/admin.css
```

No asumir nombres. Buscar y confirmar.

---

# 17. IMPLEMENTACIÓN POR FASES

## Fase 1 — Auditoría

- Detectar arquitectura real.
- Identificar datos disponibles.
- Confirmar qué es mock, qué es JSON y qué está listo para Supabase.

## Fase 2 — Login

- Mejorar pantalla de acceso restringido.
- Mantener seguridad actual.
- No exponer dashboard sin desbloqueo.

## Fase 3 — Header + KPIs

- Agregar header admin.
- Agregar banda de estado técnico.
- Agregar fila de KPIs.

## Fase 4 — Layout principal

- Crear menú lateral.
- Crear dashboard central.
- Crear panel derecho.

## Fase 5 — Islands operativas

Agregar o reorganizar:

- Estado del sistema.
- Jugadores.
- Predicciones.
- Resultados oficiales.
- Puntajes y ranking.
- Solicitudes.
- Bitácora.
- Información del sistema.

## Fase 6 — Herramientas

Agregar:

- Backup y exportación.
- Herramientas rápidas.
- Confirmaciones para acciones críticas.

## Fase 7 — Responsive y pruebas

Validar:

- Desktop.
- Tablet.
- Mobile.
- Estados sin datos.
- Estados mock.
- Estados con datos.
- Estados con errores.

---

# 18. CRITERIO DE ÉXITO

La sección Admin estará bien resuelta si al abrirla el administrador puede entender rápidamente:

```txt
Cuántos jugadores hay.
Cuántos confirmaron.
Cuántas solicitudes hay.
Cuántos resultados oficiales están cargados.
Si Supabase / JSON / mock están activos.
Si hay errores.
Qué puede exportar.
Qué puede recalcular.
Qué acciones críticas existen.
Qué pasó recientemente.
```

También debe sentirse visualmente como una cabina de control deportiva, no como un formulario técnico.

---

# 19. REGLA FINAL

No convertir Admin en una consola de desarrollador.

Debe ser un **panel de operación visual**, comprensible para un administrador no experto en base de datos, JSON o Supabase.

La pantalla debe ser extensa si es necesario, pero clara.

El objetivo final:

> Desde aquí controlo todo el campeonato sin tener que abrir Codex o Cloud Code para cada revisión.
