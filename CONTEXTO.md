# Atlas de Battleworld: contexto completo para retomar

Última actualización: 29/12/2026. Leé esto entero antes de tocar el código.

## 1. Cómo trabajar con Franco

- Responder en español (Argentina), corto: usa el celular.
- Ante cualquier duda, no actuar: preguntar (más de una vez si hace falta).
- En cada repo de GitHub, mantener un `.md` con contexto, historial y bitácora, y leerlo al abrirlo.
- Cada cambio va en una rama propia con su pull request.
- Cada cambio de frontend lleva una captura enlazada en un `.md`.

## 2. Qué es el proyecto

Web **privada** sobre Battleworld (Secret Wars, Marvel, 2015): cada dominio con su historia, barón y cómics. Tiene que ser muy dinámica, con animaciones suaves, funcionar en celular y PC, tener un toque de Doctor Doom y un estilo 100% propio por dominio.

- Web publicada (artifact privado): https://claude.ai/artifact/1cHqHLvmuebTKpLwcPTPdc
  - id `04ed67c2-9004-4a25-8de3-638d5f9ce9b3`, versión `1798516745-eef8`
- Documento con territorios, barones y cómics: https://claude.ai/artifact/8kaEYQoRYw4N76DtRW5Cr4
  - Parte de los datos se escribió de memoria; conviene verificarlos.

## 3. Historial

1. Lista de los 41 territorios, con historia, barón y cómics (documento).
2. Web en React. Primero un mapa esquemático.
3. Mapa 1:1 con la imagen que mandó Franco; después solo el globo, sin leyendas ni laterales.
4. Rediseño completo: tema Latveria/Doom y 44 escenas propias dibujadas en canvas.
5. Greenland como ejemplo de inmersión: entrada con impacto, escenas a pantalla completa y mapa interactivo.
6. Se quitó la barra de exposición gamma.
7. Pedido actual: mejorar el diseño y generar el lote completo de imágenes con Gemini.
8. 29/12/2026: rediseño de Greenland (versión 7: entrada, textos, mapa y cómics), rama local `claude/greenland-diseno`. Sin publicar en el artifact; falta el visto bueno.
9. 29/12/2026: versión 8, Greenland con imágenes buscadas en la web.
10. 29/12/2026: el documento de territorios quedó numerado 1–41 (20a–20d).

## 4. Lo que pidió Franco, en sus palabras (resumido)

- "La idea es que al entrar al territorio se entienda y sienta que estás en ese territorio."
- "Usemos Greenland de ejemplo para el estilo, usando portadas de cómics de fondo y usá Gemini para crear imágenes."
- "Está mucho mejor pero todavía hay que darle un mejor diseño."
- Las imágenes que mandó eran **referencia de estilo**, no para usarlas tal cual.
- "Sacá la barra y agregá todo el lote completo para cada dominio."
- "Quiero que uses Gemini", sin tener que cambiar de app.

### Orden de cada dominio (pedido el 29/12/2026)

1. Muy en resumen qué es, y su barón.
2. Su historia en profundidad, narrada de corrido (sin partirla en bloques), fácil de leer.
3. Personajes y sus roles.
4. Cómics relacionados, con nombre y portada.

## 5. Estado técnico

Stack: React 19, Vite 8, Motion 15, `vite-plugin-singlefile` (sale un solo HTML, con fuentes incluidas).

```
npm install
npm run dev      # local
npm run build    # genera dist/index.html
```

| Archivo | Qué hace |
|---|---|
| `src/data.js` | Los 44 dominios: nombre, barón, cómics, bioma, historia |
| `src/main.jsx` | App: cabecera, búsqueda, filtros, mapa con zonas clickeables, vista de detalle |
| `src/themes.js` | Colores, fuente, forma, entrada y lema de cada dominio |
| `src/scenes.js`, `src/Scene.jsx` | Las 44 escenas en canvas |
| `src/Greenland.jsx`, `src/greenland.css` | Experiencia inmersiva de Greenland (dominio 1) |
| `src/g1/` | Imágenes de Greenland sacadas de marvel.fandom.com |
| `src/images.js` | Imágenes subidas por el usuario (IndexedDB) |
| `src/mapa.webp` | Globo recortado del mapa |
| `gemini/` | Notebook de Colab y `make_nb.py` con los prompts |
| `CAMBIOS.md` | Versiones con capturas |

Numeración: el mapa va de 1 a 41 y el 20 (Manhattan) se divide en 20a Attilan, 20b Marvel 616, 20c Marvel 1610 y 20d Monster Metropolis. Internamente son `n` 1 a 44. La ruta es `#dominio-N` con N interno.

## 6. Probado y sin probar

- Probado en navegador simulado (390 px y 1280 px): navegación, mapa, búsqueda, subida de imágenes y Greenland sin errores de página.
- Sin probar: un celular real y el notebook contra la API de Gemini.
- `index.html` todavía tiene un enlace a Google Fonts que sobra (las fuentes ya van incluidas).

## 7. Próximo paso: imágenes con Gemini

- La clave va como **secreto de red** del entorno de Claude Code: host `generativelanguage.googleapis.com`, header `x-goog-api-key`, sin prefijo. Nunca en el chat, el código ni el repo.
- Modelo: `gemini-nano-banana-2.1` (verificar que siga vigente). La API de imágenes es paga.
- Por dominio: `llegada` (9:16), `escena` (9:16) y `mapa` (3:4). Son 132 imágenes.
- Prompts de los 44: variable `RAW` en `gemini/make_nb.py`. Ese script arma el notebook para Colab; para la sesión conviene un script aparte que use esos prompts y llame a la API sin poner la clave (la agrega el proxy).
- Imágenes sin personajes, texto ni logos. Claude no genera ni dibuja personajes de Marvel.
- **Empezar solo con Greenland**, integrarlo, mostrar captura y esperar el visto bueno.
- Después: convertir `Greenland.jsx` en una plantilla por datos y aplicarla al resto.
- Cuidar el peso: comprimir las imágenes (el artifact tiene límites de tamaño; con 132 quizá haya que servirlas como archivos aparte).

## 8. Estado al 29/12/2026 (versión 11) y pendientes

- Plantilla única `src/Dominio.jsx` + `src/dominio.css`; datos en `src/relatos.txt` (R resumen, B barón, H historia, H! final, P personaje, C cómic, Z zona). `Greenland.jsx` ya no existe.
- Imágenes en `public/img/<dominio>/` (fuente: marvel.fandom.com/api.php, arte © Marvel, solo uso privado).
- Ramas locales, sin repo ni PR: `claude/todos-los-dominios` es la más nueva.
- Sin publicar en el artifact: falta el visto bueno. Al publicar hay que subir `dist/index.html` y `dist/img/` (más de 256 archivos: en dos tandas).
- Gemini sigue en plan gratuito (cupo 0 para imágenes). La clave no está en el proyecto.
- A verificar: muchos finales no están contados porque la wiki solo tiene reseñas; final de Doomstadt y Strange escritos en parte de memoria; datos del documento original.
- Sin probar en un celular real.

### Planeta 3D (versión 12, rama claude/planeta-3d)

- El usuario pidió el mapa en 3D: "crea vos un planeta desde 0 respetando el mapa de referencia". Elegido: el mapa principal.
- `src/Globo.jsx` + `src/globo.css` (three.js); datos en `src/planeta/`; generador `herramientas/planeta.py`.
- La referencia es un planisferio completo (3, 37 y 38 siguen de un borde al otro), por eso cubre los 360°.
- Probado solo en navegador simulado; falta un celular real.

### Cómo levantarlo (rama claude/levantar-windows)

- PC del usuario con Windows: doble clic en `LEVANTAR.bat`. Desde la sesión en la nube no se pudo acceder a sus carpetas.

### Versión 15 (rama claude/portada-holograma, la más nueva)

- El usuario pidió que la portada deje el estilo Doom: "futurista tipo holograma, tipo panel de visualización".
- Último paquete: atlas-battleworld-v15.zip (con LEVANTAR.bat). Sin publicar en el artifact y sin repo en GitHub.

### Versión 16 (rama claude/cielo-y-tarjetas, la más nueva)

- Pedidos: sumar el muro (The Thing), el sol (Johnny Storm) y la luna; tarjetas cuadradas sin perder imágenes.
- Arte en `public/img/cielo/`, textos en `src/cielo.js`. Miniaturas en `public/img/mini/` sin recorte.
- Último paquete: atlas-battleworld-v16.zip.

### Versión 17 (rama claude/luna-blender, la más nueva)

- Pedido: luna fiel al diseño del cómic, usando Blender; después, bordes menos cuadrados (mandíbula). Fuente del usuario: marvel.fandom.com/wiki/Battleworld_(Latverion).
- La PC del usuario no dejó conectar, así que Blender se instaló en la sesión en la nube.
- La wiki dice que no había otras estrellas además del Sol; el fondo del globo todavía las muestra (sin decidir).
- Último paquete: atlas-battleworld-v17.zip.

## Repositorio (29/12/2026)

- GitHub: francorep2/atlas-battleworld (privado). La rama `main` tiene la última versión; las ramas `claude/*` guardan cada cambio anterior.
- De acá en adelante: cada cambio en una rama nueva con su pull request, y captura en CAMBIOS.md si toca la interfaz.
- Para levantarlo: `LEVANTAR.bat` (Windows) o `npm ci && npx vite`.

### Publicación web (31/12/2026, rama claude/github-pages)

- El usuario eligió una URL pública con GitHub Pages, haciendo público el repo (avisado: código e imágenes de Marvel quedan a la vista).
- `.github/workflows/pages.yml` compila y publica en cada cambio de `main`.
- **Publicada el 31/12/2026:** https://francorep2.github.io/atlas-battleworld/ (repo público, pull request #1 unido). Se actualiza sola al unir cambios en `main`.
- Donde arriba dice que la web o el repo son privados, ya no corre.

### Versión 18 (rama claude/holograma-botones)

- Pedidos: siguiente y botones de cada dominio (primero pidió holograma; después aclaró que adentro todo, botones incluidos, lleva el estilo de cada dominio), "La Mole" → "The Thing", quitar "Tus imágenes", sin imágenes en el panel del mapa, animación de carga al inicio.
- Se borraron `src/images.js` y la galería. La carga está en `Carga` (src/main.jsx); no aparece si se entra directo a un dominio.

### Versión 19 (rama claude/sin-dialogos)

- **Regla del usuario:** ninguna imagen con diálogos, en ninguna parte. La primera imagen de cada dominio debe ser una portada o un arte que lo represente, no una viñeta. Revisar esto en cada imagen nueva (las versiones "Textless" de marvel.fandom.com suelen servir).
- **Botones:** la barra Anterior / Ver atlas / Siguiente va en holograma (último pedido); los demás botones del dominio llevan el estilo de cada dominio.

### Versión 20 (rama claude/portadas-enteras)

- Pedido: las portadas no se recortan ni se tapan. Usar `object-fit: contain` en cualquier lugar nuevo donde aparezca una portada.

### Versión 21 (rama claude/mapa-2d)

- Pedido: el mapa 2D era molesto. El usuario eligió mejorar zoom y desplazamiento, evitar entrar sin querer y que sea más fácil acertar (no pidió pantalla completa).
- Está en `src/Mapa2D.jsx` + `src/mapa2d.css`; las posiciones siguen en `ZONAS` (src/main.jsx). Falta probarlo en un celular real.

### Versión 22 (rama claude/degradado-imagenes)

- Pedido (con captura de su celular, Bar Sinister): el borde inferior de las imágenes grandes era muy brusco; va en degradado hacia el fondo, abajo y (pedido después) también a los costados. No se aplica a mapas, lista de cómics ni tarjetas.

### Versión 23 (rama claude/nombres-territorios)

- Pedido: revisar los nombres; van en inglés. Referencia: https://marvel.fandom.com/wiki/Battleworld_(Latverion). Se mantiene "The" en The City, The Warzone, etc.

### Versión 24 (rama claude/luna-quieta)

- Pedido: la luna no debe saltar al centro al tocarla. Se quitó el acercamiento (posición y tamaño x2).

### Versión 25 (rama claude/imagenes-revisadas)

- Pedido: imagen de borde a borde, arreglar las "O" de Doom y revisar territorio por territorio que cada imagen sea de ese lugar.
- Regla: antes de poner una imagen, comprobar en la wiki (página del lugar) que corresponda a ese territorio. Nunca repetir la carpeta de otro dominio solo porque comparten cómic.
- New Mars usa la viñeta de la wiki recortada para dejar afuera un globo de diálogo.
- The Far East: la única imagen propia es chica (381 px de ancho) y se ve algo suave.

### Versión 26

- La "O" entrelazada de Cinzel Decorative se apaga con `font-kerning:none!important` y `font-variant-ligatures:none!important`; sin `!important` los `font:` abreviados lo anulan. Verificar ampliando el título.

### Versión 27 (rama claude/doomstadt-marmol)

- Pedido: Doomstadt en blanco tipo mármol con dorado, como God Emperor Doom. Tema claro en `themes.js` y bloque `.s-iron` al final de `dominio.css`. La barra de abajo sigue en holograma.

### Versión 28 (rama claude/portadas-mejores)

- New Mars no tiene portada propia: se usa su única viñeta, recortada sin el globo.
- Agamotto usa una portada de Doctor Strange vol. 4 #3 (no es de Secret Wars); la isla quedó en la historia.

### Versión 29 (rama claude/footer-copyright)

- Pie de página con © MARVEL y aclaración de guía de fans no oficial. No quitar la aclaración: el sitio no es de Marvel.

### Versión 30 (rama claude/holograma-animado)

- Pedido: holograma más inmersivo. Todo está en `src/efectos.css`; respeta "reducir movimiento".
- El usuario se quejó antes de lentitud: animar solo transform/opacity y probar en su celular.

### Versión 31 (rama claude/vistas-y-3d)

- El usuario no quiere animaciones de escaneo/barrido.
- Se probaron objetos 3D repartidos por cada territorio y **no le gustaron**: queda un solo monumento por territorio.

### Versión 32 (rama claude/sol-luna-orbita)

- El usuario eligió "Sol y Luna chicos y que roten". Posición en `LUGAR` (`src/cielo.js`): latitud, longitud, distancia.
- Los hijos de los paneles se animan con transform; la cruz necesita `z-index` (ver `src/efectos.css`).

### Versión 33 (rama claude/transicion-telon)

- Pedido: que parezca que la pantalla se cierra y se abre otra, estilo holograma de Tony Stark. `useTelon` en `src/main.jsx` y `.telon` en `src/efectos.css`.
- Con "reducir movimiento" el cambio es directo.

### Versión 34 (rama claude/zoom-al-tocar)

- El usuario eligió zoom para territorios, Sol y Luna (`enfocar`/`soltar` en `src/Globo.jsx`).

### Versión 35 (rama claude/panel-escudo)

- La ficha del mapa del 41 (The Shield) no lleva explicación: nombre y "The Thing".

### Versión 36 (rama claude/astros-fijos)

- Reemplaza la órbita de la v32: el usuario no quiere Sol ni Luna sobre el planeta. Fijos en `LUGAR` (`src/cielo.js`); el zoom mueve la cámara (`tx/ty` en `src/Globo.jsx`).

### Versión 37 (rama claude/entrada-directa)

- El usuario eligió "La portada es el inicio": no hay pantalla previa; `Escena` en `src/Dominio.jsx` lleva el nombre animado sobre `a1`.

### Versión 38 (rama claude/mapa-zonas-popup)

- Ficha de zona sobre el mapa interno (`.d-ficha`); ya no hay cartel de texto debajo. La lista de nombres sigue.

### Versión 39 (rama claude/saga-comics)

- La saga sale de `comics` en `src/data.js` sin número de ejemplar. 20b usa "Last Days" (sus cuatro series llevaron ese rótulo); 23 no tiene saga.

### Versión 40 (rama claude/mapa-limpio)

- El botón "Mapa" reinicia (`alMapa` en `src/main.jsx`); desde Tarjetas lleva al 3D.

### Versión 41 (rama claude/que-es-battleworld)

- El usuario eligió "Botón bajo el título". Textos en `src/Historia.jsx`; no cuenta el final de Secret Wars.

### Versión 42 (rama claude/boton-historia-abajo)

- "¿Qué es Battleworld?" va abajo de todo, antes del pie, en holograma amarillo.

### Versión 43 (rama claude/parpadeo-entrada)

- `.d-escena.con-arte{min-height:100%}`: no quitar, evita que la historia se vea un instante al entrar.
