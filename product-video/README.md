# Maytu · Tour de cobros pendientes

Tour comercial vertical que muestra cómo consultar lo que falta cobrar y registrar un pago parcial. La composición usa la interfaz real de Maytu, las tarjetas verticales del [kit de marca](../brand/README.md) y las fuentes de la aplicación. El máster dura 39,5 segundos.

## Reproducir

Desde la raíz del repositorio, con Node 24, pnpm 10, Docker, curl y FFmpeg con libx264 instalados:

```sh
pnpm install --frozen-lockfile
npm --prefix product-video ci
cd product-video
npx playwright install chromium
npm run tour
```

El comando inicia PostgreSQL en un contenedor desechable con almacenamiento temporal. Usa únicamente el loopback y reserva los puertos 55173 y 53010 para la interfaz y la API. Reutiliza `pnpm db:seed:demo`, conserva dos estadías para que el cambio del saldo se lea con claridad, asigna al alojamiento un nombre ficticio y limpia los números de documento. Al terminar la captura, detiene ambos servidores y elimina el contenedor. Cada toma empieza con una base nueva. El video y las capturas quedan en directorios ignorados por Git.

- `out/maytu-cobros-pendientes.mp4` contiene el máster H.264, 1080 × 1920, 30 fps, yuv420p y faststart.
- `.work/screen.webm` y `.work/take.json` contienen la toma continua de Chromium y las posiciones y tiempos de los elementos destacados.
- `.work/verification.json` contiene los saldos antes y después y el importe registrado. La captura comprueba la respuesta de la API y los importes visibles en la interfaz. Hoy agrega por moneda los saldos positivos de las estadías registradas, incluidas las cerradas. Las reservas que aún no tienen estadía no aportan al total.

Para repetir solo la toma, ejecuta `npm run tour -- --capture-only`. Para volver a editar o exportar con la toma existente, ejecuta `npm run render`. El recorte y los acercamientos se aplican a la misma toma. La presentación usa el signo `$` en la captura. La API conserva la moneda y los importes del alojamiento ficticio. Para usar un Chromium compatible ya instalado en la máquina, proporciona su ruta absoluta en `TOUR_CHROMIUM`.

## Para otros tours

Usa el mismo entorno local y modifica `scripts/capture.ts` para recorrer la función del siguiente video. La captura guarda los tiempos y las posiciones de los elementos destacados. En `src/index.tsx` y `src/screen.tsx`, ajusta el guion, el orden de las escenas y qué controles quieres destacar. Puedes reutilizar las tarjetas de marca, los acercamientos, el resaltado y la exportación.

El cuaderno usa la tipografía manuscrita Caveat. Su licencia está en [Caveat-OFL.txt](assets/Caveat-OFL.txt).

## Música

El archivo de revisión se exporta en silencio por defecto. Una vez elegida una pista instrumental de charango con derechos para la distribución comercial, puedes volver a renderizar con su ruta local absoluta:

```sh
MAYTU_TOUR_MUSIC=/ruta/local/charango.wav npm run render
```

La versión con audio queda en `out/maytu-cobros-pendientes-con-musica.mp4`. La pista se nivela y se mezcla a volumen bajo con fundidos de entrada y salida. Conserva el archivo y la autorización de uso fuera del repositorio. El video no lleva locución.

## Prueba de ritmo y resaltado del tour de cobros

Desde `product-video/`, ejecuta `MAYTU_TOUR=cobros-revision npm run render` para reutilizar la toma de cobros existente. La prueba dura 39,5 segundos. Los tres títulos aparecen encima de la toma continua y se adelantan a la acción que presentan. El logo permanece en la esquina superior izquierda. El cuaderno aparece ampliado sobre el fondo de la placa y el glow se reserva para comparar el saldo inicial y el actualizado.

El archivo queda en `out/maytu-cobros-pendientes-revision.mp4` o en `out/maytu-cobros-pendientes-revision-con-musica.mp4` si indicas una pista con `MAYTU_TOUR_MUSIC`.

## Prueba de cobro antes de la salida

Desde `product-video/`, ejecuta `MAYTU_TOUR=cobros-rodrigo npm run tour`. El cuaderno ilustrado y la estadía real comparten el nombre de Rodrigo. La base local parte con un anticipo ficticio de $10.000. La captura registra el resto del pago, verifica que el saldo individual quede en cero y comprueba que el total de Hoy disminuya exactamente por ese importe.

La toma queda en `.work/rodrigo/`. Para reutilizarla, ejecuta `MAYTU_TOUR=cobros-rodrigo npm run render`. La prueba dura 24 segundos y queda en `out/maytu-cobros-rodrigo.mp4`, con el sufijo `-con-musica` si proporcionas `MAYTU_TOUR_MUSIC`.

Edita los títulos, las anotaciones del cuaderno y el cierre en [src/rodrigo-copy.ts](src/rodrigo-copy.ts). Después vuelve a renderizar con la misma toma. Los importes destacados se leen de la captura.

## Tour de reservas

Desde `product-video/`, ejecuta `MAYTU_TOUR=reservas npm run tour`. La captura prepara una parcela para carpa, una cabaña y una habitación compartida en el alojamiento ficticio. Busca el próximo fin de semana para dos huéspedes, confirma la cabaña y comprueba su aparición en el calendario por unidad. El calendario general muestra el estado de las mismas fechas.

El máster dura 45 segundos y queda en `out/maytu-reservas.mp4`. Para repetir únicamente el montaje con la toma guardada, ejecuta `MAYTU_TOUR=reservas npm run render`. La captura, los tiempos de las acciones y la verificación se guardan en `.work/reservas/`. Para una versión con una pista local autorizada, puedes combinar `MAYTU_TOUR=reservas` y `MAYTU_TOUR_MUSIC`.

## Un fin de semana en el camping

Desde `product-video/`, ejecuta `MAYTU_TOUR=fin-de-semana npm run tour`. La base desechable usa un reloj de demostración del viernes 1 al domingo 3 de enero de 2027. Playwright verifica las opciones para dos adultos y dos niños, ambos calendarios, la reserva de Alejandra en Ceiba 2, el ingreso con un pago de $10.000 y el saldo en cero antes de volver a Hoy.

Edita los textos en [src/weekend-copy.ts](src/weekend-copy.ts) y vuelve a exportar con `MAYTU_TOUR=fin-de-semana npm run render`. Si modificas los nombres en `weekendStory`, repite también la captura. El corte de 1:45 queda en `out/maytu-fin-de-semana.mp4`, con el sufijo `-con-musica` si proporcionas `MAYTU_TOUR_MUSIC`.

La versión de 1:42 reutiliza la misma toma con `MAYTU_TOUR=fin-de-semana-dinamico npm run render`. Carga `camping-referencia.png` y `domingo-referencia.png` desde `.work/storyboard-dinamico/` o desde la carpeta indicada en `MAYTU_WEEKEND_PHOTOS`.

### Un fin de semana con fotos y cuadernos de ImageGen (2:00)

El montaje muestra el calendario general de enero con reservas ficticias y la confirmación de Alejandra. La salida usa el modal de cobro y cierre. Hoy muestra la salida prevista de Carolina y la salida atrasada de Laura. Las capturas de esta versión quedan en `.work/fin-de-semana-fotos/`.

Desde `product-video`, prepara las fotos, captura el camping ficticio y exporta la composición.

```sh
node scripts/weekend-photos.ts
MAYTU_TOUR=fin-de-semana-fotos npm run tour -- --capture-only
MAYTU_TOUR=fin-de-semana-fotos MAYTU_TOUR_MUSIC=/ruta/local/pista.mp3 npm run render
```

Con la captura disponible, basta con repetir la última línea. Omite `MAYTU_TOUR_MUSIC` para exportar sin sonido. La salida con música queda en `out/maytu-fin-de-semana-fotos-con-musica.mp4`.

El [catálogo de Unsplash](assets/unsplash.json) incluye autores y enlaces originales. Para cambiar una foto, reemplaza el JPG de igual nombre en `.work/unsplash/`. El descargador conserva los archivos existentes. Actualiza también el crédito si eliges otra fuente. Los textos están en [weekend-copy.ts](src/weekend-copy.ts) y los tiempos y encuadres en [weekend-photos.tsx](src/weekend-photos.tsx). Los recortes se basan en la captura de 390 × 844. Revisa las tarjetas después de cambiar la interfaz o los datos.

### Copia para WhatsApp

El fotograma inicial debe mostrar la foto del camping, el logo y el título desde el primer instante. Para generar la copia vertical desde el máster con música, ejecuta en `product-video/`:

```sh
ffmpeg -i out/maytu-fin-de-semana-fotos-con-musica.mp4 \
  -vf 'scale=720:1280:flags=lanczos,setsar=1' -c:v libx264 -preset slow \
  -crf 17 -pix_fmt yuv420p -profile:v high -level:v 3.1 -maxrate 10M \
  -bufsize 12M -c:a copy -movflags +faststart out/Maytu-WhatsApp-Portada.mp4
```

En la [captura de referencia de la salida](validation/salida.png), el saldo de Alejandra es $30.600 después de un anticipo de $10.000. Al registrar el pago y cerrar, el saldo queda en cero y el pendiente global pasa de $42.600 a $12.000. Revisa los valores en `.work/fin-de-semana-fotos/verification.json`.
