# Español de Maytu

- Escribe todos los textos dirigidos al usuario en español neutro. Usa el tuteo (tú) y evita el voseo (vos) y los regionalismos. Aplica esta regla a la interfaz y a los mensajes de validación y error de la API.

# Tipos y unidades de alojamiento

- Si un tipo tiene una sola unidad habilitada, usa el nombre del tipo para identificar el alojamiento. Selecciona la unidad automáticamente cuando el flujo la requiera y omite el selector y el nombre de la unidad, aunque el nombre de la unidad sea distinto. Cuando una lista ya está filtrada por tipo, omite también ese nombre en cada fila. Si hay varias unidades habilitadas, permite distinguirlas por nombre.

# MUI theme and visual styles

- Define all visual styling in `ui/src/app/theme.ts` and `ui/src/app/theme/`. Both light and dark themes must use the same shared definitions; keep palette values mode-specific where needed.
- Components select semantic MUI `variant`, `color` and `size` values, and reference shared `uiStyles` / `uiProps` from the theme. Do not define inline `sx`, `style`, local style objects, raw colors, font sizes/families/weights, spacing, dimensions, borders or state styling inside components. This includes slot props, charts and illustrations. SVG paths and viewBox geometry remain in the asset.
- Every text role has a named typography variant with an explicit font family and size in `theme/typography.ts`. Use editorial serif for prominent headings/branding; use sans-serif and tabular numerals for metrics, money and operational data. Never override typography locally to make a heading variant serve as a metric.
- Reuse existing theme styles first. If a role is missing, add a semantic variant, component override or shared named style to the theme instead of duplicating a component-specific definition. Parameterized theme styles accept only the state/data they need.
- Keep hover, focus, selected and disabled states in the theme. Preserve keyboard focus and check contrast in both modes, including hover states.
- After theme changes, run UI typecheck, lint and relevant tests. Keep `themeArchitecture.test.ts` enforcing the boundary; do not weaken it to permit local styles. Visually verify affected desktop/mobile layouts when browser tooling is available.

## Issues de GitHub

- Al crear o editar un issue, deja visible el objetivo en una o dos frases. Para un issue simple, esa descripción basta.
- Si el cambio necesita contexto, referencias técnicas o criterios de verificación, agrúpalos en un bloque colapsable «Guía para agentes». Usa la [plantilla de issue breve](.github/ISSUE_TEMPLATE/issue.md) como referencia.
- Al editar un issue existente, conserva las decisiones, las dependencias y el estado de sus casillas.

## Auditorías visuales

- Para repetir la auditoría, usa la [instalación de Impeccable fijada en el informe](docs/audits/2026-11-maytu-ui-ux.md#repetir-la-auditoría-con-codex).

## Marca y materiales comerciales

- Para logos, portadas, publicaciones, presentaciones y tours, consulta primero el [kit de marca](brand/README.md) y usa sus archivos de distribución. Los tokens del kit son una instantánea del tema, no una nueva fuente de verdad para la UI.
- Para producir videos sin locución a partir de grabaciones reales, sigue la [guía de tours](brand/video.md). No muestres datos reales sensibles ni inventes pantallas o funciones.
