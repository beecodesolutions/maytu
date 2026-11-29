# Auditoría visual y UX de Maytu

**Fecha de revisión** · 27–28 de noviembre de 2026  
**Aplicación** · [Maytu en producción](https://www.maytu.app/)  
**Código consultado** · [Maytu en b3d68fa](https://github.com/beecodesolutions/maytu/tree/b3d68fa)

## Resumen

Maytu ya tiene una identidad reconocible. El verde bosque, las superficies cálidas, Source Serif 4 y el paisaje ilustrado conectan el producto con los alojamientos y el camping. En escritorio, el calendario y el detalle del día funcionan bien en paralelo. La cotización explica el importe con desglose y total destacado.

Las mejoras de mayor impacto están en el trabajo diario desde el teléfono. El primer pantallazo de Hoy oculta las salidas atrasadas, Estadías pierde saldos y extras, y el botón de cotización tapa parte de la leyenda del calendario. Resolver esos tres problemas y unificar las fechas del flujo reduce fricción antes de ampliar la dirección de arte.

## Método y alcance

- Dos revisiones independientes de crítica visual y auditoría técnica con Impeccable oficial para Codex 4.11.1. Se verificaron la instalación, la ejecución del motor y el acceso a producción.
- Playwright 1.65.1 y Chromium 156. Inspección visual de Acceso, Hoy, Estadías, Reservas y Configuración (General, Alojamientos y Extras) en claro y oscuro, a **1440 × 900** y **390 × 844**. Se revisaron también los cuatro pasos de cotización y el detalle confirmado.
- La primera pasada fue de lectura. En la ampliación autorizada se creó una reserva ficticia desde móvil y se comprobó en una sesión nueva que figuraba como confirmada, con el total cotizado y sin pagos registrados. En claro se recorrió la cotización y se reabrió el detalle existente.
- El repositorio aportó contexto de tema, formularios, rutas y componentes. El equipo no ejecutó Maytu en local ni cambió código durante la auditoría.
- El teléfono fue emulado. La revisión no incluyó un dispositivo físico, pruebas exhaustivas de teclado o lector de pantalla ni mediciones de Core Web Vitals. Este documento omite credenciales, identificadores y capturas de las pantallas autenticadas.

## Evaluación heurística

**25/40 en ambos temas** según la escala de Impeccable.

| Heurística | /4 | Observación |
|---|---:|---|
| Estado del sistema | 3 | Fecha, selección y recuentos visibles. Las salidas atrasadas quedan fuera de la primera vista móvil. |
| Lenguaje familiar | 3 | Camas, grupos y estadías son claros. La zona horaria aparece como identificador técnico. |
| Control y libertad | 3 | Historial y filtros reiniciables. El código incluye cancelación de diálogos. |
| Consistencia | 3 | Navegación, componentes y tema coherentes. El rosa sirve para selección y para distintos datos operativos. |
| Prevención de errores | 3 | Campos acotados, avisos de vigencia, aceptación del precio y confirmaciones en acciones de salida. |
| Reconocimiento | 2 | Filtros móviles y acciones con iconos sin texto visible. Extras queda fuera de la franja inicial de pestañas. |
| Eficiencia | 2 | El saldo deja de ser comparable por fila en móvil. |
| Estética y jerarquía | 3 | La marca tiene carácter. Las tarjetas y los bloques vacíos compiten en peso con las excepciones del día. |
| Recuperación | 2 | El código contempla reintentos y validación. La prueba en producción no cubrió fallos inducidos. |
| Ayuda contextual | 1 | Hay notas en ajustes. Faltan indicaciones visibles al interpretar ciertos estados o acciones. |

## Auditoría técnica

**12/20 en ambos temas.** Accesibilidad 2/4, rendimiento 2/4, tema 3/4, responsive 2/4 e integridad 3/4.

- En las seis rutas principales, el ancho del documento correspondió al viewport en los dos tamaños. Persisten superposiciones y ocultación de información dentro de las vistas.
- El escaneo estático de la UI devolvió cero coincidencias. En el navegador, Impeccable emitió **18 avisos** en oscuro y **30** en claro para las 12 combinaciones de ruta y tamaño por tema. En ambos señaló el nombre del alojamiento encima del título. En claro añadió 12 avisos por el fondo crema. Ambos elementos cumplen un propósito de orientación o identidad. Las señales restantes se concentraron en jerarquía de encabezados, paneles anidados en Extras y cortes de texto en pantallas estrechas.
- Axe no devolvió infracciones automáticas en las vistas medidas. Algunas comprobaciones de ARIA y contraste quedaron pendientes de revisión manual.
- En claro, el contorno sin foco de **Entrada** dio aproximadamente **1,75:1** sobre el fondo. El foco verde es visible. Un token funcional de al menos **3:1** debe diferenciar el control del fondo cuando el contorno identifica el campo.
- En el calendario, **Sin disponibilidad** en oscuro da aproximadamente **3,6:1** según los tokens para numerales de tamaño normal. En claro, la combinación nominal da **5,73:1**. El estado oscuro debe verificarse también al renderizar una fecha real con ese estado. En ambos temas, añadir una marca visible además del color y conservar el nombre accesible.
- En móvil, los filtros medidos fueron de **33 × 33 px** y las celdas del calendario de aproximadamente **42 × 44 px**. Las etiquetas en filtros y un mayor objetivo táctil ayudarían a reconocerlos y accionarlos.
- Las dos fuentes WOFF2 transferibles suman aproximadamente **578 KiB** y se sirven con revalidación. Conservar las familias y el intercambio de fuente, reducir archivos según los caracteres y pesos utilizados y versionarlos para caché prolongada.
- La selección manual de apariencia se pierde tras recargar. Se reprodujo al elegir oscuro durante el horario del tema claro y volver a cargar la página.

## Recomendaciones por funcionalidad

**P1** indica una fricción operativa importante o una barrera de accesibilidad. **P2** indica una mejora posterior. El esfuerzo es relativo y sirve para ordenar el trabajo.

| Área | Recomendación | Prioridad · esfuerzo | Seguimiento |
|---|---|---|---|
| Hoy | Abrir «Turno de hoy» con la excepción más importante. En la demo, cuatro salidas atrasadas quedaban debajo de dos secciones vacías. Resumir los ceros en una línea. | P1 · Medio | [#60](https://github.com/beecodesolutions/maytu/issues/60) |
| Hoy y Estadías | Reservar espacio para «Registrar ingreso». En móvil se superpone al resumen y en escritorio puede cubrir una acción de salida. | P1 · Medio | [#61](https://github.com/beecodesolutions/maytu/issues/61) |
| Hoy | Extender el paisaje a mañana, tarde y noche, conservar el nombre del alojamiento y compactar la cabecera móvil. Para un turno sin movimientos, usar una viñeta de sendero y un texto breve. | P2 · Bajo–medio | [#62](https://github.com/beecodesolutions/maytu/issues/62), [#63](https://github.com/beecodesolutions/maytu/issues/63) |
| Estadías | Mostrar saldo y moneda por fila en móvil, con «Por cobrar» o «A favor». Conservar el recuento de extras cuando exista y el total en Historial. | P1 · Bajo–medio | [#64](https://github.com/beecodesolutions/maytu/issues/64) |
| Estadías | Dar una entrada explícita a «Ver estadía», etiquetar «Registrar salida» como acción secundaria y mostrar «Camping» y «Habitaciones» en los filtros. | P1/P2 · Bajo–medio | [#65](https://github.com/beecodesolutions/maytu/issues/65), [#66](https://github.com/beecodesolutions/maytu/issues/66) |
| Reservas | Dar una franja a «Cotizar reserva», conservar visible la leyenda y acercar el resumen de la fecha elegida en móvil. Mantener la vista en paralelo en escritorio. | P1 · Medio | [#59](https://github.com/beecodesolutions/maytu/issues/59), [#68](https://github.com/beecodesolutions/maytu/issues/68) |
| Calendario | Usar formas distintas para Libre, Parcial y Sin disponibilidad, conservar las etiquetas accesibles y corregir el contraste en oscuro. | P1 · Bajo–medio | [#67](https://github.com/beecodesolutions/maytu/issues/67) |
| Cotización | Mostrar fechas inequívocas en español desde la búsqueda hasta la confirmación. En Chromium, el 9 de diciembre se veía como 12/09/2026 y en el último paso como 2026-12-09. Repetir un resumen como «9 dic → 10 dic · 1 noche». | P1 · Bajo–medio | [#69](https://github.com/beecodesolutions/maytu/issues/69) |
| Opciones disponibles | Usar miniaturas reales de las unidades con pictograma de respaldo y precios alineados. Diferenciar dormitorios y unidades privadas, pluralizar cada cantidad y reservar avisos para capacidad insuficiente. | P2 · Bajo–alto | [#70](https://github.com/beecodesolutions/maytu/issues/70), [#71](https://github.com/beecodesolutions/maytu/issues/71), [#92](https://github.com/beecodesolutions/maytu/issues/92) |
| Búsqueda vacía | Ofrecer «Cambiar fechas» o «Ver todos los tipos» según la causa y usar una viñeta discreta. | P2 · Bajo–medio | [#72](https://github.com/beecodesolutions/maytu/issues/72) |
| Datos de la reserva | Mostrar «Paso N de 4», llevar el foco al nuevo encabezado, agrupar campos opcionales y mantener el resumen y la aceptación del precio junto a la acción final. | P2 · Bajo–medio | [#73](https://github.com/beecodesolutions/maytu/issues/73), [#74](https://github.com/beecodesolutions/maytu/issues/74) |
| Detalle confirmado | Priorizar «Confirmada», fechas y saldo pendiente en la primera vista móvil. Llevar la referencia a una acción secundaria de copiado. | P2 · Bajo–medio | [#75](https://github.com/beecodesolutions/maytu/issues/75) |
| Configuración | Hacer visibles General, Alojamientos y Extras a 390 px. Mostrar zonas horarias legibles, aplicar el formato numérico del país del alojamiento y mantener explícito el código de moneda. | P2 · Bajo–medio | [#77](https://github.com/beecodesolutions/maytu/issues/77), [#80](https://github.com/beecodesolutions/maytu/issues/80) |
| Alojamientos | Agrupar camping, dormitorios y unidades privadas. Explicar el efecto de activar o desactivar y usar miniaturas opcionales compartidas con el cotizador. | P2 · Bajo–medio | [#78](https://github.com/beecodesolutions/maytu/issues/78), [#79](https://github.com/beecodesolutions/maytu/issues/79) |
| Extras | Corregir el salto de encabezados, aplanar paneles y separar la unidad de cobro del título. En listas vacías, sugerir un ejemplo y ofrecer «Crear extra». | P2 · Bajo | [#81](https://github.com/beecodesolutions/maytu/issues/81), [#82](https://github.com/beecodesolutions/maytu/issues/82) |
| Acceso y pictogramas | Probar una foto real de llegada con un recorte bajo en móvil. Crear una silueta propia para carpa, litera y cabaña. Mantener Lucide para acciones generales. | Arte · Medio | [#83](https://github.com/beecodesolutions/maytu/issues/83), [#84](https://github.com/beecodesolutions/maytu/issues/84) |
| Tema y controles | Definir funciones de color en el tema compartido, reforzar los campos activos en claro y persistir la preferencia Automático, Claro u Oscuro. | P1/P2 · Bajo–medio | [#85](https://github.com/beecodesolutions/maytu/issues/85), [#90](https://github.com/beecodesolutions/maytu/issues/90), [#91](https://github.com/beecodesolutions/maytu/issues/91) |
| Tipografía | Mantener Source Serif 4 para títulos y Source Sans 3 con cifras tabulares para operación. Optimizar pesos y caracteres, comprobando la cobertura regional. | P2 · Medio | [#86](https://github.com/beecodesolutions/maytu/issues/86) |

## Dirección de arte

**Refugio contemporáneo** es la recomendación principal. Conserva el verde bosque de navegación, la salvia para selección en oscuro, el marfil en claro y la serif editorial. En Hoy, compactar el grabado del paisaje para exponer el turno. En Reservas, usar una base neutra y señales semánticas. Reservar ocre para disponibilidad parcial, arcilla para atención y rosa para acentos de marca. Validar contraste en ambos temas. [#87](https://github.com/beecodesolutions/maytu/issues/87)

**Cuaderno de ruta** explora marfil, tinta y terracota. Una trama topográfica tenue en Acceso aporta textura. Reservas toma la estructura de una agenda impresa y Estadías usa alineación y separadores para comparar montos. [#88](https://github.com/beecodesolutions/maytu/issues/88)

**Hospitalidad local** da protagonismo a fotografías o grabados del establecimiento en Acceso y estados de incorporación. En Alojamientos y el cotizador, las miniaturas y los pictogramas ayudan a reconocer el inventario. En las listas densas basta el pictograma junto al nombre. [#89](https://github.com/beecodesolutions/maytu/issues/89)

## Microinteracciones

| Operación | Señal de confirmación | Seguimiento |
|---|---|---|
| Reserva | Desplegar un banderín breve junto a «Reserva confirmada», con alojamiento, fechas y «Ver reserva». | [#76](https://github.com/beecodesolutions/maytu/issues/76) |
| Check-in | Actualizar el contador y resaltar la nueva estadía activa. Retirar la llegada esperada si corresponde y mostrar «Ingreso registrado». | [#54](https://github.com/beecodesolutions/maytu/issues/54) |
| Check-out | Retirar la fila de activas con una transición breve y mostrar «Salida registrada», saldo final y acceso al historial. | [#55](https://github.com/beecodesolutions/maytu/issues/55) |

Como punto de partida, usar **150–250 ms** tras la confirmación del servidor. Con movimiento reducido, aplicar inmediatamente el mismo cambio y mostrar el mismo texto.

## Implementación y verificación

El [sistema de diseño de Maytu](../maytu-design-system.md) centraliza la paleta, tipografía, espaciado y estados en el tema MUI. Seguir [AGENTS.md](../../AGENTS.md), reutilizar variantes semánticas y mantener los estados de foco, selección y deshabilitado en el tema compartido.

Para cada cambio visual, comprobar claro y oscuro a 1440 × 900 y 390 × 844. En los flujos, incluir estados de carga, vacío, error y confirmación cuando correspondan. Validar contraste y navegación por teclado en las superficies afectadas. Usar datos de prueba para las operaciones que crean o modifican reservas y estadías.

La gestión del trabajo está en [los issues de Maytu](https://github.com/beecodesolutions/maytu/issues). Las tareas se vincularon cuando correspondía a [Gestión de reservas #17](https://github.com/beecodesolutions/maytu/issues/17), [Cobros de reservas #18](https://github.com/beecodesolutions/maytu/issues/18), [Configuración de alojamientos #19](https://github.com/beecodesolutions/maytu/issues/19) y [Configuración del camping #21](https://github.com/beecodesolutions/maytu/issues/21).

## Repetir la auditoría con Codex

Desde la raíz del repositorio, instala para Codex la versión de Impeccable usada en la auditoría:

```sh
npx impeccable@4.11.1 install --providers=codex --scope=project --no-hooks
```

El instalador deja la skill en `.agents/skills/impeccable/`, una carpeta local excluida de Git. Abre una sesión nueva de Codex desde la raíz del repositorio y busca Impeccable en `/skills`.

- `$impeccable critique` orienta la revisión visual y heurística. Indica la pantalla, el tema y los tamaños que se van a comparar.
- `$impeccable audit` guía la revisión técnica. Para repetir solo el escaneo estático desde la terminal, ejecuta `.agents/skills/impeccable/scripts/impeccable detect --json ui/src`.
- Si el motor oficial aún no está instalado, el lanzador lo descarga al ejecutarse por primera vez. Si el directorio personal es de solo lectura, asigna un directorio de caché escribible a `IMPECCABLE_HOME`.

Consulta las [instrucciones oficiales de instalación para Codex](https://github.com/pbakaus/impeccable#installation) si necesitas reinstalar o actualizar la skill.
