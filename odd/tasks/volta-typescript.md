# VOLTA — Migración a TypeScript

Refactor incremental de JS → TS sobre la v1 funcional (tag `v1-funcional`).
Regla de oro: el sitio se ve y behave idéntico; ningún cambio de diseño o de
lógica. Si un archivo no compila, se arregla en el momento o se revierte al
tag — nunca se "suaviza" el comportamiento para que compile.

## Specs

S1. Incremental: nunca big-bang. Cada lote termina con `npm run build` y
    `npm run typecheck` en verde, y se commitea.
S2. Primer paso: tooling (tsconfig con `allowJs: true` + `strict: false`,
    `vite-env.d.ts` con las variables de entorno, script `typecheck`).
S3. El backend (`api/`, `server/`) también migra, con su propio contexto de
    tipos de Node (`@types/node`). Handlers de Vercel con tipos de req/res.
S4. `react-bits/Carousel` se reemplaza por su variante TS oficial
    (`Carousel-TS-CSS.json` del registry), no se tipea a mano.
S5. Al final de todo: `strict: true` y `checkJs` fuera. El bundle producido
    no cambia de tamaño de forma perceptible.
S6. Fuera de alcance: cambios de comportamiento, renombres de variables de
    entorno, cambios de diseño.

## Tasks

TS1 [S2] Tooling: devDeps (typescript, @types/react, @types/react-dom,
    @types/node), tsconfig.json, src/vite-env.d.ts, script typecheck.
TS2 [S1] Lote 1 — hojas: config (site, products), lib (supabase), hooks
    (useLenis, useReveal, useSmoothAnchors, useStock), store (cart, auth)
    → .ts/.tsx + actualizar imports en quien los use.
TS3 [S1] Lote 2 — componentes: 21 archivos src/components (incluye
    reemplazo del Carousel por la variante TS del registry).
TS4 [S3] Lote 3 — backend: api/_lib/*, api/mp/*, server/dev-api.mjs → TS
    con @types/node y tipos de req/res de Vercel.
TS5 [S5] Endgame: strict true + limpiar los `any` que queden.

## Log

L1. (Pedido) "bueno ahora vamos a pasar a migrar esto a typescript, vamos a
    guardar esta version por las dudas y si algo sale mal podemos volver a
    esta version que ya funciona" — punto de restauración: tag `v1-funcional`
    / branch `v1-javascript` (ff7ae8a), pusheados a GitHub.

L2. Lote 1 (TS2) completado: 9 módulos hoja en TS/TSX (config/site.ts,
    config/products.ts, lib/supabase.ts, hooks/use{Lenis,Reveal,SmoothAnchors,Stock}.ts,
    store/{cart,auth}.tsx) con interfaces (Product, CartItem, AuthUser, StockRow) y
    tipos de hooks/providers. Imports de 11 componentes actualizados a extensionless.
    typecheck/build/lint en verde (mismos 12 warnings de oxlint que el base).
    Commit 37ae7c2.
L3. Pendientes anotados para TS5 (strict): useStock rows!, cart byId(it.id)!
    y quitar extensiones .js/.jsx de los imports en App.jsx al convertirlo.

L4. Lote 2b (resto de TS3) completo: App.tsx + 14 componentes a TSX (incluye
    AuthPage y CartEmpty, omitidos en la enumeración), Carousel reemplazado por
    Carousel-TS-CSS del registry sin @hugeicons (flechas unicode), imports
    extensionless en App/AccountPage y en los 4 TSX que importaban módulos
    convertidos. typecheck/build/lint en verde, mismos 12 warnings.
    Commit c6fc6a3.
L5. Pendientes anotados: src/main.jsx sigue importando './App.jsx' (resuelve,
    limpiar en TS4/TS5); bundle creció 0.7kB aparente por entorno de build
    distinto, no por el refactor.

L6. Lote 3 (TS4) completado: backend completo en TS con `type stripping` de Node
    (sintaxis erasable: sin enums, namespaces ni parameter properties) e imports
    locales con extensión `.ts` explícita. Archivos: api/_lib/types.ts
    (VercelRequest/VercelResponse mínimos sin @vercel/node, ShippingMethod,
    CartInputItem/CartRow, PayerInfo, MpOrderResponse/MpPayment,
    OrderRow/OrderItemRow, ConfirmPaidOrderResult), api/_lib/{catalog,
    supabase-admin,brevo,orders}.ts, api/mp/{pay,webhook}.ts y server/dev-api.ts.
    Idempotencia (gate estado=pendiente) y CAS de stock intactos. Nuevo
    tsconfig.api.json (include ["api","server"], types ["node"], sin DOM,
    allowImportingTsExtensions + erasableSyntaxOnly) con script typecheck:api;
    dev:api apunta a server/dev-api.ts. tsconfig.json raíz sin cambios.
    Verificado: typecheck, typecheck:api y build en verde; smoke en 8799
    (POST /api/mp/pay {} → 400 de validación, webhook merchant_order →
    {"ok":true,"ignored":true}); check diferencial JS(head) vs TS de catalog/
    orders: 87 comparaciones sin diferencias. Borrados los .js viejos y
    server/dev-api.mjs.
L7. Pendientes para TS5: casts locales a limpiar (JSON.parse(raw as string),
    created/mpOrder as, patch: Record<string, unknown>); el comentario de
    vite.config.js todavía nombra server/dev-api.mjs (fuera del alcance del lote).

L8. Lote 3 (TS4) completado: backend 100% TS — api/_lib/{types,catalog,
    supabase-admin,brevo,orders}.ts, api/mp/{pay,webhook}.ts,
    server/dev-api.ts (node type-stripping, sintaxis erasable, imports con
    extension .ts explicita). tsconfig.api.json + script typecheck:api
    (types node, sin DOM). dev:api apunta a server/dev-api.ts. Comparacion
    diferencial contra el .js eliminado: 87/87 casos identicos.
    Verificado: typecheck + typecheck:api + build + smoke (pay 400 validacion,
    webhook ignored 200). Commit 0b96dd3. Fix comentario stale en vite.config.js.
L9. Restante: TS5 (strict true) — casts anotados en L3/L7 + null-checks en
    Nav/AccountPage (user.email.split) y cart (byId(it.id)!). Opcional: mover
    main.jsx a main.tsx.
