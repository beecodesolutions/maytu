---
name: maytu-video
description: Crea y revisa guiones, storyboards, escenas y videos comerciales de Maytu al estilo del tour de Alejandra. Úsala para nuevos tours de producto, ajustes de montaje, capturas de demostración y entregas verticales para WhatsApp con Playwright y Remotion.
---

# Videos comerciales de Maytu

Trabaja desde la raíz de Maytu. Consulta `AGENTS.md`, `brand/README.md`, `brand/video.md` y `brand/tokens.json`. Para producir o exportar, lee `product-video/README.md`. Si existe, la referencia aprobada es `product-video/out/Maytu-WhatsApp-Portada.mp4`. El código de esa versión está en `product-video/src/weekend-photos.tsx`.

## Elegir el alcance

- Si se pide una idea o un guion, identifica la situación del dueño, la decisión que necesita tomar y el resultado que puede comprobar. Escribe la historia con las funciones que existen en la aplicación.
- Para un storyboard, muestra por escena el tiempo, el texto exacto, el encuadre, la acción y qué conecta con la escena siguiente. Usa esquemas mientras se eligen las fotos.
- Para un ajuste, conserva lo aprobado. Si se pide ver una placa, entrega un fotograma. Si se quiere evaluar movimiento, incluye unos segundos antes y después del cambio. Respeta las pausas de revisión solicitadas.
- Para un video completo, continúa hasta entregar el MP4 revisado. Evita pedir aprobación en cada etapa si el usuario ya autorizó avanzar.

## Construir la historia

Escribe en español latinoamericano neutro, con tuteo. La pieza debe entenderse sin sonido. En 35–45 segundos suele caber una pregunta concreta. Para 90–120 segundos, conecta varias funciones a través del mismo huésped o decisión. Alterna contexto, acción y resultado. Omite los pasos que no cambian lo que entiende el espectador.

En el tour de Alejandra, una consulta para cuatro abre el chat del camping. La familia duda entre casa rodante y cabaña. El encargado revisa las dos noches en el cuaderno. Recién entonces aparece Maytu y permite comparar opciones. El anticipo del viernes explica el saldo del domingo. La salida resuelve la cuenta individual y Hoy amplía la mirada al camping. Usa esta lógica causal con situaciones nuevas.

- Desde el primer fotograma deja una imagen legible, con la marca y el problema ya visibles cuando corresponda. En WhatsApp un fundido desde un color plano puede dejar la miniatura vacía. Mantén libre el centro para el botón de reproducción.
- Separa las conversaciones externas de la interfaz de Maytu. Si usas notificaciones, distingue remitentes con nombres y avatares y abre la misma conversación. Retira la marca antes del intercambio para evitar atribuir respuestas automáticas al producto.
- Mantén la continuidad de fechas, nombres, grupo, unidad, precios y pagos. Si vuelves a una página del cuaderno, deja antes espacio para lo que aparecerá después. Haz visible el paso del tiempo mediante luz, actividad o una indicación breve del día.
- Prefiere fotos reales de camping. Revisa los créditos de `product-video/assets/unsplash.json`. Reserva las imágenes generadas para recursos acordados, como el cuaderno. Nunca inventes pantallas, botones ni resultados.
- Da al título ventaja sobre la acción. Prueba 3–5 segundos para leer una idea y deja visible el resultado. Usa movimiento para dirigir la atención. Agrupa recortes relacionados sobre una misma superficie y conserva botones y tarjetas completos. Alterna tarjetas si todas juntas quedan pequeñas. Evita resaltar cada paso. En la versión aprobada, el saldo acumulado conserva su fondo original.

## Producir con lo existente

Desde `product-video/`, revisa estas piezas antes de crear otras.

| Tarea | Punto de partida |
| --- | --- |
| Texto y datos narrativos | `src/weekend-copy.ts` separa `photoCopy` y `weekendStory`. Centraliza el texto de cada nuevo tour en un archivo. |
| Captura y evidencia | `scripts/tour.sh`, `scripts/capture-weekend.ts` y `src/weekend-data.ts` preparan datos, tiempos y posiciones de los toques. |
| Dirección y montaje | `src/weekend-photos.tsx` contiene la secuencia y los componentes locales Conversation, Book, SearchSummary, Widget, Checkout y TodaySummary. Extrae solo lo que reutilices. |
| Marca, audio y exportación | `src/visuals.tsx`, `src/index.tsx` y `scripts/render.ts`. Al agregar un tour, revisa también los nombres admitidos en `scripts/tour.sh` y las rutas de captura. |

Usa Chromium móvil a 390 × 844 y el PostgreSQL desechable del tour con datos ficticios. Verifica que UI y API apunten al entorno local. Nunca accedas a producción. Graba el flujo real de forma continua y conserva las verificaciones del resultado en la API y la interfaz. Si solo cambia el montaje, reutiliza la toma. Si cambia la interfaz o un dato visible, repite la captura y revisa los recortes.

Para reproducir la versión de referencia desde `product-video/` con los requisitos del README instalados:

```sh
node scripts/weekend-photos.ts
MAYTU_TOUR=fin-de-semana-fotos npm run tour -- --capture-only
MAYTU_TOUR=fin-de-semana-fotos npm run render
```

La última línea basta para volver a renderizar con los recursos preparados. Usa `MAYTU_TOUR_MUSIC` solo con una pista local autorizada. Si falta, entrega una revisión silenciosa. Para revisar un tramo sin renderizar todo, usa `frameRange` en una copia temporal del renderizador dentro de `.work/`. A 30 fps, el intervalo de 10 a 15 segundos corresponde a los fotogramas 300 a 449, ambos incluidos.

## Revisar y entregar

- Comprueba en el MP4 la portada, cada transición, las fechas, los importes, la sincronización de los toques, la legibilidad en teléfono y el cierre con maytu.app. Revisa la música y los fundidos cuando haya audio.
- Para cobros, distingue las reservas futuras de las estadías registradas. Hoy suma los saldos positivos por moneda. Verifica el cambio exacto con datos aislados. En la historia de referencia, $40.600 menos $10.000 deja $30.600. Al cobrar y cerrar, la cuenta queda en $0 y Hoy pasa de $42.600 a $12.000.
- Ejecuta `npm run typecheck` si cambiaste código. Verifica con FFprobe la duración, la resolución y los códecs. El máster vertical usa 1080 × 1920 a 30 fps, H.264, yuv420p y faststart. El README incluye la copia para WhatsApp a 720 × 1280. Inspecciona también su primer fotograma.
- Entrega enlaces claros con duración y peso. Si la vista previa del chat falla, ofrece una copia liviana o un reproductor vertical con descarga. Para subir a Drive, confirma que el usuario autorizó esa entrega y verifica la cuenta, la privacidad y el tamaño del archivo. Conserva fuera de Git las grabaciones, los renders, los adjuntos privados y la música licenciada.
