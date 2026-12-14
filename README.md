# frontApp

Panel de administración de usuarios con Next.js 16 (App Router), TypeScript y Tailwind.
Consume la API de `../apiback`.

## Puesta en marcha

```bash
# 1. API (puerto 3001); ver ../apiback/README.md
cd ../apiback && docker compose up -d --wait && npm run migration:run && npm run seed && npm run start:dev

# 2. En otra terminal, el front (puerto 3000)
cd ../frontApp && npm install && cp .env.example .env.local && npm run dev
```

Abrir http://localhost:3000 y entrar con `admin@example.com` / `password`.

## Google Maps

El formulario de usuario rellena la dirección con el buscador o con un clic en el mapa.
Definir `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` en `.env.local`. En Google Cloud, el proyecto
de la clave necesita:

- facturación activada;
- **Maps JavaScript API**, **Places API (New)** y **Geocoding API** habilitadas;
- la clave restringida por sitio web (p. ej. `http://localhost:3000/*`) y a esas tres APIs.

La clave es visible en el navegador, por eso hay que restringirla. Para producción,
definir además `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` (por defecto usa `DEMO_MAP_ID`).

## Estructura

```
proxy.ts            redirecciones según exista la cookie de sesión
lib/                apiFetch / apiFetchInAction, nombre de la cookie, estilos
features/auth/      login y logout (Server Actions), cookie, formulario
features/users/     consultas, actions, validación, tabla, filtros, formulario
app/                rutas; solo componen lo de features/
```

## Sesión

- El JWT se guarda en una cookie `httpOnly` que caduca a la vez que el token.
- `proxy.ts` solo comprueba que la cookie exista; la validez la decide la API.
- Si la API rechaza el token, la sesión se cierra: al renderizar, a través de
  `/session-expired`; en una Server Action, directamente.
