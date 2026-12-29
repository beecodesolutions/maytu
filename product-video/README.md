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
