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
