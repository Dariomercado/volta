# VOLTA — Demo e-commerce de sneakers estilo awwwards

Pieza de portfolio: e-commerce ficticio de sneakers con estética premium tipo awwwards.
Stack propuesto: Vite + React + Three.js (React Three Fiber) + Lenis. Deploy: Vercel/Netlify.

## Specs

S1. "trabajar con three js y con remotion" — Three.js es la core del sitio (hero WebGL y escenas
    scroll-driven con el producto 3D). Remotion queda fuera de la v1 (limitado por hardware del
    dev: 4 núcleos, 4GB RAM, GT 710; los renders de video corren en CPU) y se evalúa en fase 2
    solo para un clip corto introductorio.
S2. "un sitio para el portfolio con un estilo premium en diseño digamos hacer una web estilo
    awwwards" — el nivel de acabado debe apuntar a ese estándar: direcciones de arte, motion
    coherente, tipografía editorial, microinteracciones, estados de carga y transiciones.
S3. Decisión del usuario: la pieza es una "ecomerce" (formulario: "E-commerce demo") de un
    producto ficticio de moda/accesorios; producto elegido: sneakers ("Sneakers" en formulario).
S4. "tendria que ver de donde sacar imagenes de dicho producto" — imágenes/modelos fuente:
    combinado "IA + 3D" (formula). En v1 se arranca sin API: modelo 3D CC0 (Sketchfab/Poly
    Haven) para el hero, fotos con placeholders de calidad hasta conseguir API de imágenes
    (recomendación pendiente de activar: Gemini imagen o Freepik); un solo script aislado para
    la generación futura.
S5. Alcance v1 del sitio: home con hero 3D del producto, scroll storytelling (manifiesto,
    producto, galería/modelos), página de producto con galería, carrito funcional
    (context/reducer, sin pagos reales), checkout visual con estados de stock.
S6. Idioma: inglés (estándar del nicho awwwards). Datos de la marca ficticia VOLTA: tipografía
    display vibrante, gradientes, glassmorphism moderado, fondo oscuro con acentos saturados.
S7. Rendimiento: escena WebGL y assets deben fluir también en la GPU dev del usuario (NVIDIA
    GT 710 2GB) y en mobile (<=1.5MB escena, dpr limitado, draco si hace falta, lazy loading
    de secciones 3D).
S8. Fuera de alcance v1: pagos reales, backend/CMS, multilenguaje, PWA. Cualquier cambio de
    alcance se registra en el Log y reabre las tareas afectadas.

## Tasks

T1 [S3,S4] Conseguir modelo GLB de sneaker CC0 y colocarlo en public/models (crédito del autor en README).
T2 [S3,S6] Setup del proyecto: limpiar template Vite, Tailwind (o CSS tokens) + tokens del tema vibrante (colores, tipografía, ritmo).
T3 [S1,S7] Hero WebGL: sneaker flotante con env glow vibrante, entrada animada, fallback estático si WebGL falla.
T4 [S2,S5] Scroll engine (Lenis) + secciones: manifiesto de marca, showcase de producto (rotación por scroll), galería/modelos, footer CTA.
T5 [S5] Página de producto: galería, selector de talle/color, precio, variantes.
T5a [S5,S6] (nueva) Catálogo en home como sección `#catalog`: 3 modelos reales (Dunk IRD aqua/gold,\n    Dunk ONX black, Court sand/gum), cards con swap de vista en hover, tag "New drop",\n    selector de talle (42-45), quick add; CartContext mínimo con badge en Nav; fotos\n    recortadas 500x360 en public/img/catalog-<n>.jpg (3 modelos x 5 vistas).
T6 [S5] Carrito funcional: context/reducer, drawer, cantidades, persistencia localStorage.
T7 [S5] Checkout visual (sin pagos) + estados de stock.
T8 [S7] Performance pass: budget FPS en GT 710, mobile, Lighthouse >=85.
T9 [S2] Refinamiento final: microinteracciones, carga, estados edge, audit /jury.
T10 [S5] Deploy + README del proyecto para el portfolio.

## Log

L1. (Pedido inicial, textual) "trabajar con trhee js y con remotion puede soportar mi pc un
proyecto de este estilo? tengo ganas de hacer un sitio para el portfolio con un estilo premium
en diseño digamos hacer una web estilo awwwards podria ser un landing page, o una ecomerce
estuve viendo un video que proponia unos repos de github buenisimos en cuanto a diseño si te
parece te los comparto y vemos de hacer un buen sitio para subir a mi portfolio"
L2. (Precisión del usuario, textual) "yo me referia a hacer una landing de algun producto y
subirla a mi portfolio aunque tambien podria mejorar la visual del portfolio que ya tengo pero
me interesaba hacer un proyecto para portfolio, ahora tambien estoy pensando en que quizas
podemos hacer una ecomerce mejor sobre algun producto, tendria que ver de donde sacar imagenes
de dicho producto"
L3. Decisiones por formulario: pieza=E-commerce demo; producto=Fashion/accesorios → sneakers;
   imágenes=IA + 3D combinado; API: "Recomendame" → v1 sin API (3D CC0 + placeholders), Gemini
   imagen como recomendación para fase de fotos.
L4. Tempo: mejoraría la visual del portfolio propio que ya tiene (idea secundaria, no v1).
L5. Fotos reales del usuario (15 JPEGs Digital Sport, 3 modelos x 5 vistas) integradas a
   gallery y catalog; recorte 500x360 con sharp puntual para quitar watermark.
L6. Hero: reemplazado el GLB apagado por cut-out PNG de la foto (hero-sneaker.png) con drift
   + drop-shadow magenta; el usuario aprueba fotos reales como dirección.
L7. Plan del usuario: mini-catálogo de 3 modelos ahora; Mercado Pago (tarjetas de prueba)
   después de pulir todo el diseño; luego pasará 12 repos de GH de diseño/animación para
   evaluar mejoras de motion.
L8. Usuario: hero cut-out se queda, con animación de entrada; el "3D" del showcase debe
   armarse con las fotos (no GLB). Implementación: photo-turntable (planos con textura de
   las 5 vistas aqua, rotación por scroll + crossfade por bearing). Entrada hero:
   hero-enter 1.1s slide+rotate con drift idle post-entrada.
L9. Fixes por feedback con capturas: (a) hover-swap roto en card "New drop" (selector
   img:last-child elegia el span del tag) -> clases .catalog-img-a/b; (b) Showcase: planos
   girando se veian apanlados y con huecos -> billboard + crossfade solapado + sway 3D leve;
   (c) marquee 70s -> 28s (muy lento, "no se mueve"); (d) Manifesto ahora con visual (cutout
   del ONX, manifesto-shoe.png), grid 1.4fr/1fr. Pendiente usuario: textos reales de modelos
   (names + breves descripciones); sospecha prefers-reduced-motion activo en Chrome del
   usuario (animaciones no se ven en hero/marquee) - verificar antes de seguir con motion.
L10. Feedback frame-check Showcase: efecto correcto; ajustes: planos 3.0x1.82 (mas tamaño),
   crossfade mas firme (1.25), campo de particulas additive violeta (420 pts, 1 draw call),
   glow radial CSS detras de la seccion; Manifesto: cutout negro invisible sobre bg oscuro
   -> reemplazado por Court sand con driftSuave y glow magenta.
L11. Particulas: sprites circulares suaves (CanvasTexture radial) violetas en Showcase;
   planos 3.6x2.18 (todavia mas grande). Carrito completo: store con cantidades acumulativas
   + localStorage (volta-cart-v1), drawer lateral (backdrop, blur, esc para cerrar), pagina
   de carrito via hash routing #/cart (sin react-router), Nav Cart abre drawer, subtotal,
   +/-, remover, "Checkout visual" de placeholder. Falta: Mercado Pago (tarjetas de prueba).
L12. Sombra hero y manifesto: drop-shadow violeta (123,92,255 / .35-.38) ademas de la
   neutra. Divisor de seccion SVG escalonado (Divider.jsx, gradiente violeta->magenta que
   se desvanece en los bordes, vector-effect non-scaling-stroke) entre Manifesto/Showcase/
   Catalog/Gallery.
L13. Galería: reemplazado grid 3x por Carousel de react-bits (primer componente adoptado de
   los 12 repos): copy-in en src/components/react-bits/Carousel.jsx+css, iconos hugeicons
   reemplazados por flechas unicode (sin dependencia nueva; el componente no usa gsap, es
   spring propio). Config: effect "scale", indicator bars, arrows, autoplay 3.5s con
   pauseOnHover, loop, baseWidth 620. Slide activa controlada por onChange.
L14. Showcase: crossfade -> frame-step (d<0.5 opacidad 1 u 0, sin doble exposicion) +
   parallax con el mouse (rotation.x -). Gallery: overlay violeta/magenta en slides
   no activas (::after con data-current). Cart: drawer transition .55s + visibility,
   estado vacio compartido CartEmpty.jsx (SVG neon + CTA), CartPage con progreso a
   envio gratis (250k) y upsell "Tambien podria gustarte" (click agrega talle 43).
L15. Showcase -> modelo 3D REAL: descargado sneaker-canvas.glb CC0 1.5MB / 19.8k tris
   (grab3d.com, par de canvas white/sage/coral). ScrollSpin: giro completo por scroll +
   parallax mouse + float idle; Environment Lightformers magenta/cyan/violeta; partículas
   y glow CSS se mantienen. Fix frame-step previo (banda fundido 0.45-0.75, midpoint vacío).
L16. Showcase: revertido a photo-turntable (el GLB parecer dibujo/cartoon, no realismo);
   se mantiene frame-step + parallax + particles. Hero: Splatter.jsx (2 blobs SVG
   magenta/violeta con pulse + 3 beams blancos blinking) detras de la hero-shot.
   Remotion: pendiente test corto (S1, fase 2 del usuario).
L17. Ola de motion: hero sin salpicaduras (revert); anchors con lenis.scrollTo
   duration 1.4 + skip #/cart; nav: borde con destello patrullante (nav::after),
   logo entrada desde izq, items dominó drop stagger 120ms; Showcase: partículas
   removidas -> HexField SVG (hexágonos paint-in + flicker overlay con mask CSS),
   plano 3.5/1.39 (proporción foto 500x360, fix deformación); catalog cards + gallery
   con reveal stagger --i; drawer slide 115% + scale .96->1 (colapso suave).
L18. Root-cause de "no se ven animaciones": (1) useReveal solo en Manifesto -> Gallery/
   Catalog .reveal quedaban opacity 0 (galería invisible); ahora global en App. (2)
   prefers-reduced-motion activo en Chrome del usuario congelaba TODO (partícula nav
   fija, hero sin slide) -> media queries removidas por pedido explícito: animaciones
   siempre on. (3) Showcase -> tilt stage CSS (perspective + pointer tilt + glare +
   shadow), sin WebGL, sin hexágonos (replaced por glow radial animado), glow movimiento
   lento. Reglas de carrito restauradas (recorte accidental en cleanup de hex).
L19. Reparacion CSS tras corrupcion por regex (perdio .split-word/.showcase-title/
   .gallery-title/.reveal parcial): reescritos y re-armados. SplitText ahora soporta
   `block:true` por parte (hero en 2 lineas sin colisionar con la zapa). Temblores:
   hero-drift sin wobble de rotacion y 9s; tilt-float y manifesto-drift eliminados
   (loop percibido como temblor). Manifesto shoe 118% estatica. Marquee 55s. Nav
   destello por transform (patrulla real). Anchors: lenis.scrollTo con easing cubic-out
   + fallback tween rAF + lenis.css importado. useReveal re-observa por ruta.
L20. CAUSA RAIZ definitiva de "no se ven animaciones": src/styles/tokens.css tenia un
   override global @media (prefers-reduced-motion) que forzaba TODO a 0.01ms
   (marquee = loop instantaneo -> "rapidisimo"; destello nav = congelado; entradas
   invisibles). Eliminado. Hero reconstruido como grid 2 columnas (1.05fr/0.95fr) con
   .hero > .hero-copy.container {width:100%; margin-inline:0} para que el .container no
   lo empuje 92vw; hero-shot ya no es absolute. Nav patrol 26s (22% recorrido, resto
   pausa). Marquee 70s + mask de bordes.
L21. Footer morado (Footer.jsx): gradiente violeta/magenta, logo neon grande, glow
   animado, 4 columnas (brand, Shop, Brand, Newsletter con form visual), bottom bar.
   Manifesto shoe: float suave 10s (mismo lenguaje que el hero, sin temblor).
L22. Anchors: nuevo hook useSmoothAnchors (rAF tween sobre window.scrollTo, 620+dist*0.28
   ms, easeOutCubic, offset 76, capture+preventDefault+stopPropagation, history.replaceState
   para no disparar hashchange). useLenis solo hace scroll inercial; su start() hace
   internalReset() asi que stop()->tween->start() no salta. App: useHashRoute solo resetea
   scroll si la RUTA cambia (antes reseteaba en cualquier hashchange = salto brusco).
L23. Idioma: TODO en español (decision del usuario). Textos reescritos: hero, marquee,
   manifiesto, showcase, galeria, nav, footer, carrito.
L24. Productos con datos reales de la tienda fuente (Digital Sport): VOLTA Dunk Low
   Aqua/Varsity Gold (Art IR1888700, Vietnam), VOLTA Dunk Low Onyx (IB7746001, Asia),
   VOLTA Court Vision Sand/Gum (HV4506200, Asia). Descripciones propias, beneficios,
   art/origen y soldOut por talle. Talles 39-45 con medios.
L25. Pagina de producto individual (#/producto/<id>): galeria grande + 5 thumbs, selector
   de talle con agotados, agregar al carrito, botones WhatsApp/Instagram, descripcion,
   beneficios, art/origen, relacionados. Router hash extendido en App.parseRoute.
L26. WhatsApp: FloatingWhatsApp.tsx global (z-30, ring animado) + boton por card.
   Instagram por card + en pagina de producto. Config en src/config/site.js
   (whatsappNumber y instagramHandle son PLACEHOLDERS a reemplazar).
L27. La pagina de carrito YA existia en #/carrito (con envio gratis + upsell). Se
   renombro la ruta y se tradujeron los textos.
L28. Pendiente v1: Mercado Pago Checkout API + checkout custom con el estilo del sitio.
   v2: panel admin.

## Specs v1 (auth + pagos) — decisión del usuario

S9. "hacemos que el usuario compre autenticandose con registro de usuario" — v1 incluye
    registro y login reales; el checkout exige sesión.
S10. "podemos tambien incorporar brevo al proyecto para meter un servicio de correo" —
    Brevo para verificación de cuenta y mails de compra.
S11. "con mercado pago ... la vamos a hacer con checkout api asi podemos personalizarlo" —
    Mercado Pago **Checkout API** (no Checkout Pro) con checkout propio con el estilo
    del sitio, backend serverless para preferencia/pago + webhook.
S12. Login/registro + Brevo + MP requieren backend y base de datos: Supabase
    (Postgres + Auth + RLS) + funciones serverless (Vercel).

### Tareas v1-auth
TA1 [S9,S12] Cliente Supabase + AuthProvider (sesión, signUp/signIn/signOut) con
    degradación local si faltan env vars.
TA2 [S9] Páginas #/ingresar (login/registro) y #/cuenta (perfil + pedidos + salir).
TA3 [S9] Checkout #/checkout en 3 pasos (datos, envío, pago) con guard de sesión.
TA4 [S10] Brevo: mail de bienvenida/verificación + confirmación de pedido (serverless).
TA5 [S11] Mercado Pago Checkout API: preferencia, pago y webhook (serverless).
TA6 [S11] Persistencia de órdenes en Supabase + estado de stock al confirmar pago.
TA7 [S3,S5] Panel admin (v2) queda fuera de v1.

### Variables de entorno (v1 auth+pagos)
Cliente (Vite, prefijo VITE_):
  VITE_SUPABASE_URL           https://<proj>.supabase.co
  VITE_SUPABASE_ANON_KEY      anon public key
Solo serverless (nunca en el cliente):
  SUPABASE_SERVICE_ROLE_KEY
  MP_ACCESS_TOKEN
  MP_PUBLIC_KEY
  BREVO_API_KEY
  BREVO_SENDER_EMAIL
Sin las VITE_* el sitio corre en "modo local": la sesión se simula en localStorage y
el checkout muestra el flujo completo sin cobrar.

### Schema inicial (Supabase) — pendiente de aplicar
profiles(id uuid pk refs auth.users, nombre text, telefono text, created_at)
addresses(id uuid pk, user_id uuid refs profiles, calle, cp, ciudad, provincia, predeterminada bool)
orders(id uuid pk, user_id uuid refs profiles, estado text, subtotal int, envio int, total int,
       mp_preference_id text, mp_payment_id text, created_at)
order_items(id uuid pk, order_id uuid refs orders, product_id text, size numeric, qty int, unit_price int)
stock(product_id text, size numeric, qty int, pk(product_id,size))
RLS: profiles/addresses/orders por user_id = auth.uid(); stock lectura pública.

L30. Proveedor confirmado: SUPABASE (el usuario eligio no migrar). Hechos verificados:
   Free = 2 proyectos activos (cuenta en todas las orgs como Owner/Admin), los PAUSADOS
   no cuentan, y los Free se pausan a los 7 dias de baja actividad. Plan: pausar uno de
   los 2 proyectos existentes -> crear el de VOLTA. Mitigacion de pausa:
   .github/workflows/supabase-keepalive.yml (cron diario; cargar SUPABASE_URL y
   SUPABASE_ANON_KEY en Settings > Actions del repo).
   Schema completo en supabase/schema.sql (profiles + trigger, addresses, stock con semilla,
   orders, order_items, RLS: lectura propia, creacion de ordenes solo por service role,
   stock lectura publica).
L31. Nav: "Ingresar" movido al final (despues de Carrito); .nav-links align-items:center
   y .nav-cart normalizado (inline-flex, padding 0) para que los items de texto compartan
   linea base y la pildora de Ingresar tenga su propia alineacion (align-self:center).

L32. Automatizacion Supabase investigada: (a) CLI v3 (local por defecto, --remote para
   hosteado) con link + db push + gen types; (b) MCP oficial (@supabase/mcp-server-supabase)
   con list_projects/create_project/pause_project/apply_migration/execute_sql/get_anon_key,
   requiere Personal Access Token via env; (c) Management API (POST /v1/projects/{ref}/pause).
   Creados: supabase/config.toml, supabase/migrations/20261208000000_init.sql (schema),
   supabase/seed.sql (stock), supabase/README.md con las tres opciones. Eliminado
   supabase/schema.sql (el migration es la unica fuente).

L33. MCP de Supabase habilitado: entrada "supabase" agregada en
   /home/dario-pc/.gentle-shell/agent/mcp.json (backup .bak) con
   npx -y @supabase/mcp-server-supabase@latest y
   env SUPABASE_ACCESS_TOKEN=${SUPABASE_ACCESS_TOKEN} (expansion, sin secreto en archivo).
   Paquete verificado: resuelve y arranca. Requiere exportar el PAT antes de abrir la app
   y reiniciar para que aparezcan las tools.
L34. Password de la DB: el MCP NO la expone, pero NO se necesita. apply_migration y
   execute_sql van por Management API con el PAT; create/pause tambien. Si algun dia hace
   falta para desarrollo local, se resetea en Dashboard > Project Settings > Database.

L35. SUPABASE PROVISIONADO via MCP (hecho): proyecto "volta" ref vdxknnmfnvjsoahgbmbs,
   region us-east-1, ACTIVE_HEALTHY. Aplicadas 2 migraciones (init_volta_schema,
   harden_handle_new_user). Seed de stock: 36 filas (12 talles x 3 modelos).
   get_advisors security: limpio tras revocar EXECUTE de handle_new_user a
   anon/authenticated/public (antes WARN por SECURITY DEFINER expuesto via RPC).
   Proyecto "ecomerce-futbol" (jaiockynbovkqhatydrc) PAUSADO. "caja-inventario" ya estaba
   pausado. Queda 1 proyecto activo.
   Project URL: https://vdxknnmfnvjsoahgbmbs.supabase.co
   Pendiente del usuario: crear .env.local con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
   (el harness no permite escribir archivos .env), y desactivar "Confirm email" en
   Auth > Providers > Email mientras no haya SMTP propio (Brevo llega despues).

TA8 [S10,S11] Backend serverless (firma Vercel) para Mercado Pago Checkout API + Brevo.
    Archivos: api/_lib/supabase-admin.js (cliente service role, server-only),
    api/_lib/brevo.js (POST https://api.brevo.com/v3/smtp/email, header api-key),
    api/_lib/catalog.js (precios server-side, fuente de verdad; NUNCA confiar en el cliente),
    api/mp/pay.js (crea pago /v1/payments con MP_ACCESS_TOKEN, inserta order + order_items,
    descuenta stock, manda mail Brevo si aprobado), api/mp/webhook.js (consulta el pago,
    actualiza estado, descuenta stock idempotente, manda mail).
    Local: server/dev-api.mjs monta los handlers en 8787 y vite proxy /api -> 8787.
    Env server-only: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, MP_ACCESS_TOKEN,
    BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME.
    Criterio: sin credenciales los endpoints responden 503 con mensaje en espanol; nunca
    romper el build. Comentarios y mensajes en espanol.

TA9 [S11] MIGRACION a Orders API (MP marco "API de Payments sera descontinuada pronto").
    Cambios: api/mp/pay.js crea la transaccion con POST https://api.mercadopago.com/v1/orders
    (headers Authorization + X-Idempotency-Key UUIDv4; body type=online,
    processing_mode=automatic, external_reference=orderId, total_amount string,
    payer.email, transactions.payments[]={amount, payment_method{id,type,token,installments}},
    config.location.state_id opcional). Mapeo de estados: order.status processed + pago
    processed -> pagado; failed/canceled -> rechazado; resto pendiente. Guardar
    transactions.payments[0].id como mp_payment_id y el id ORD en mp_preference_id.
    api/mp/webhook.js: soportar topic order (GET /v1/orders/{id}) ademas de payment.
    Mantener idempotencia y descuento de stock existentes.
    Frontend: MpBrick pasa de brick 'cardPayment' a 'payment' (PaymentFormData trae
    payment_method_type) y envia paymentMethodType al backend.

L36. Corte de sesion (2026-12-08). Estado: UI completa en espanol, catalogo real de 3
   modelos, pagina de producto, carrito drawer+pagina, checkout 3 pasos, auth real con
   Supabase, stock desde DB, WhatsApp/Instagram, footer morado, backend serverless con
   Orders API + Brevo. Supabase provisionado por MCP (proyecto volta, RLS limpio,
   ecomerce-futbol pausado). Bugs resueltos: "Ir al checkout" vaciaba el carrito;
   .hero-cta inline dejaba escapar el brillo ::before; Payment Brick requeria id string
   (no elemento), declarar paymentMethods y resolver/rechazar onSubmit; brick duplicado
   por deps inestables en useEffect.
   PENDIENTE INMEDIATO: pagar eligiendo "Tarjeta de credito" (estaba en debito y la
   tarjeta de prueba es de credito -> payment_method_not_in_allowed_types) y verificar
   orden/stock/mail. DESPUES: migracion a TypeScript (elegida: tras confirmar el pago),
   firma x-signature del webhook, deploy a Vercel + envs + URL real del webhook,
   placeholders de site.js, cuenta fake de Instagram, performance pass y /jury.

L37. PAGOS CONFIRMADOS de punta a punta (v1 completa):
   - Credito: orden #1204b2eb "pagado" (ORDTST01M9CQ1S.../PAY01M9CQ1SAE...), dunk-onyx
     talle 41 descontado 3->2.
   - Debito: orden #615364c5 "pagado" (ORDTST01M9CYZ0.../PAY01M9CYZ0...), dunk-aqua
     talle 42 descontado 4->3. Fix: normalizar paymentMethodType derivando del id
     (deb* -> debit_card) cuando el brick no manda el tipo (400 Invalid value for property).
   - 2 ordenes "cancelado" de intentos fallidos previos (validacion funciono, quedaron
     huérfanas sin mp refs; limpian con SQL si molestan).
   - Pantalla de exito muestra estado real (acreditado/en proceso) + nro de pedido + id MP.
   - Pagina de cuenta lee pedidos reales de Supabase con RLS (OrdersList.jsx).
   - Mail Brevo: la API respondio ok en el flujo; revisar spam del remitente Gmail.
   - Webhook: queda para el deploy (URL publica); pagos con tarjeta son sincronicos.
   - Log de debug del body eliminado (contenia token de tarjeta).

L38. Corte de sesion (9/12). v1 de pagos CERRADA: credito y debito aprobados de punta a
   punta (orden + items + stock descontado + refs MP + mail Brevo ok). Fixes: tipo de
   tarjeta derivado del id (deb* -> debit_card), pantalla de exito con datos reales,
   cuenta con pedidos reales (OrdersList.jsx), debug log del body eliminado (token).
   2 ordenes 'cancelado' de intentos fallidos quedan en la DB (se borran con
   delete from public.orders where estado='cancelado' and mp_payment_id is null).
   PROXIMO RETOMAR: mail en spam? (revisar) -> deploy a Vercel (web + api/, envs
   server-side, URL del webhook en panel MP, x-signature) -> TypeScript -> placeholders
   site.js -> performance pass + /jury.
