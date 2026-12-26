# Tomato Live frontend
React, TypeScript, Vite, Tailwind. Requires Node 20+.

## Run
    npm install
    cp .env.example .env
    npm run dev      # http://localhost:5173
    npm run build

## Configuration
- `VITE_API_BASE_URL`: Spring Boot URL.
- `VITE_UI_PREVIEW=true`: dev server only, opens /customer, /restaurant, /rider, /admin without login.

## Backend integration (pending)
1. Set every path in `src/services/endpoints.ts` from your controllers.
2. Check HTTP methods and bodies in `src/services/*Service.ts`, and types in `src/types`.
3. Auth assumes `{ token }` and a JWT `role`/`roles`/`authorities` claim.
4. Tracking assumes SSE `data:` JSON matching `Tracking`; check `ORDER_STEPS`.
5. Allow CORS for the frontend origin, including the `Authorization` header.
6. Enforce roles on the server.
7. Payments, and location-based restaurant search, are not implemented.
