# VOLTA — Contexto de proyecto (handoff)

Demo e-commerce de sneakers · pieza de portfolio (awwwards).
Specs textuales y Log completo: `odd/tasks/volta-ecommerce.md`.
Memoria Engram: `topic_key = volta-catalog-sneakers` (proyecto `volta`).

**Repo**: `/home/dario-pc/projects/volta` · rama `feat/hero-webgl`.

---

## Estado al 2026-12-08 (corte para retomar)

### Stack
Vite 8.4 · React 19.3 · react-three/fiber + drei + three · lenis · oxlint ·
@supabase/supabase-js 2.120 · **JS puro** (migración a TS pendiente, decidida para
después de cerrar el pago).

### Funcionando ✅
- **UI completa en español**, heros/sections: Hero (foto cut-out + entrada + drift),
  Marquee, Manifiesto, Showcase (tilt 3D con mouse), Catálogo, Galería (carousel
  react-bits), Footer morado con logo, Divider SVG escalonado.
- **Catálogo real**: 3 modelos (VOLTA Dunk Low Aqua, Dunk Low Onyx, Court Vision Sand)
  con descripciones, beneficios, Art./Origen y 5 vistas cada uno.
- **Página de producto** `#/producto/<id>`: galería + thumbs, talles con agotados,
  agregar al carrito, WhatsApp/Instagram, relacionados.
- **Carrito**: drawer + página `#/carrito` (progreso envío gratis, upsell) + persistencia
  localStorage. El botón "Ir al checkout" ahora **navega** (antes vaciaba el carrito).
- **Checkout** `#/checkout`: 3 pasos con guard de sesión y resumen sticky.
- **Auth real con Supabase**: registro/login `#/ingresar`, cuenta `#/cuenta`.
  `Confirm email` desactivado en Supabase.
- **Stock desde la DB**: `useStock()` lee `public.stock` por REST (fallback estático).
- **WhatsApp flotante circular** + botones WA/IG por card (con glifo oficial).
- **Anchors con scroll suave** propio (rAF tween + `history.replaceState`).
- **Backend serverless** (firma Vercel) en `api/`: Orders API de MP + Brevo.
  Runner local: `npm run dev:api` → `:8787`. Vite proxya `/api`.

### Infra provisionada (vía MCP de Supabase)
- Proyecto **`volta`** ref `vdxknnmfnvjsoahgbmbs`, us-east-1, ACTIVE_HEALTHY.
- Migraciones aplicadas: `init_volta_schema`, `harden_handle_new_user`.
- Tablas: `profiles` (+trigger), `addresses`, `stock` (36 filas), `orders`, `order_items`.
- RLS activo; `get_advisors` (security) **limpio**.
- `ecomerce-futbol` **pausado**. Keep-alive diario: `.github/workflows/supabase-keepalive.yml`.
- Brevo: SMTP configurado en Supabase Auth; API key `volta-backend` (solo emails transaccionales).

### PENDIENTE INMEDIATO (retomar acá) 🔴
**Terminar de confirmar el pago de punta a punta.**
1. En el brick de MP elegir **"Tarjeta de crédito"** (estaba en débito, y la tarjeta de
   prueba `5031 7557 3453 0604` es de crédito → dio `payment_method_not_in_allowed_types`).
2. Datos: `5031 7557 3453 0604` · `11/30` · CVV `123` · titular `APRO` · DNI `12345678`.
3. Verificar en Supabase: orden `pagado`, `mp_preference_id` = `ORD...`, stock descontado,
   mail de Brevo recibido.

### Pendientes siguientes
- **Migración a TypeScript** (decidida, plan de 5 pasos incremental; el backend es lo más
  trabajoso; reemplazar `react-bits/Carousel` por su variante TS oficial).
- **Validar firma `x-signature` del webhook** (hoy acepta cualquier POST) — antes de producción.
- **Deploy** (Vercel) + cargar las envs server-side + configurar la URL real del webhook en MP.
- Reemplazar placeholders en `src/config/site.js` (`whatsappNumber`, `instagramHandle`).
- Instagram: crear la cuenta fake y definir si se integra la API.
- Performance pass (GT 710/mobile) + audit `/jury`.

---

## Variables de entorno (`.env.local`, gitignored)
```
VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY     # cliente
SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY       # backend (secret key sb_secret_...)
MP_ACCESS_TOKEN / VITE_MP_PUBLIC_KEY           # Mercado Pago (prueba)
BREVO_API_KEY / BREVO_SENDER_EMAIL / BREVO_SENDER_NAME
```
Nunca poner secretos con prefijo `VITE_` (se filtran al navegador).

---

## Gotchas (NO repetir)
1. **`tokens.css` tenía un override global** `@media (prefers-reduced-motion){*{animation-duration:.01ms!important}}`
   que mataba TODAS las animaciones (el marquee "iba rapidísimo" por loop instantáneo).
   Eliminado: las animaciones corren siempre.
2. **Nunca limpiar CSS con regex sobre media queries**: se comió `.split-word`,
   `.showcase-title`, `.gallery-title` y bloques del carrito.
3. `.container` fija `width: min(1200px,92vw)`: dentro de un grid hay que resetearlo.
4. `.hero-cta` debe ser **`inline-flex`**: como `<a>` inline, `overflow:hidden` no recorta
   el brillo `::before` y se escapa del botón.
5. **Payment Brick de MP**: pasar el **id string** del contenedor (no el elemento DOM) →
   si no: `e.startsWith is not a function`. Declarar `paymentMethods.creditCard/debitCard`
   → si no: `400 No payment type was selected`. `onSubmit` **debe resolver o rechazar**
   la promesa o el botón queda "procesando" para siempre.
6. **Brick duplicado**: no poner arrays/funciones inline en las deps del `useEffect` que crea
   el brick (se re-crea en cada render). Callbacks en refs + `container.innerHTML=''`.
7. **MP Órdenes**: el flujo vigente es `POST /v1/orders` (Orders API) con header
   `X-Idempotency-Key`; `/v1/payments` está marcado como "será descontinuada".
8. Vite **no** lee las envs al vuelo: reiniciar `npm run dev` / `dev:api` tras editar `.env.local`.
9. HMR de Vite corrompe módulos tras ediciones rápidas (página en negro, "X is not defined"):
   leer `/tmp/volta-dev.log` y reiniciar el server.
10. `sharp` requiere `npm i --no-save --os=linux --cpu=x64 sharp` y lo borra `npm prune`.
11. No se pueden crear/leer archivos `.env` desde el harness (política) — los maneja el usuario.

## Cómo retomar
```bash
cd /home/dario-pc/projects/volta
npm run dev       # web  → localhost:5173
npm run dev:api   # backend → localhost:8787
```
