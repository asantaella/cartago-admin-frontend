# Cartago Admin Frontend

Frontend estático del admin de Medusa v1.20.11 para desplegar en Vercel.

## Estructura

- `src/admin/` — extensiones del admin (widgets, rutas, componentes).
- `medusa-config.js` — config mínima para que `@medusajs/admin` genere el build.
- `vercel.json` — rewrite a `index.html` para SPA routing.

## Variables de entorno

```bash
MEDUSA_ADMIN_BACKEND_URL=https://tu-backend.medusa.app
```

En local:

```bash
MEDUSA_ADMIN_BACKEND_URL=http://localhost:9000
```

## Scripts

```bash
# Build para producción (usa MEDUSA_ADMIN_BACKEND_URL del entorno)
yarn build

# Build para local
yarn build:local

# Dev server (puerto 7001 por defecto)
yarn dev
```

## Deploy en Vercel

1. Importar el repo en Vercel.
2. **Framework Preset:** Other.
3. **Build Command:** `yarn build`
4. **Output Directory:** `dist`
5. Agregar la variable de entorno `MEDUSA_ADMIN_BACKEND_URL`.
6. Configurar CORS en el backend de Medusa para permitir el dominio de Vercel.

## CORS en el backend

En `medusa-config.js` del backend:

```js
admin_cors: [
  "http://localhost:7001",
  "https://admin-tuapp.vercel.app",
  /^https:\/\/admin-tuapp-.*-tuusuario\.vercel\.app$/,
]
```
