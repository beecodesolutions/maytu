# Maytu · Kit de marca

Maytu · Gestión de campings y pequeños alojamientos

Una bitácora digital para organizar las reservas, la ocupación, las estadías y los cobros de campings y pequeños alojamientos independientes.

## Posicionamiento

El descriptor de marca es **Gestión de campings y pequeños alojamientos**. Los campings siguen siendo el público original y diferencial de Maytu; también se dirige a hostales, cabañas, pequeños hoteles y otros alojamientos independientes, con unidades privadas o compartidas. Evita limitar las comunicaciones generales a parcelas o carpas: muestra los problemas comunes de gestión y utiliza ejemplos específicos cuando el público lo requiera.

## Identidad

**Páginas que abrazan**: un cuaderno abierto que evoca organización y refugio. La [referencia conceptual](references/paginas-que-abrazan.jpg) explica la idea original; sus pantallas son ilustraciones, no capturas del producto. El kit distribuye las tres rutas SVG que usa hoy [MaytuBrand](../ui/src/components/MaytuBrand.tsx), con la página superior derecha en dorado sólido. El vector de la aplicación está documentado como provisional: estas variantes no implican que se haya aprobado un nuevo trazado.

El wordmark es siempre **maytu** en minúsculas, en Source Serif 4 Bold (700). En los recursos de gran formato se ha abierto el espaciado óptico a 0 em para evitar uniones entre letras; la aplicación conserva su ajuste -0,04 em. Source Serif 4 (600–650) se reserva para titulares editoriales y Source Sans 3 (400–700) para textos funcionales, descripciones, cifras y anotaciones. Las cifras en tablas y métricas usan números tabulares.

Los archivos de las fuentes ya están en [ui/public/fonts/](../ui/public/fonts/) junto a sus licencias SIL OFL. No se duplican aquí.

[![Variantes del símbolo y wordmark](validation/logos.png)](validation/logos.png)

## Paleta

La fuente de verdad para la interfaz es [theme.ts](../ui/src/app/theme.ts) y su [documentación](../docs/maytu-design-system.md). [tokens.json](tokens.json) es una instantánea generada de los roles cromáticos seleccionados en ambos modos, las familias tipográficas, las variantes del logo y el descriptor comercial; está pensada para agentes, videos, web y otros materiales. No es un segundo tema de la aplicación.

| Color | HEX | Uso |
| --- | --- | --- |
| Bosque | `#35644B` | Logo e identidad sobre claro, acciones y selección en modo claro |
| Bosque profundo | `#18382B` | Navegación en ambos temas, portada y cierre de video |
| Dorado | `#DDB575` | Página superior derecha, acentos discretos |
| Arena | `#F6F1E8` | Fondo editorial y superficie general clara |
| Papel | `#FFFDFA` | Superficie clara elevada |
| Crema | `#F5E7D0` | Logo y texto sobre el fondo bosque profundo |
| Verde tinta | `#253C30` | Texto principal claro |
| Salvia | `#A9C3AC` | Acciones/selección en oscuro; detalle secundario |
| Vino | `#963D5A` / `#E86684` | Acentos de ocupación y gráficos (claro/oscuro) |
| Carbón cálido | `#211E1A` / `#2C2823` | Fondo y superficie de la interfaz oscura |

Error, aviso, éxito e información conservan sus roles semánticos del tema. No se usan como colores decorativos. El dorado no reemplaza el verde de las acciones. El fondo carbón de la UI oscura no es el mismo que el bosque profundo de la navegación.

## Recursos

| Carpeta | Contenido |
| --- | --- |
| [Logo](assets/logo/) | Isotipo, logos horizontales y verticales; acabados `light`, `dark`, `mono-forest`, `mono-cream`. SVG, SVG con wordmark a trazados (`-outlined`) y PNG transparente. El isotipo ya es vectorial. |
| [Avatar y favicon](assets/avatar/) | Avatares sobre bosque y arena: SVG y PNG de 256, 512 y 1024 px. Favicon SVG, ICO de 16/32/48 px y app icon SVG. |
| [Portadas](assets/cover/) | Portada comercial de 1600 × 500 px, SVG editable, SVG con texto a trazados y PNG. |
| [Video](assets/video/) | Tarjetas de apertura y cierre horizontales de 1920 × 1080 px y verticales de 1080 × 1920 px en SVG editable, SVG a trazados y PNG; [guía de producción audiovisual](video.md). |
| [Referencias](references/) | Lámina conceptual original (copia JPEG) y [pautas de fotografía editorial](references/photography/README.md). |
| [Validación](validation/) | Láminas de revisión visual de variantes, tamaños, paleta, avatares, portada y tarjetas. |
| [Regeneración](scripts/build.py) | Genera los recursos de distribución a partir de los paths, colores y fuentes del producto. |

[![Paleta y aplicaciones de marca](validation/applications.png)](validation/applications.png)

## Uso y exportación

- `light`: sobre arena, papel o blanco. `dark`: sobre bosque profundo o fondo oscuro con suficiente contraste. Usa las versiones `mono-forest` y `mono-cream` cuando se requiera una tinta o se reduzca mucho el tamaño.
- Escala el logo proporcionalmente. Deja un área libre alrededor de al menos ¼ del ancho del isotipo; el margen interno de los archivos cuenta. Usa el isotipo solo cuando no haya espacio para el wordmark. Por debajo de 32 px, prioriza la versión monocromática. No estires, gires, alteres trazos ni añadas contornos, degradados o sombras.
- Para distribución usa los SVG `-outlined.svg` y los PNG (no dependen de fuentes instaladas). Edita los SVG con texto si necesitas cambiar una tarjeta o portada; carga las fuentes originales, conserva una copia editable y exporta el texto convertido a trazados. En los editores las fuentes pueden figurar como “Source Serif 4 Variable” y “Source Sans 3”.
- Tanto el favicon SVG como el app icon SVG son copias de los originales públicos de la aplicación; conservan su dorado histórico `#B58A53` y el verde `#244C3A`. Los logos y avatares comerciales usan el dorado vigente `#DDB575` del tema. Esta diferencia está pendiente de unificación cuando se revise el vector definitivo, no se corrige mediante un cambio silencioso de UI.
- Exporta PNG con transparencia para logos, preservando la relación original. Ejemplo: `inkscape brand/assets/logo/horizontal-light-outlined.svg --export-area-page -w 1200 -o /tmp/maytu-horizontal.png`.
- Mantén la fotografía cálida, natural y cotidiana. En demostraciones de producto, prioriza capturas reales autorizadas y datos ficticios.

## Personalidad y tono

Maytu es cálido, práctico y sereno: orden sin complicaciones. Habla de situaciones reales (reservas, llegadas, disponibilidad, cobros) en lugar de prometer transformaciones abstractas. Evita anglicismos, jerga técnica, superlativos y afirmaciones no verificadas.

La comunicación dirigida a propietarios y gestores de campings y pequeños alojamientos usa español neutro y tuteo, coherente con [AGENTS.md](../AGENTS.md). “Consulta la disponibilidad” o “Registra una reserva” son ejemplos de tono. El descriptor es funcional; en campañas generales puedes usar mensajes centrados en huéspedes y beneficios compartidos, como “Menos cuentas. Más tiempo para tus huéspedes”.

## Mantenimiento y comprobaciones

Ejecuta desde el repositorio:

```sh
# Requiere Python 3, fonttools, brotli, Pillow e Inkscape en PATH.
python3 brand/scripts/build.py
```

El script toma los colores literales de ambos temas, los paths actuales de `MaytuBrand.tsx` y las fuentes WOFF2 del producto; no modifica archivos de aplicación. Si cambia la forma del tema o el logo, revisa el generador y regenera el kit, no edites a mano las salidas. Revisa las láminas y las exportaciones al tamaño de uso antes de distribuirlas.

Contrastes calculados sobre valores sRGB: Bosque–Arena 6,07:1; Crema–Bosque profundo 10,51:1; Dorado–Bosque profundo 6,67:1; Dorado–Arena 1,71:1. El último par se reserva para acentos no informativos. Para texto y señales relevantes busca un contraste de al menos 4,5:1.

Pendiente de validación del fundador: el trazado definitivo a partir de la lámina conceptual y las propuestas de portada/tarjetas. Este incremento no cambia código, rutas, fuentes ni estilos de la aplicación.

