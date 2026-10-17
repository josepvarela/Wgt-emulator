# WGT Emulator

Emulador web de aplicaciones `.wgt` para Samsung Tizen TV. Todo se ejecuta en el navegador: no hay backend.

## Uso

1. Abre la web y arrastra un `.wgt` (o usa «Abrir .wgt»).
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

## APIs emuladas

`tizen.application`, `tizen.tvinputdevice`, `tizen.systeminfo`, `tizen.power`, `tizen.ppm`, `webapis.productinfo`, `webapis.network`, `webapis.avplay` (sobre `<video>`).

## Desarrollo local

```bash
npm run dev
```

## Despliegue en Vercel

1. Sube el repo a GitHub.
2. En Vercel: **Add New → Project**, importa el repo.
3. Framework Preset: **Other**. No necesita build; `vercel.json` ya indica `public` como salida.

O con la CLI: `npx vercel --prod`.

## Limitaciones

- Recursos cargados dinámicamente por JS (p. ej. `img.src = "x.png"`) pueden no resolverse.
- DRM, HbbTV y APIs de dispositivo reales no están disponibles.

## Licencia

MIT
