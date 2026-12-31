# Atlas de Battleworld: cambios

## Versión 1 (29/12/2026)

- Mapa esquemático y vista de tarjetas, con buscador y filtros por ambiente.
- Ficha de cada dominio con paisaje animado, flechas, teclado y deslizamiento en el celular.
- Carga de imágenes propias, guardadas solo en el navegador.

![Vistas en PC y celular](vista.png)

## Stack
React, Vite y Motion, compilado a un solo archivo HTML (`npm run build` con `npx vite build`).

## Versión 2 (29/12/2026)

- El mapa ahora es la imagen de referencia original, con zonas clicables sobre cada número y las letras a-d de Manhattan.
- Botones para acercar y alejar.

![Mapa en PC y celular](vista-mapa.png)

## Probar en tu computadora
- Rápido: abrir `atlas-battleworld.html` con doble clic.
- Para desarrollar (requiere Node.js): `npm install` y `npm run dev`; abrir la dirección que muestra (normalmente http://localhost:5173).

## Versión 3 (29/12/2026)

- El mapa muestra solo el planeta: sin lista lateral, recuadro de Manhattan ni títulos.
- Al tocar el 20 se eligen sus cuatro partes (20a a 20d).

![Mapa en celular](vista-mapa.png)

## Versión 4 (29/12/2026)

- Diseño nuevo con estética Latveria/Doom: castillo animado, hierro remachado, verde y oro.
- Cada uno de los 44 dominios tiene escena animada, paleta, tipografía, paneles, transición y lema propios (`src/scenes.js` y `src/themes.js`).
- Tipografías incluidas en el archivo, así funcionan sin internet.

![Inicio, tarjetas y dos dominios](vista-diseno.png)

![Dominios 1 a 20c](hoja1.png)

![Dominios 20d a 41](hoja2.png)

## Versión 5 (29/12/2026)

- Greenland es el primer dominio inmersivo: entrada con impacto, escenas a pantalla completa con portadas y páginas, mapa con marcas, medidor de exposición gamma y brasas.
- Código en `src/Greenland.jsx`, `src/greenland.css` e imágenes en `src/g1/`. Sirve de modelo para los demás.

![Recorrido de Greenland](vista-greenland.png)

## Versión 6 (29/12/2026)

- Se sacó el medidor de exposición gamma.

![Greenland sin la barra](vista-sin-barra.png)

## Versión 7 (29/12/2026)

- Entrada: golpe con destello y onda, título letra por letra y fondo oscurecido para que se lea.
- Textos: letra Bebas Neue en títulos, alineados a la izquierda y más grandes; pista «Deslizá hacia abajo».
- Mapa: marcas chicas numeradas que no tapan los nombres, acercamiento a la zona y lista de zonas.
- Cómics: las cuatro imágenes a la vista y visor con anterior y siguiente.

![Recorrido](vista-greenland-v7.jpg)

![Entrada, mapa y visor](vista-greenland-v7-detalle.jpg)

## Versión 8 (29/12/2026)

- Se sacaron de Greenland las imágenes que mandó Franco (eran solo referencia).
- Nuevas, buscadas en marvel.fandom.com (arte © Marvel, solo uso privado): portadas de Planet Hulk #1 a #5, viñetas y el mapa oficial.

![Greenland con las imágenes nuevas](vista-greenland-v8.jpg)

## Versión 9 (29/12/2026)

- Greenland con orden claro: resumen y barón, historia en 4 pasos (el final queda oculto hasta tocar), mapa y cómics con nombre, portada y una línea.
- Historia verificada en marvel.fandom.com.

![Greenland con la narrativa nueva](vista-greenland-v9.jpg)

## Versión 10 (29/12/2026)

- La historia de Greenland pasa a ser un solo relato corrido y detallado, con imágenes intercaladas; ya no está partida en 4 pantallas.
- El final va al pie, con un aviso antes.

![El relato de Greenland](vista-greenland-v10.jpg)

## Versión 11 (29/12/2026)

- Los 44 dominios usan la misma forma que Greenland, con sus colores, letra, entrada y lema: resumen y barón, historia narrada, personajes y roles, mapa (Greenland y Weirdworld) y cómics con portada.
- Imágenes de marvel.fandom.com en `public/img/<dominio>/`. Textos en `src/relatos.txt`.
- La web ya no es un solo archivo: `npm run build` deja `dist/index.html` más la carpeta `dist/img`.

![Entradas](vista-v11-entradas.jpg)

![Resúmenes](vista-v11-resumenes.jpg)

![Personajes](vista-v11-personajes.jpg)

## Versión 12 (29/12/2026): planeta 3D

- Vista "Planeta 3D" (la principal): globo propio con relieve, mar, atmósfera y estrellas. Se gira, se acerca y se toca cada territorio para ver nombre y barón y entrar.
- Las fronteras están calcadas de `src/mapa.webp`; textura y relieve se generan con `herramientas/planeta.py`.
- La búsqueda y los filtros resaltan territorios en el globo. El mapa plano y las tarjetas siguen igual.
- Dependencia nueva: `three`.

![Planeta 3D](vista-v12-planeta.jpg)

## Versión 13 (29/12/2026): arranque en Windows

- `LEVANTAR.bat`: con doble clic instala Node.js (si falta) y las dependencias, y abre el atlas. Sin probar en Windows. Sin cambios visuales.

## Versión 15 (29/12/2026): portada holográfica

- La portada pasa del estilo verde y dorado a panel de visualización holográfico: cuadrícula, cian, letra Orbitron, visor con esquinas de puntería. Los dominios no cambian.
- Estilos en `src/holo.css`.

![Portada holográfica](vista-v15-holograma.jpg)

## Versión 16 (29/12/2026): sol, luna, muro y tarjetas

- Sol (Johnny Storm) y luna (Knowhere) fuera del planeta, y muro 41 de roca (La Mole). Al tocarlos se abre su ficha con arte del cómic. Modelos propios en `src/cielo.js`.
- La luna es la cabeza de un Celestial según la wiki, no de un Centinela.
- Tarjetas rectas, todas iguales, con la imagen completa y el texto debajo.

![Sol, luna, muro y tarjetas](vista-v16-cielo.jpg)

## Versión 17 (29/12/2026): luna modelada en Blender

- La luna sigue el dibujo de Guardians of Knowhere #1: calavera de tres cuartos, nuca abierta con maquinaria y luces, ojos encendidos y mandíbula abierta en curva.
- Al tocarla se acerca para verla en grande.
- Se genera con `herramientas/luna.py` (Blender 4.0) y queda en `src/luna.glb`. No hace falta Blender para levantar la app.

![Luna: app, dibujo y modelo](vista-v17-luna.jpg)

## Publicación web (31/12/2026)

- Publicación automática en GitHub Pages desde `main`. No cambia la interfaz.

## Versión 18 (31/12/2026): botones holograma y pantalla de carga

- Pantalla de carga al abrir la web: planeta de líneas y barrido; dura entre 2 y 3 segundos y se puede saltar tocando.
- En los dominios, la barra (Anterior / Ver atlas / Siguiente) y los botones toman el color, la letra y la forma de cada dominio.
- "La Mole" ahora es "The Thing".
- Se quitó "Tus imágenes".
- El panel del mapa 3D ya no muestra imágenes.

![Carga](vista-v18-carga.jpg)
![Botones de cada dominio](vista-v18-botones.jpg)

## Versión 19 (31/12/2026): sin diálogos en las imágenes

- Se cambiaron por portadas sin diálogos: Greenland (resumen y dinosaurio), Egypta y New Mars.
- En Thors #4 se borró el globo de diálogo; en el mapa de Greenland, el texto del recuadro.
- Anterior / Ver atlas / Siguiente vuelven al estilo holograma en todos los dominios.

![Versión 19](vista-v19-sin-dialogos.jpg)

## Versión 20 (31/12/2026): portadas enteras

- En la entrada, el resumen y la lista de cómics las portadas se ven completas; el texto va debajo.

![Versión 20](vista-v20-portadas.jpg)

## Versión 21 (31/12/2026): mapa 2D

- Arrastrar, pellizcar y doble toque; botones +, − y "ver todo".
- Al tocar un número aparece un panel con el nombre y "Entrar" (ya no entra directo).
- Números de tamaño fijo y con más margen para acertar.

![Versión 21](vista-v21-mapa2d.jpg)

## Versión 22 (31/12/2026): imágenes fundidas con el fondo

- Entrada, resumen e historia: las imágenes se pierden de a poco en el fondo, sin corte recto abajo ni en los laterales.

![Versión 22](vista-v22-degradado.jpg)

## Versión 23 (31/12/2026): nombres de territorios

- Egypta → Egyptia, The Eye of Agamotto → The Hidden Isle of Agamotto, Attilan → New Attilan, Marvel 616 / 1610 → Manhattan 616 / 1610.

![Versión 23](vista-v23-nombres.jpg)

## Versión 24 (31/12/2026): la luna no se mueve

- Al tocar la luna se queda en su lugar; solo aparece la ficha.

![Versión 24](vista-v24-luna.jpg)

## Versión 25 (31/12/2026): imágenes revisadas y de borde a borde

- Las imágenes ocupan todo el ancho.
- Doom ya no sale con las dos O entrelazadas.
- Imágenes corregidas: New Mars, The Hidden Isle of Agamotto, Doomstadt y The Far East. Valley of Flame pasa a tener carpeta propia.

![Versión 25](vista-v25-imagenes.jpg)

## Versión 26 (31/12/2026): Doomstadt y las "O"

- Al entrar a Doomstadt aparece God Emperor Doom en su trono; la ciudad queda en la historia.
- Ahora sí: las dos O de Doom se ven separadas.

![Versión 26](vista-v26-doomstadt.jpg)

## Versión 27 (31/12/2026): Doomstadt en mármol y dorado

![Versión 27](vista-v27-marmol.jpg)

## Versión 28 (31/12/2026): mejores portadas

New Mars, The Hidden Isle of Agamotto, Manhattan 1610, The Far East y The Shield.

![Versión 28](vista-v28-portadas.jpg)

## Versión 29 (31/12/2026): pie con derechos

![Versión 29](vista-v29-footer.jpg)

## Versión 30 (31/12/2026): holograma animado

- Interferencia en el título, barrido de escaneo, aros del proyector, onda en el número elegido, paneles que se proyectan y reflejos en pestañas y barra.

![Versión 30](vista-v30-holograma.gif)

## Versión 31 (31/12/2026): transición entre vistas

- Se quitó el barrido de escaneo.
- Animación al cambiar entre 3D, 2D y Tarjetas.
- Los objetos 3D extra se probaron y se sacaron a pedido.

![Versión 31](vista-v31-3d.jpg)

## Versión 32 (31/12/2026): Sol y Luna en órbita

- Más chicos y giran junto con el mapa.
- Arreglo: la cruz de los paneles de Sol, Luna y Manhattan no respondía.

![Versión 32](vista-v32-sol-luna.jpg)

## Versión 33 (31/12/2026): la pantalla se cierra y se abre

- Al cambiar entre 3D, 2D y Tarjetas, y con Anterior, Siguiente y Mapa.
- "Ver atlas" ahora se llama "Mapa".

![Versión 33](vista-v33-telon.jpg)

## Versión 34 (31/12/2026): zoom al tocar

- El mapa 3D se acerca al territorio, al Sol o a la Luna, y vuelve al zoom normal al cerrar o tocar afuera.
- El Sol y la Luna se abren tocando el nombre o el modelo, y el panel sale de ellos.

![Versión 34](vista-v34-zoom.jpg)

## Versión 35 (31/12/2026): ficha del muro

Al tocarlo en los mapas muestra solo el nombre y "The Thing".

![Versión 35](vista-v35-escudo.jpg)

## Versión 36 (31/12/2026): Sol y Luna fijos en el espacio

Más chicos, a los costados del planeta; al tocarlos la cámara va hasta ellos.

![Versión 36](vista-v36-astros.jpg)

## Versión 37 (31/12/2026): sin "Tocá para entrar"

La portada es el inicio de cada dominio: se anima igual que antes y el resumen está justo debajo.

![Versión 37](vista-v37-entrada.jpg)

## Versión 38 (31/12/2026): mapa de Greenland

La información de cada zona aparece sobre el mapa, junto al número, como en el de Battleworld.

![Versión 38](vista-v38-mapa-zonas.jpg)

## Versión 39 (31/12/2026): saga en Cómics Relacionados

El nombre del arco o saga va en grande, con la letra y el color del dominio.

![Versión 39](vista-v39-saga.jpg)

## Versión 40 (31/12/2026): "Mapa" vuelve al mapa limpio

Sin territorio elegido, sin búsqueda y con el zoom normal.

![Versión 40](vista-v40-mapa-limpio.jpg)

## Versión 41 (31/12/2026): ¿Qué es Battleworld?

Botón bajo el título que abre la historia contada por pasos, con estilo holograma.

![Versión 41](vista-v41-historia.jpg)

## Versión 42 (31/12/2026): botón de historia abajo y en amarillo

![Versión 42](vista-v42-boton.jpg)

## Versión 43 (31/12/2026): sin parpadeo al entrar

Ya no asoma "La historia" mientras carga la portada.

![Versión 43](vista-v43-parpadeo.jpg)
