# Maytu · Guía para tours de producto

El objetivo es que una persona que gestiona un camping o un pequeño alojamiento vea cómo se resuelve una situación concreta en Maytu, incluso si recibe el video por WhatsApp y lo mira sin sonido.

## Insumos de Codex / Remotion

- [tokens.json](tokens.json): roles de color, fuentes y el descriptor en `positioning.descriptor`. Usa `palette.light.background.default` para arena, `palette.light.navigation.main` para bosque profundo, `palette.light.navigation.contrastText` para crema y `palette.light.secondary.main` para acentos.
- [Logos con trazados](assets/logo/): `horizontal-light-outlined.svg` o `horizontal-dark-outlined.svg` según el fondo. Para raster, las versiones PNG equivalentes tienen transparencia.
- [Tarjetas](assets/video/): `tour-intro-vertical.png` y `tour-outro-vertical.png` (1080 × 1920, formato preferido para la serie); `tour-intro.png` y `tour-outro.png` (1920 × 1080 para horizontal). El descriptor es “Gestión de campings y pequeños alojamientos”; el cierre incluye `maytu.app`. Las versiones SVG editables permiten adaptar la apertura a cada tema; para portabilidad usa la versión outlined.
- Tipografía: carga las fuentes originales locales de [ui/public/fonts/](../ui/public/fonts/) con `@font-face` en la composición de Remotion. No descargues fuentes externas ni dependas de una conexión durante el render.

## Captura real

Para la serie comercial, captura la interfaz móvil real en un viewport de referencia de 390 × 844 con Playwright o grabación de pantalla del celular, a 30 fps, sin audio ni notificaciones y con datos de demostración aislados. Para otros proyectos en horizontal, puedes grabar 1920 × 1080 en OBS. Deja una pequeña pausa tras cada acción. Codex puede analizar fotogramas con FFmpeg y seleccionar los tramos útiles; solicita los tiempos clave si una acción no se entiende. No reconstruyas pantallas con componentes inventados ni simules funcionalidades que no existen.

## Edición y dirección visual

- Una situación por tour: consulta de disponibilidad, reserva o gestión de una estadía. Duración orientativa de la serie comercial: 35–45 s. Abre sobre el beneficio o la tarea, muestra la acción y su resultado, y termina con el descriptor y `maytu.app`.
- Apertura de 1,5–3 s y cierre de 2–3 s. La tarjeta de apertura genérica es opcional: si conviene entrar directo a la tarea, usa el logo y un título sobre el primer plano.
- En 1080p, usa Source Serif 4 600 para títulos de 56–72 px y Source Sans 3 600 para anotaciones de 42–50 px; cuerpo 400–500 de 36–44 px. Máximo dos líneas por mensaje, 3–5 s de lectura como punto de partida. Para otra resolución escala todos los valores proporcionalmente y prueba el resultado en un celular.
- Mantén un margen seguro mínimo de 96 px en los cuatro lados; en vertical aumenta los márgenes superiores e inferiores si la plataforma superpone controles. Si la anotación ocupa el espacio de un control, mueve la etiqueta o reserva una banda dedicada. Nunca cubras el dato, resultado o botón que estás explicando.
- Usa arena o papel como marco para grabaciones claras, y bosque profundo con crema para tarjetas de contraste. Si el texto se superpone al video, colócalo sobre fondo opaco de contraste suficiente.
- Usa acercamientos progresivos al control real (aprox. 1,15–1,5×) y vuelve a la vista general cuando cambie el contexto. Transiciones de 200–350 ms con aceleración/desaceleración suave; fundidos entre tarjetas. No uses zooms bruscos, rebotes, flashes, giros 3D ni movimientos solo decorativos.
- Identifica clics con un anillo breve y discreto de contraste suficiente; no reemplaces el cursor por un objeto protagonista. Dorado sobre oscuro, bosque sobre claro. Conserva la orientación de la pantalla y evita cortar información pertinente.
- Textos breves, afirmaciones concretas, español neutro y tuteo. Ejemplos: “Elige las fechas”, “Consulta las opciones disponibles”, “Tu reserva ya está registrada” (solo después de mostrar la confirmación real).

## Audio y exportación

No hay locución. La música debe ser instrumental, original o con derechos verificados para publicidad y distribución comercial; conserva su archivo y constancia de autorización fuera del repositorio público si corresponde. Busca un ambiente tranquilo y cálido, sin letra, evitando percusiones invasivas o sonidos de notificación. Los videos deben poder entenderse silenciados. Usa fundidos de entrada/salida y nivela sin picos ni clipping. Este kit no incluye una pista musical.

Master MP4 H.264 (yuv420p), 1080 × 1920 a 30 fps para la serie vertical (1920 × 1080 cuando se requiera horizontal) y AAC si hay audio. Activa faststart para reproducción web. Genera una segunda versión más liviana para WhatsApp si es necesario; no reduzcas la legibilidad por cumplir un tamaño arbitrario. Ajusta proporcionalmente la captura móvil al lienzo, sin recortar controles ni estirar la imagen; no recortes una captura horizontal automáticamente. Los márgenes, tiempos y tamaños de esta guía son recomendaciones de partida para videos y no design tokens de la UI.

## Revisión previa

- El flujo refleja lo que realmente hace el producto y no muestra datos personales, credenciales, clientes reales ni información sensible.
- Cada paso se puede entender sin sonido; las anotaciones y cifras son legibles al reproducir el MP4 en un teléfono.
- No hay cortes que oculten un resultado, clics desfasados ni zooms que recorten elementos importantes.
- Se respetan las variantes del logo, las fuentes, la paleta y el tono. La música tiene procedencia registrada y el archivo abre, se reproduce y finaliza correctamente.

