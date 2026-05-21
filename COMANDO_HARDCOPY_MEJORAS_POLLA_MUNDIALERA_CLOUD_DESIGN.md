# COMANDO — HARDCOPY MEJORAS VISUALES POLLA MUNDIALERA 2026

## 0. Contexto del trabajo

Este comando se aplicará sobre un **hard copy completo del proyecto**, por lo tanto se permite intervenir con libertad controlada. Aun así, la regla principal es **no romper funcionalidades existentes**.

El proyecto actual tiene cosas que funcionan bien y otras que deben corregirse con urgencia. Cloud Design y el ZIP entregado generaron referencias visuales muy buenas que deben tomarse como guía, especialmente para:

- Inicio / hero visual.
- Sección Jugador.
- Sección Predicciones.
- Plantilla visual para Estadísticas.
- Plantilla visual para Admin.

La intención general no es rehacer todo desde cero, sino **elevar el estándar visual, simplificar la información, ordenar la experiencia y recuperar elementos clave que se perdieron**, especialmente la copa en el inicio.

---

## 1. Objetivo general

Mejorar la página de la Polla Mundialera 2026 aplicando la línea visual propuesta por Cloud Design, manteniendo lo que ya está funcionando, pero corrigiendo las secciones que quedaron débiles o sobrecargadas.

El resultado debe sentirse:

- Más arcade.
- Más mundialero.
- Más claro para el usuario.
- Más visual y menos textual.
- Más ordenado en jerarquía.
- Más entretenido, pero sin perder usabilidad.

---

## 2. Prioridades críticas

### P0 — Urgente / obligatorio

1. **Recuperar la copa en la página de inicio.**
   - Actualmente desapareció o dejó de mostrarse.
   - Esto no puede quedar así.
   - La copa es un elemento central de la identidad visual del sitio.
   - Debe volver a aparecer en el hero de inicio, idealmente en el costado derecho o como pieza protagonista de la composición.

2. **Mejorar radicalmente la sección Jugador.**
   - Es una de las secciones más importantes del sitio.
   - Actualmente sigue viéndose fea y poco atractiva.
   - Debe acercarse a la propuesta de Cloud Design: más arcade, más visual, más clara, con selección de personaje fuerte.

3. **Ordenar y simplificar Predicciones.**
   - Es la sección más importante del flujo.
   - Lo actual funciona, pero tiene demasiada información simultánea.
   - Debe verse más ordenada, más respirable y más fácil de usar.
   - Debe seguir la plantilla visual entregada por Cloud Design.

4. **Aplicar plantilla Cloud Design en Estadísticas y Admin.**
   - Estadísticas puede seguir bloqueada si todavía no se aceptan predicciones.
   - Pero visualmente debe estar preparada y alineada con la plantilla Cloud Design.
   - Admin debe usar una estructura potente, con sidebar, hero y paneles de información.

---

## 3. Reglas de intervención

Antes de modificar, revisar la estructura real del proyecto:

- Páginas.
- Componentes.
- Assets.
- Imágenes.
- JSON/data.
- CSS globales.
- CSS por sección.
- Animaciones.
- Estados bloqueados/desbloqueados.
- Flujo de predicciones.
- Flujo de jugador.
- Flujo admin.

No asumir nombres de archivos. Buscar primero.

### Reglas obligatorias

- No eliminar funcionalidades existentes sin reemplazo equivalente.
- No romper rutas, imports ni estados.
- No cambiar lógica crítica de predicciones sin entenderla.
- No duplicar componentes si se puede refactorizar limpio.
- No sobrecargar de texto las pantallas.
- No llenar la interfaz de elementos decorativos sin función.
- No dejar errores visuales en mobile.
- No dejar la copa ausente en inicio.
- No tocar archivos sensibles sin revisar dependencias.

---

## 4. Inicio / Hero principal

### Problema actual

En la página de inicio ya no aparece la copa. Esto es grave porque la copa es el símbolo visual principal de la Polla Mundialera.

### Objetivo

Recuperar la copa en el hero y reforzar el impacto visual de la primera pantalla.

### Instrucciones

1. Buscar en assets, componentes y estilos dónde estaba la copa originalmente.
2. Revisar si el problema es:
   - Asset eliminado.
   - Ruta rota.
   - Import incorrecto.
   - Componente no renderizado.
   - CSS que la oculta.
   - Z-index incorrecto.
   - Condición lógica mal aplicada.
   - Error por hard copy o merge previo.
3. Restaurar la copa en el hero.
4. Si existe una copa 3D, imagen o asset anterior, usar ese asset antes de inventar uno nuevo.
5. La copa debe integrarse con la estética actual, no aparecer pegada sin diseño.

### Dirección visual

- Copa protagonista, con buena escala.
- Puede estar a la derecha del hero en desktop.
- Puede tener leve animación de entrada, giro, brillo o flotación.
- En mobile debe adaptarse sin tapar CTAs ni textos.
- Mantener buena jerarquía entre título, bajada, CTA y copa.

### Texto e información

La información que presentó Cloud Design estaba bien. Se permite mantener pequeñas bajadas o sub-bajadas de título, porque aportan contexto y emoción.

Pero debe mantenerse breve:

- Título fuerte.
- Subtítulo breve.
- Una bajada secundaria opcional.
- CTA claro.
- Nada de párrafos largos.

---

## 5. Sección Jugador

### Problema actual

La sección Jugador sigue viéndose débil, fea y poco atractiva. Esta sección es central porque define la identidad del participante dentro del juego.

### Objetivo

Transformarla en una experiencia tipo arcade, mucho más entretenida, visual y clara.

### Referencia esperada

Tomar como base la propuesta de Cloud Design, que iba mejor encaminada.

La sección debe sentirse como una pantalla de selección de personaje:

- Personaje seleccionado grande.
- Opciones visibles en grilla compacta.
- Botón de confirmación claro.
- Jerarquía visual fuerte.
- Sensación de juego.
- Energía mundialera / arcade.

### Layout recomendado desktop

- Lado izquierdo: personaje seleccionado grande.
- Lado derecho: grilla de personajes más pequeña y ordenada.
- Bajo o cerca del personaje seleccionado: nombre, breve descripción y botón Confirmar.
- El foco debe estar en la elección, no en una grilla gigante sin jerarquía.

### Layout recomendado mobile

- Personaje seleccionado arriba.
- Grilla horizontal o compacta abajo.
- Botón Confirmar fijo o claramente visible.
- Evitar scroll excesivo.

### Reglas visuales

- El personaje seleccionado debe crecer o destacarse claramente.
- La selección debe tener feedback visual inmediato.
- El botón Confirmar debe ser fuerte y evidente.
- Las tarjetas no deben competir todas con la misma importancia.
- No llenar la pantalla de texto.
- Cada personaje puede tener una bajada breve, pero no una ficha larga.

### Microinteracciones sugeridas

- Hover con escala leve.
- Selección con glow o borde arcade.
- Entrada animada del personaje elegido.
- Confirmación con feedback visual.
- Sonido no obligatorio; si no existe sistema de sonido, no agregarlo todavía.

---

## 6. Sección Predicciones

### Problema actual

La sección funciona, pero está demasiado cargada. Hay demasiada información en todos lados, lo que dificulta el uso.

### Objetivo

Ordenar la experiencia para que el usuario pueda completar predicciones sin sentirse saturado.

Esta es la sección más importante del sitio, por lo tanto debe ser la más clara, usable y visualmente controlada.

### Instrucciones principales

1. Tomar la plantilla visual entregada por Cloud Design como referencia.
2. Reducir densidad visual.
3. Agrupar información por bloques lógicos.
4. Priorizar acciones por sobre explicaciones largas.
5. Usar jerarquía clara:
   - Qué debo hacer.
   - Qué ya completé.
   - Qué me falta.
   - Qué puedo confirmar.
6. Evitar que todas las instrucciones aparezcan al mismo tiempo.

### Organización sugerida

Separar la sección en módulos claros:

1. **Estado general**
   - Progreso de predicciones.
   - Cantidad completada.
   - Pendientes.
   - Mensaje breve.

2. **Grupos / partidos**
   - Mostrar partidos de manera compacta.
   - Reducir textos secundarios.
   - Priorizar selección visual de ganador, empate o marcador según la lógica existente.

3. **Clasificados / posiciones**
   - Mostrar primero y segundo de grupo de forma visual.
   - Evitar instrucciones repetidas.

4. **Confirmación**
   - Botón claro.
   - Mensaje de validación.
   - Feedback si falta algo.

### Reglas de contenido

- Reducir textos largos.
- Convertir instrucciones repetidas en microcopy breve.
- No mostrar todo como si tuviera la misma importancia.
- Usar cards, badges, estados y progresos.
- Mantener emoción, pero no sacrificar claridad.

### Criterio visual

La pantalla debe poder entenderse en 5 segundos:

- Dónde estoy.
- Qué debo completar.
- Qué falta.
- Qué botón debo presionar.

---

## 7. Sección Reglas

### Problema actual

La sección puede mejorar mucho en presentación. Debe ser más dinámica y menos fome.

### Objetivo

Mostrar las reglas de forma clara y simple, especialmente en desktop sin obligar a hacer scroll down innecesario.

### Instrucciones desktop

En desktop, intentar que la información principal quepa en la primera pantalla.

Usar una composición tipo:

- Hero corto.
- Cards resumidas.
- Pasos numerados.
- Íconos o elementos visuales.
- Reglas principales visibles.
- Detalles secundarios colapsables si es necesario.

### Instrucciones mobile

En celular sí puede existir scroll, pero debe estar bien ordenado.

- Cards verticales.
- Pasos claros.
- Textos breves.
- Nada de bloques largos.

### Regla de redacción

Las reglas deben parecer instrucciones de juego, no un reglamento municipal.

Ejemplo de tono:

- “Elige tu jugador.”
- “Completa tus predicciones.”
- “Confirma antes del cierre.”
- “Suma puntos según tus aciertos.”
- “Desbloquea estadísticas cuando completes tu jugada.”

---

## 8. Sección Partido de la Fecha

### Estado actual

La sección está bastante bien. No necesita una intervención radical.

### Objetivo

Mantener lo que funciona y simplificar lo que esté de más.

### Instrucciones

- No rehacer desde cero.
- Revisar si hay textos repetidos o demasiado largos.
- Mejorar jerarquía si hace falta.
- Mantener el foco en el partido destacado.
- Asegurar que el CTA o acción principal sea claro.
- Aplicar ajustes visuales menores para alinear con el resto del sistema.

---

## 9. Sección Estadísticas

### Estado actual

La sección puede seguir bloqueada porque todavía no se aceptan predicciones o no se ha completado el flujo.

### Problema

Aunque esté bloqueada, visualmente debe sentirse diseñada, no como un espacio vacío o improvisado.

### Objetivo

Aplicar la plantilla visual de Cloud Design y preparar la sección para su futuro desbloqueo.

### Instrucciones

1. Mantener la lógica de bloqueo si corresponde.
2. Diseñar un estado bloqueado atractivo.
3. Explicar brevemente por qué está bloqueada.
4. Motivar al usuario a completar predicciones.
5. Mostrar preview visual de lo que verá después:
   - Ranking.
   - Comparación con otros.
   - Porcentaje de aciertos.
   - Tendencias.
   - Estadísticas personales.

### Mensaje sugerido

“Completa y confirma tus predicciones para desbloquear tus estadísticas y comparar tus jugadas con el resto.”

### Reglas visuales

- No dejar la sección como pantalla muerta.
- Usar cards bloqueadas, blur, candado o preview.
- Debe verse como parte del sistema arcade/mundialero.
- Debe seguir la plantilla Cloud Design.

---

## 10. Sección Admin

### Estado deseado

La parte Admin debe ser una zona de control potente, ordenada y funcional.

### Objetivo

Aplicar una estructura tipo dashboard con:

- Sidebar.
- Hero o cabecera de administración.
- Panel principal.
- Panel lateral derecho para información, acciones o resumen.
- Cards de datos.
- Tablas o listados cuando corresponda.

### Instrucciones

Admin es la sección donde sí tiene sentido usar una interfaz más compleja, porque debe manejar mucha información.

La estructura recomendada es:

1. **Sidebar izquierdo**
   - Navegación interna de admin.
   - Accesos a usuarios, predicciones, estadísticas, configuración, etc.

2. **Hero / cabecera admin**
   - Estado general.
   - Resumen rápido.
   - Mensaje de control.

3. **Área central**
   - Información principal.
   - Tablas, cards o formularios.

4. **Sidebar derecho / panel contextual**
   - Detalle de selección.
   - Alertas.
   - Acciones rápidas.
   - Resumen de actividad.

### Reglas

- No mezclar Admin con estilo de landing común.
- Admin debe sentirse como cockpit de control.
- Mantener claridad y orden.
- No llenar todo de texto sin jerarquía.
- Usar la plantilla de Cloud Design como guía visual.

---

## 11. Información y bajadas de título

La información adicional que presentó Cloud Design estaba bien encaminada. No eliminar todo el texto. El problema no es que exista información, sino que esté desordenada o excesiva.

### Regla

Mantener bajadas breves cuando aportan:

- Contexto.
- Emoción.
- Instrucción.
- Claridad.

Eliminar o reducir cuando:

- Repiten lo obvio.
- Explican demasiado.
- Compiten con la acción principal.
- Alargan la pantalla sin aportar.

### Fórmula recomendada

Cada bloque importante puede tener:

- Título principal.
- Bajada corta de 1 línea.
- Microcopy opcional de apoyo.
- Acción principal.

Evitar párrafos largos.

---

## 12. Responsive

### Desktop

- Pantallas más compactas.
- Evitar scroll innecesario en Reglas.
- Usar layouts en columnas cuando ayuden.
- Mostrar información principal en la primera pantalla.
- Predicciones debe ser muy ordenada, aunque use módulos.

### Mobile

- Puede existir scroll.
- Priorizar lectura vertical.
- Botones grandes.
- Estados claros.
- No esconder acciones críticas.
- Copa del inicio debe adaptarse sin romper el hero.
- Jugador debe mantener selección visible y confirmación clara.

---

## 13. Animaciones

Aplicar animaciones con criterio. No usar animaciones por usarlas.

### Animaciones permitidas

- Entrada de copa.
- Hover de botones.
- Selección de personaje.
- Transiciones entre estados.
- Cards que aparecen suavemente.
- Feedback de confirmación.
- Estados bloqueados con glow o blur controlado.

### Evitar

- Animaciones largas que retrasen el uso.
- Exceso de movimiento en predicciones.
- Animaciones que tapen formularios o botones.
- Efectos que rompan rendimiento en mobile.

---

## 14. Checklist técnico antes de editar

Antes de modificar archivos, hacer este reconocimiento:

- Identificar framework y estructura real.
- Identificar componentes por sección.
- Identificar assets de copa.
- Identificar componentes de jugador.
- Identificar componentes de predicciones.
- Identificar estado de bloqueo de estadísticas.
- Identificar estructura de admin.
- Identificar CSS global y CSS por sección.
- Identificar si hay librerías de animación activas.
- Identificar rutas e imports críticos.

Después de modificar:

- Ejecutar build si el proyecto lo permite.
- Revisar consola.
- Revisar errores TypeScript/JS si existen.
- Revisar desktop.
- Revisar mobile.
- Revisar navegación del header.
- Revisar que inicio muestre copa.
- Revisar que predicciones siga funcionando.
- Revisar que selección de jugador guarde/actualice estado.
- Revisar que estadísticas conserve bloqueo si corresponde.
- Revisar que admin no rompa rutas ni datos.

---

## 15. Criterios de aceptación

El trabajo se considera correcto si cumple con esto:

### Inicio

- La copa vuelve a aparecer.
- El hero se ve potente.
- El texto tiene jerarquía clara.
- No hay assets rotos.

### Jugador

- Se ve como selección arcade de personaje.
- El personaje seleccionado tiene protagonismo.
- La grilla no domina toda la pantalla.
- Confirmar es claro y fácil.

### Predicciones

- Hay menos ruido visual.
- La información está agrupada.
- El usuario entiende qué hacer.
- El flujo sigue funcionando.
- Se usa la línea visual de Cloud Design.

### Reglas

- En desktop, la información principal queda visible sin scroll excesivo.
- En mobile, el scroll es aceptable y ordenado.
- Las reglas se entienden rápido.

### Partido

- Mantiene lo bueno actual.
- Se simplifica si hay exceso.
- No se rehace innecesariamente.

### Estadísticas

- Puede seguir bloqueada.
- El estado bloqueado se ve diseñado.
- Sigue plantilla Cloud Design.
- Motiva a completar predicciones.

### Admin

- Tiene estructura de dashboard.
- Usa sidebar.
- Tiene hero o cabecera clara.
- Puede manejar mucha información.
- Se siente como zona de control.

---

## 16. Entregable esperado

Al terminar, entregar un resumen técnico breve con:

1. Archivos modificados.
2. Qué se corrigió en Inicio.
3. Qué se cambió en Jugador.
4. Qué se ordenó en Predicciones.
5. Qué se ajustó en Reglas.
6. Qué se mantuvo o simplificó en Partido.
7. Qué se preparó en Estadísticas.
8. Qué se estructuró en Admin.
9. Errores encontrados y corregidos.
10. Pendientes o riesgos si los hay.

---

## 17. Advertencia final

Este hard copy permite intervenir con fuerza, pero el objetivo no es experimentar sin control. El objetivo es llevar el proyecto a una versión más sólida, más clara y más entretenida.

La prioridad absoluta es:

1. Recuperar la copa en inicio.
2. Hacer atractiva la selección de jugador.
3. Ordenar predicciones.
4. Aplicar Cloud Design en estadísticas y admin.
5. Mantener funcionando todo lo que ya funcionaba.
