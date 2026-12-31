// num: fondo oscuro | fondo claro | acento | fuente | forma | entrada | escena | lema
const T=`1|#06180a|#2f7a1e|#a8ff3e|Bangers|claw|shake|radiacion|Zona radiactiva
2|#140f12|#7a3b2a|#c6e05a|Russo One|torn|drop|ruinas|El último futuro
3|#140b1f|#8a2f45|#ff5c7a|Cinzel|blade|slash|piramideAcero|Solo sobreviven los fuertes
4|#2a1704|#c98b25|#ffd66b|Cinzel Decorative|temple|rise|egipto|Bajo la luna y el sol
5|#031520|#0d5a72|#3ff2ff|Orbitron|hud|scan|hud|Todos blindados
6|#2b120a|#c8642e|#ffcf8a|Rye|poster|swing|western|Se busca justicia
7|#10081f|#4a2b80|#ff4d5e|Bangers|web|zoom|telas|La red lo cubre todo
8|#0b1020|#263a66|#ffb03a|Special Elite|file|flip|vigilia|Archivo clasificado
9|#e8d5ab|#b9955c|#7a1f12|UnifrakturCook|parchment|unroll|tudor|Anno Domini
10|#1a0b33|#c0527a|#7dffd6|Uncial Antiqua|blob|warp|islas|Más allá del mapa
11|#2a0606|#b32b17|#ffd9a0|Ma Shan Zheng|scroll|unroll|pagodas|El torneo aguarda
12|#10224a|#d9a62e|#fff0a8|Playfair Display|deco|rise|torresOro|Orden perfecto
13|#2b0d08|#a83a1c|#9cffb0|Audiowide|capsule|drop|tripodes|Invasión roja
14|#0a1430|#3f66a8|#cfe6ff|Pirata One|shield|bolt|tormenta|La ley del trueno
15|#06231d|#1f7a66|#f3df8b|Cinzel Decorative|arch|rise|espada|El acero del reino
16|#05050f|#1d2a6b|#ff7ad9|Monoton|hex|spin|multired|Muchas realidades
17|#8fd8ff|#ffe27a|#d5266a|Fredoka|bubble|bounce|juguetes|Hora del recreo
18|#12021f|#5b127a|#ffb13b|Uncial Antiqua|circle|spin|mandala|Secretos sellados
19|#f2efe8|#c9a24a|#7a5a0c|Cinzel Decorative|iron|bolt|castillo|Todos aclaman a Doom
20a|#07122b|#3b6fb6|#b9e4ff|Audiowide|hex|warp|cristales|La ciudad inhumana
20b|#10131f|#c2503a|#ffd23f|Bebas Neue|comic|slash|manhattan|La ciudad que no duerme
20c|#05070d|#24445e|#59c7ff|Russo One|cut|scan|manhattanNoche|El mundo definitivo
20d|#061409|#31502a|#c8ff6a|Creepster|drip|drop|catacumbas|Bajo las calles
21|#140a2e|#2a6fb0|#ff9df5|Orbitron|cut|zoom|neonFuturo|Mañana distante
22|#161616|#6b3a2a|#ff6a2b|Russo One|torn|shake|guerra|Nadie se rinde
23|#0b1b24|#3b5a4a|#ffdd33|Special Elite|file|drop|lluvia|Noche de humor negro
24|#2b3a1e|#d99a4e|#fff1c4|Rye|poster|swing|aviones|Cielos salvajes
25|#1c0502|#c23a0a|#ffc14d|Pirata One|claw|shake|volcan|Tierra que arde
26|#0d0f0c|#4b5a32|#e63b2e|Bebas Neue|cut|slash|fabrica|Resistir en las sombras
27|#08021c|#7b1fa2|#00ffe1|Press Start 2P|hud|scan|rejilla|Sistema corporativo
28|#0a1a3f|#e0885a|#fff2b0|Bebas Neue|capsule|rise|escuadron|Hacia el cielo
29|#1d0326|#7a1f4f|#ff6bd0|Playfair Display|deco|flip|palacio|Dinastía reinante
30|#0c0d10|#5a2b2b|#ff3344|Orbitron|hex|scan|reflectores|Vigilancia total
31|#24140a|#9a6a3a|#f5c97b|Special Elite|torn|swing|paramo|El largo camino
32|#1c0d3a|#2f8a7a|#ffec5c|Audiowide|blob|warp|escuela|Lo nuevo de la especie
33|#2460d8|#ffb020|#fff45c|Bangers|comic|bounce|retro|Capítulo de sábado
34|#110406|#5a0f18|#ff2d55|Nosifer|drip|drop|mira|Contrato abierto
35|#06304a|#2fb6b0|#ffe0f0|Fredoka|arch|rise|isla|La isla resiste
36|#14020c|#6a0b2b|#ff3b6b|UnifrakturCook|temple|flip|clones|Muchas copias
37|#1a0000|#b01800|#ffb000|Nosifer|claw|shake|infierno|La puerta se abrió
38|#090d07|#3d4a2a|#b6ff5a|Creepster|drip|drop|manos|No están quietos
39|#080a0f|#404b63|#ff4040|Orbitron|hud|scan|engranajes|Orden mecánico
40|#02030f|#2a1a6b|#ffd1ff|Monoton|circle|spin|gemas|Seis luces
41|#101418|#6f8290|#d7f3ff|Cinzel|shield|rise|muro|Nadie cruza`
export const THEMES=Object.fromEntries(T.split('\n').map(l=>{const [num,c1,c2,ac,font,shape,entry,scene,motto]=l.split('|');return[num,{c1,c2,ac,font,shape,entry,scene,motto,light:['9','17','19'].includes(num)}]}))
