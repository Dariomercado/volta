# VOLTA — Contexto de proyecto (handoff)

Demo e-commerce de sneakers estilo awwwards · pieza de portfolio.
Datos completos y specs textuales: `odd/tasks/volta-ecommerce.md`.

## Estado (corte: sesión 1)

**Repo propio en `/home/dario-pc/projects/volta`** (git, rama `feat/hero-webbl@feat/hero-webgl`, commits b774361, 7f912aa, +3 más). `/projects` NO es repo git, no aplica worktree.

### Funcionando
- Hero WebGL: sneaker blanca de cuero (CC0 leather-sneaker.glb 1.6MB) flotando, luces magenta/cyan/violeta, DPR cap 1.5 (GT 710)
- Gradiente animado "MOTION" (CSS puro, keyframes grad-drift)
- SplitText: palabras del headline entran escalonadas (hero + manifest + showcase + gallery)
- Nav: links con underline que se expande + gradiente fluyendo + estado activo por scroll (IntersectionObserver)
- CTA "Drop in": hover glass con destello cruzando una vez + contorno dibujado por haz conic-gradient (@property --beam-angle, Chromium)
- Marquee infinito lento (70s)
- Lenis scroll + useReveal (IntersectionObserver → .is-visible)
- Secciones: Hero → Marquee → Manifesto → Showcase (zapa rota 360° por scroll, ScrollRotation) → Gallery
- Fotos reales Pexels licencia libre: public/img/gallery-1.jpg, gallery-2.png, gallery-3.png

### Pendiente (guardar en todo al retomar)
- T7: Página de producto + carrito funcional (context/reducer, talles, colores, localStorage)
- T8: Checkout visual sin pagos + estados de stock
- T9: Performance pass GT 710 + mobile
- T10: Audit /jury + deploy (Vercel/Netlify)
- Fotos/vistas faltantes en galería (PEDIR a Pexels, URL `images.pexels.com/photos/<id>/pexels-photo-<id>.png` — algunos JPEG devuelven "Source is unreachable" con extensión .jpeg)
- Logo: opciones — SVG tipográfico con shine (actual) o propio del usuario de ChatGPT; decición abierta
- Limpiar restos del template: src/App.css, src/index.css, src/assets (borrado bloqueado por política de confirmación)

## Gotchas aprendidos (NO repetir)
1. Vite NO procesa `import './x.css'` dentro de un .css — importar todas las hojas desde main.jsx
2. Vite lock: antes de `npm run dev`, chequear `curl localhost:5173` (un server hijo queda vivo tras "exit" del job)
3. Ediciones simultáneas vía HMR corrompen el serve de módulos (module vacío/página blanca) → reiniciar dev server, es transitorio
4. `pkill -f vite` mata el propio job bash del command (el patrón coincide) — usar pkill con otro patrón más específico o bash_background separado
5. El browser in-app de Gentle Shell requiere X11 (Wayland falló); usuario abre localhost:5173 en Chrome propio
6. Animaciones CSS infinitas en el CTA se ven como parpadeo — usar transiciones por hover, no loops

## Stack instalado
react 19.3, react-three/fiber, drei, three, lenis, vite 8.4, oxlint.

## Cómo retomar
```bash
cd /home/dario-pc/projects/volta && npm run dev   # localhost:5173
```
Specs y Log: `odd/tasks/volta-ecommerce.md` · Memoria Engram: topic_key `volta-ecommerce-tasks` (project expert-tick).
