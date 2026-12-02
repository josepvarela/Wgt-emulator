# WGT Emulator

Emulador web de aplicaciones `.wgt` para Samsung Tizen TV. Todo se ejecuta en el navegador, sin backend ni servicios de Vercel. La versión web se publica como sitio estático mediante GitHub Pages.

## Sitio web

Tras activar GitHub Pages y ejecutar el workflow de despliegue, el emulador estará disponible en:

`https://josepvarela.github.io/Wgt-emulator/`

## Uso

1. Abre la web y arrastra un `.wgt` o `.tpk` (o usa «Instalar app»).
2. Elige la resolución (720p, 1080p o 4K).
3. Controla la app con el mando virtual o el teclado.

| Tecla | Acción |
|---|---|
| Flechas / Enter | Navegación / OK |
| Esc / Retroceso | Atrás (10009) |
| 0–9 | Números |
| F1–F4 | Rojo, verde, amarillo, azul |
| Espacio | Play/Pausa |
| Re Pág / Av Pág | CH+ / CH− |

## Soporte de .tpk

Los `.tpk` se pueden instalar y aparecen en el launcher con la etiqueta **TPK**. El emulador lee `tizen-manifest.xml` (package, versión, tipo, perfil, privilegios e icono) y lo muestra al abrirlo. Los `.tpk` nativos o .NET **no se pueden ejecutar en el navegador**; si un `.tpk` incluye `config.xml` e `index.html`, se ejecuta como un `.wgt`.

## APIs emuladas

`tizen.application`, `tizen.tvinputdevice`, `tizen.systeminfo`, `tizen.power`, `tizen.ppm`, `webapis.productinfo`, `webapis.network`, `webapis.avplay` (sobre `<video>`).

## Desarrollo local

```bash
npm run dev
```

## Compatibilidad webOS / PalmServiceBridge

El emulador incorpora un puente HTTP para aplicaciones WGT que utilizan `PalmServiceBridge` y llamadas Luna. Las llamadas como `luna://com.notyitan.tv.service/home` se traducen al endpoint HTTP `<backend>/<método>`.

En **Opciones** configura:

- **Backend webOS / Xuper TV**: URL base del servicio. Por defecto `http://127.0.0.1:8910` (localhost de la máquina donde se abre el navegador, no el servidor de GitHub Pages).
- **Método**: GET (formato compatible con el fallback HTTP actual de Xuper TV) o POST.
- **Headers HTTP**: objeto JSON para añadir los encabezados de autenticación que proporcione el operador del backend.
- **Tiempo de espera / sondeo**: timeout y frecuencia de consulta para simular suscripciones Luna.

El puente conserva callbacks de éxito/error, entrega errores HTTP con su código y mensaje, y permite cancelar las suscripciones. Las suscripciones se simulan mediante sondeo periódico porque un backend HTTP REST no implementa por sí mismo el bus Luna.

**Proxy CORS:** En Opciones puedes configurar un proxy HTTPS para solicitudes HTTP/HTTPS externas que bloqueen CORS. De forma predeterminada se usa `https://corsproxy.io/?url=`; puedes cambiarlo o dejar el campo vacío para desactivarlo. El proxy se aplica a `fetch`, `XMLHttpRequest` y solicitudes HLS/medios externas; las direcciones locales y privadas se mantienen directas. Usa un proxy de confianza: el proveedor puede ver las URL y el contenido que reenvías. El proxy público puede tener límites de uso y no garantiza compatibilidad con todos los servidores, encabezados, rangos o streams.

**Importante:** GitHub Pages solo aloja archivos estáticos. No ejecuta funciones de servidor ni ofrece un proxy CORS propio. El proxy configurado es un servicio externo, no una función de Pages. El emulador no crea ni adivina credenciales o permisos: un HTTP 401/403 significa que el servidor rechazó la petición. Para acceder desde una página HTTPS a un backend local, el navegador también puede exigir CORS y permisos de acceso a red local.

## Reproducción multimedia

La capa `webapis.avplay` utiliza el elemento `video` del navegador y HLS.js cuando Media Source Extensions están disponibles. La compatibilidad depende de los códecs que soporte el navegador (por ejemplo, HEVC/H.265 y AC-3/E-AC-3 pueden no estar disponibles en Chrome de escritorio). DRM y decodificación propietaria de la TV no se emulan.

## APK de Android

El workflow `.github/workflows/build-apk.yml` copia `public/index.html` de `main`, lo empaqueta con Capacitor (WebView, horizontal) y compila un APK de depuración.

- Se ejecuta en cada push a `main` que toque `public/` o el workflow, o a mano desde Actions → Build APK → Run workflow.
- El APK queda como artefacto del run y en la release `apk-latest`.
- Instálalo permitiendo «orígenes desconocidos». Está firmado con la clave de depuración.

## Limitaciones

- Recursos cargados dinámicamente por JS (p. ej. `img.src = "x.png"`) pueden no resolverse.
- DRM, HbbTV y APIs de dispositivo reales no están disponibles.
- Los servicios remotos que no permitan CORS no se pueden consultar directamente desde el sitio estático.

## Licencia

MIT
