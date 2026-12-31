# Maytu · Sitio comercial

Desde la raíz, con Node 24 y pnpm 10, ejecuta:

```sh
pnpm --filter @maytu/marketing generate
python3 -m http.server 4122 --bind 127.0.0.1 --directory marketing/dist
```

Abre [español](http://127.0.0.1:4122/) o [inglés](http://127.0.0.1:4122/en/). El servidor debe servir exclusivamente el contenido de dist. La vista previa usa noindex y el login actual. El servidor de Python es solo para desarrollo. Ejecuta `pnpm --filter @maytu/marketing test` para comprobar ambas configuraciones. [Decisiones, verificación y migración](../docs/landing/README.md).

## Materiales

- Los logos outlined y el favicon se copian del [kit](../brand/README.md). Los estilos de marketing son independientes de MUI. Los colores siguen la paleta editorial de la marca.
- Los dos WOFF2 son subconjuntos latinos de Source Sans 3 y Source Serif 4 de Adobe, con nombres internos modificados y licencias SIL OFL distribuidas desde [ui/public/fonts](../ui/public/fonts). Para actualizar los binarios, ejecuta `python3 fonts.py` aquí con fonttools y brotli. El sitio no requiere Python para generar HTML.
- Interfaz real de Maytu de la revisión [1df276d](https://github.com/beecodesolutions/maytu/commit/1df276d3280415c7a09492ead5e122bbe4fb9781). Material de BeeCode del 5 de diciembre de 2026, documentado en business-development, portfolio/maytu/capture-record.md. Playwright y MSW locales, fechas y nombres ficticios, datos de contacto vacíos. Imágenes originales dashboard-mobile-light, dashboard-desktop-light, reservations-desktop-light y stay-detail-desktop-light convertidas a WebP sin pérdida. Las vistas móviles de Reservas y Cuenta se capturaron el 30 de diciembre en una copia aislada de esa misma revisión a 390 × 844 px con Playwright y MSW. Datos ficticios de calendario y estadía, sin proxy de API ni conexión a producción. Revisar vigencia visual antes de publicar.
- Las fotos de La Ventana, Salkantay, Colonia Suiza y el café proceden de Unsplash. Se reutilizó la imagen del café del material local de product-video/assets/unsplash.json. [Licencia de uso comercial](https://unsplash.com/license). Se redimensionaron y codificaron en WebP. Las escenas ilustran el entorno, sin atribuir condición de cliente a ningún establecimiento. Las siluetas lejanas no son identificables.

| Archivo   | Lugar                    | Autor y fuente                                                                                                                                                                                                                   |
| --------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tayrona   | Cabo San Juan, Colombia  | [David Shankbone](https://commons.wikimedia.org/wiki/File:117_Tayrona_Park_Colombia_Campsite.JPG) · Original y recortes WebP bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Conservar el crédito del pie. |
| ventana   | La Ventana, México       | [Vagamood Sundaze](https://unsplash.com/photos/a-camper-parked-on-a-beautiful-beach-LckQGjVPpPU)                                                                                                                                 |
| salkantay | Salkantay, Perú          | [Michael Brawn](https://unsplash.com/photos/white-and-blue-dome-tent-on-green-grass-field-near-mountain-during-daytime-Wa11D3tv4cY)                                                                                              |
| cabin     | Colonia Suiza, Argentina | [Agustin Gorordo Coggiola](https://unsplash.com/photos/a-rustic-cabin-beside-a-serene-lake-in-a-forest-uy8p6Vr3Hks)                                                                                                              |
| coffee    | Café de camping          | [Erik Fabian](https://unsplash.com/photos/hands-pouring-coffee-from-a-moka-pot-into-mugs-dKhHIFuDF28)                                                                                                                            |

La foto de la casa rodante (journey.webp) fue aportada por Federico para esta sección del viaje familiar. Se conserva el encuadre original en WebP sin metadatos, con la placa cubierta de forma permanente.

El video publicitario queda fuera de esta entrega. Hay varios cortes locales en product-video/out. Antes de incorporarlo tras el recorrido, identificar el máster autorizado, revisar música, fotografías, lectura móvil y alternativa textual o subtítulos. Usar póster y cargar el archivo solo al solicitar reproducción. El relato comercial complementa las capturas.
