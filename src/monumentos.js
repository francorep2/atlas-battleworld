// Un objeto 3D característico por territorio (número del mapa). Solo objetos y
// construcciones, sin personajes. Todo se une en una sola malla para que sea liviano.
import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const pieza=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
 g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv')
 g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
 const col=new THREE.Color(c),a=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<a.length;i+=3)a.set([col.r,col.g,col.b],i)
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
// x, z: posición en el piso; y: altura de la base
const caja=(w,h,d,c,x=0,z=0,y=0,ry=0)=>pieza(new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,0,ry)
const cil=(a,b,h,c,x=0,z=0,y=0,n=7)=>pieza(new THREE.CylinderGeometry(a,b,h,n),c,x,y+h/2,z)
const cono=(r,h,c,x=0,z=0,y=0,n=6)=>pieza(new THREE.ConeGeometry(r,h,n),c,x,y+h/2,z)
const bola=(r,c,x=0,y=0,z=0)=>pieza(new THREE.IcosahedronGeometry(r,1),c,x,y,z)
const cupula=(r,c,x=0,z=0,y=0)=>pieza(new THREE.SphereGeometry(r,10,5,0,Math.PI*2,0,Math.PI/2),c,x,y,z)
const aro=(r,t,c,x=0,y=0,z=0,rx=0,arco=Math.PI*2)=>pieza(new THREE.TorusGeometry(r,t,5,16,arco),c,x,y,z,rx)

const arbol=(x,z,h,c='#4ee05a')=>[cil(.06,.09,h*.45,'#6b4423',x,z),cono(h*.28,h*.45,c,x,z,h*.35),cono(h*.2,h*.35,c,x,z,h*.65)]
const torre=(x,z,h,c,punta,r=.16)=>[cil(r,r*1.15,h,c,x,z),cono(r*1.5,r*2.4,punta,x,z,h)]
const castillo=(m,t)=>[caja(.9,.4,.6,m),caja(.4,.7,.4,m),cono(.3,.45,t,0,0,.7,4),...[[-.5,.3],[.5,.3],[-.5,-.3],[.5,-.3]].flatMap(([x,z])=>torre(x,z,.65,m,t,.12)),caja(.18,.26,.04,'#2a1a10',0,.31)]
const ciudad=(c,luz)=>[[-.45,.1,.6],[-.18,-.2,.95],[.14,.12,1.3],[.45,-.1,.75],[.05,-.4,.55]].flatMap(([x,z,h])=>[caja(.22,h,.22,c,x,z),caja(.23,.05,.23,luz,x,z,h*.55),caja(.23,.05,.23,luz,x,z,h*.8)])

const M={
 1:()=>[...arbol(-.45,.1,1),...arbol(.4,-.15,1.2),...arbol(.1,.35,.7),pieza(new THREE.OctahedronGeometry(.25),'#c6ff3a',-.05,.28,-.05)],
 2:()=>[caja(.3,1.1,.3,'#7d766c',-.25,0,0,.4),caja(.26,.7,.26,'#6a645c',.25,.1),caja(.2,.45,.2,'#585349',.45,-.3,0,.7),cono(.2,.35,'#9a3b22',-.25,0,1.1,4),caja(.5,.12,.4,'#4a453f',0,.3)],
 3:()=>[caja(1,.25,.8,'#3b2a44'),caja(.7,.25,.56,'#4a3355',0,0,.25),caja(.42,.5,.34,'#3b2a44',0,0,.5),cono(.1,.55,'#ff4a3a',-.2,0,1,4),cono(.1,.55,'#ff4a3a',.2,0,1,4)],
 4:()=>[cono(.55,.75,'#e8c66a',-.15,0,0,4),cono(.35,.48,'#d8b155',.45,.2,0,4),cono(.24,.32,'#c99f45',.2,-.45,0,4),bola(.09,'#fff3b0',-.15,.95,0)],
 5:()=>[...torre(0,0,1.15,'#cfe6ee','#35d6ff',.14),...torre(-.4,.15,.7,'#a9c3cc','#35d6ff',.11),...torre(.4,.1,.85,'#a9c3cc','#35d6ff',.11),aro(.3,.035,'#35d6ff',0,.8,0,Math.PI/2)],
 6:()=>[caja(.7,.45,.4,'#a8693a',-.15),caja(.72,.3,.06,'#c4844c',-.15,.21,.45),caja(.16,.28,.03,'#3a2414',-.15,.22),cil(.09,.09,.8,'#3f8f4a',.5,.1),caja(.26,.09,.09,'#3f8f4a',.62,.1,.4),cil(.06,.06,.28,'#3f8f4a',.72,.1,.42)],
 7:()=>[caja(.34,1.3,.34,'#59627a'),caja(.24,.8,.24,'#474f66',.42,.1),aro(.38,.015,'#ffffff',0,1,.2),aro(.25,.015,'#ffffff',0,1,.2),aro(.12,.015,'#ffffff',0,1,.2),bola(.12,'#e8364a',0,1.4,0)],
 8:()=>[...ciudad('#8c95ad','#ffd35a'),cono(.09,.3,'#ff3a6e',.14,.12,1.3,4)],
 9:()=>castillo('#cbb89a','#8a2f2a'),
 10:()=>[pieza(new THREE.ConeGeometry(.45,.55,7),'#7a5a43',0,.55,0,Math.PI),cil(.47,.45,.14,'#5fc46a',0,0,.82),...arbol(-.15,0,.5,'#b35ee0').map(g=>g.translate(0,.95,0)),cono(.14,.45,'#7fe6d8',.2,.05,.96),bola(.08,'#7a5a43',.55,.45,.1)],
 11:()=>[0,1,2].flatMap(i=>[caja(.5-i*.12,.26,.5-i*.12,'#e9d8b4',0,0,i*.4),cono(.56-i*.12,.2,'#b3261e',0,0,i*.4+.24,4).rotateY(Math.PI/4)]).concat(cil(.02,.02,.2,'#e0b341',0,0,1.24)),
 12:()=>[cil(.6,.65,.15,'#e9e2c8'),cupula(.34,'#ffd45a',0,0,.15),...torre(-.45,.1,.8,'#f4efe0','#ffd45a',.08),...torre(.45,.1,.95,'#f4efe0','#ffd45a',.08),cono(.07,.4,'#ffd45a',0,0,.45)],
 13:()=>[cupula(.38,'#c9533a',-.2),cupula(.25,'#e0734f',.38,.15),cupula(.18,'#b0432f',.1,-.4),cil(.02,.02,.7,'#dddddd',-.2,0,.3),bola(.08,'#7ef0ff',-.2,1.05,0)],
 14:()=>[caja(.4,.2,.4,'#6f6a63'),cil(.07,.07,.85,'#7a4a24',0,0,.2),caja(.85,.42,.42,'#b9c2cc',0,0,.95),cil(.09,.09,.08,'#d9a441',0,0,.2)],
 15:()=>[pieza(new THREE.DodecahedronGeometry(.4),'#8b8f8a',0,.2,0),caja(.1,.75,.04,'#e8f2ff',0,0,.45),caja(.42,.08,.09,'#e0b341',0,0,1.2),cil(.045,.045,.25,'#6a3b1c',0,0,1.28),bola(.08,'#e0b341',0,1.58,0)],
 16:()=>[cil(.2,.3,1,'#5a4a6e',0,0,0,8),caja(.6,.2,.3,'#776292',0,0,1),...[.14,.28,.42].map(r=>aro(r,.015,'#ffffff',0,.62,.32))],
 17:()=>[caja(.35,.35,.35,'#ff5a5a',-.3,.1,0,.3),caja(.35,.35,.35,'#4ab3ff',.15,.05),caja(.3,.3,.3,'#ffd23a',-.08,.08,.36,.6),bola(.2,'#5be07a',.45,.2,.25)],
 18:()=>[cil(.3,.36,.18,'#4a3560'),aro(.34,.08,'#e0a832',0,.62,0),bola(.2,'#3dff9a',0,.62,0),cono(.09,.22,'#e0a832',0,0,1.02,4)],
 19:()=>[...castillo('#8b929c','#2fbf6a'),...torre(0,-.05,1.35,'#77808a','#2fbf6a',.14)],
 20:()=>ciudad('#d9c4a0','#4ab3ff'),
 21:()=>[...torre(0,0,1.2,'#e3e7f5','#ff5ac8',.1),aro(.32,.04,'#ff5ac8',0,.75,0,Math.PI/2),aro(.45,.03,'#7ae0ff',0,.55,0,Math.PI/2),cupula(.3,'#aab4d8')],
 22:()=>[caja(.12,.35,.7,'#77716a'),...[[-.4,'#d8342c'],[.4,'#2f6fe0']].flatMap(([x,c])=>[cil(.03,.03,1.1,'#dddddd',x,0),caja(.34,.24,.03,c,x+(x<0?.18:-.18),0,.85)])],
 23:()=>[bola(.38,'#ffd92e',0,.38,0),bola(.24,'#ffd92e',0,.85,.15),cono(.11,.24,'#ff8c1a',0,0,0).rotateX(Math.PI/2).translate(0,.8,.34),bola(.04,'#111111',-.1,.93,.35),bola(.04,'#111111',.1,.93,.35)],
 24:()=>[cil(.04,.06,.5,'#777777'),caja(.2,.18,.85,'#c9452f',0,0,.55),caja(1.1,.04,.24,'#e8d9a8',0,.15,.55),caja(1.1,.04,.24,'#e8d9a8',0,.15,.85),caja(.4,.04,.14,'#e8d9a8',0,-.36,.66),caja(.04,.22,.14,'#c9452f',0,-.38,.66),caja(.04,.34,.05,'#444444',0,.46,.52)],
 25:()=>[cil(.18,.6,.75,'#5a3b30',0,0,0,9),cil(.19,.19,.04,'#ff6a1a',0,0,.75,9),cono(.13,.35,'#ffb31a',0,0,.76),bola(.1,'#ff6a1a',.1,1.3,0),bola(.07,'#8a8a8a',-.1,1.45,0),...arbol(.6,.2,.45)],
 26:()=>[cil(.34,.42,.3,'#3a3f3a'),...[[-.28,.75],[0,1.05],[.28,.75]].flatMap(([x,h])=>[cil(.06,.09,h,'#3fae54',x,0,.3),cono(.13,.26,'#62d873',x,0,h+.25,5)])],
 27:()=>[...ciudad('#2a2350','#22f0e0'),aro(.62,.02,'#ff3ad0',0,.45,0,Math.PI/2)],
 28:()=>[...torre(-.4,0,.85,'#d8dde6','#e8434a',.13),caja(.14,.12,.8,'#cfd6e2',.2,0,.55),caja(.75,.04,.22,'#2f6fe0',.2,0,.6),cono(.08,.2,'#e8434a',.2,0,0).rotateX(Math.PI/2).translate(0,.62,.4),caja(.04,.24,.18,'#e8434a',.2,-.34,.64)],
 29:()=>[caja(.9,.18,.5,'#8d6ab0'),aro(.34,.13,'#e0304a',0,.75,0,0,Math.PI),caja(.26,.3,.26,'#e0304a',-.34,0,.45),caja(.26,.3,.26,'#e0304a',.34,0,.45),caja(.27,.12,.27,'#dddddd',-.34,0,.33),caja(.27,.12,.27,'#dddddd',.34,0,.33)],
 30:()=>[...[-.16,.16].flatMap(x=>[cil(.03,.05,.9,'#8a8f9a',x,.12),cil(.03,.05,.9,'#8a8f9a',x,-.12)]),caja(.56,.24,.46,'#6b7280',0,0,.9),cono(.4,.22,'#3c424d',0,0,1.14,4),bola(.1,'#ff2a2a',0,1.02,.28)],
 31:()=>[cil(.06,.11,.8,'#6e5238'),caja(.45,.08,.08,'#6e5238',.18,0,.55),caja(.08,.3,.08,'#6e5238',-.2,0,.55),caja(.3,.08,.08,'#6e5238',-.1,0,.5),pieza(new THREE.DodecahedronGeometry(.22),'#b88a5a',.45,.16,.25),bola(.13,'#efe8d6',-.45,.13,.25)],
 32:()=>[caja(1,.45,.45,'#d9d2c0'),caja(.3,.62,.5,'#e9e2d0'),cupula(.22,'#4fae8a',0,0,.62),cono(.26,.3,'#55607a',-.4,0,.45,4),cono(.26,.3,'#55607a',.4,0,.45,4)],
 33:()=>[caja(1,.4,.5,'#c96a4a'),cono(.45,.38,'#3b4a6b',-.25,0,.4,4),cono(.45,.38,'#3b4a6b',.25,0,.4,4),caja(.16,.26,.04,'#fff0c0',0,.26),caja(.1,.3,.1,'#8a4632',.32,0,.55)],
 34:()=>[cil(.04,.04,.4,'#666666'),...[[.45,'#e8e8e8'],[.32,'#d8262c'],[.2,'#e8e8e8'],[.09,'#d8262c']].map(([r,c],i)=>pieza(new THREE.CylinderGeometry(r,r,.06,16),c,0,.75,i*.025,Math.PI/2)),caja(.05,.05,.45,'#333333',.12,.3,.8)],
 35:()=>[cil(.06,.09,.95,'#8a5a30'),...[0,1,2,3,4,5].map(i=>pieza(new THREE.ConeGeometry(.1,.55,4),'#35c25a',.26,0,0,0,0,-Math.PI/2-.25).rotateY(i*Math.PI/3).translate(0,.98,0)),caja(.3,.3,.3,'#e9d8b4',.45,.1),cono(.28,.22,'#c94a3a',.45,.1,.3,4)],
 36:()=>[-.36,0,.36].flatMap(x=>[cil(.16,.16,.12,'#3a3a42',x,0),cil(.12,.12,.6,'#6affc0',x,0,.12,9),cupula(.14,'#3a3a42',x,0,.72)]),
 37:()=>[caja(1,.12,.4,'#3a1416'),aro(.45,.1,'#8a1c1c',0,.58,0),pieza(new THREE.CircleGeometry(.36,16),'#ff7a1a',0,.58,0),cono(.09,.35,'#2a0d0d',-.45,0,.85,4),cono(.09,.35,'#2a0d0d',.45,0,.85,4)],
 38:()=>[...[[-.4,.1,.5],[0,-.1,.65],[.4,.15,.42]].flatMap(([x,z,h])=>[caja(.26,h,.1,'#b9bec4',x,z),cil(.13,.13,.1,'#b9bec4',0,0,0,12).rotateX(Math.PI/2).translate(x,h-.05,z-.05)]),caja(.07,.45,.07,'#5a3f2c',.18,.4),caja(.25,.07,.07,'#5a3f2c',.18,.4,.3)],
 39:()=>[[.0,.62,.42,'#aab4c0'],[.45,.3,.26,'#ff5a3a']].flatMap(([x,y,r,c])=>[aro(r*.7,r*.22,c,x,y,0),...Array.from({length:8},(_,i)=>pieza(new THREE.BoxGeometry(r*.28,r*.34,r*.3),c,0,r*.98,0).rotateZ(i*Math.PI/4).translate(x,y,0))]),
 40:()=>[cil(.55,.6,.14,'#c9a23a'),cupula(.3,'#ffd45a',0,0,.14),aro(.5,.035,'#7ae0ff',0,.6,0,Math.PI/2.4),...torre(-.35,-.2,.55,'#d8b450','#ffd45a',.07),...torre(.38,-.2,.75,'#d8b450','#ffd45a',.07)],
 41:()=>[[0,.3,0,.36],[-.42,.22,.05,.26],[.42,.22,.05,.26],[-.15,.7,0,.24],[.2,.68,.04,.2],[.02,1,0,.17]].map(([x,y,z,r],i)=>pieza(new THREE.DodecahedronGeometry(r),i%2?'#c25f1f':'#e07b2e',x,y,z,i,i*.7))
}
const PEQUENOS=new Set([7,17,18,28,33,24,23])

// centros: {n:[lat,lon]}; punto(lat,lon,r); radio(lat,lon) = altura del terreno
export function monumentos(centros,punto,radio){
 const partes=[]
 for(const [n,[lat,lon]] of Object.entries(centros)){
  const s=PEQUENOS.has(+n)?.08:.125
  const fuera=punto(lat,lon,1).normalize()
  const norte=punto(lat+1,lon,1).sub(punto(lat-1,lon,1)).normalize()
  const este=new THREE.Vector3().crossVectors(norte,fuera).normalize()
  // inclinado hacia el norte para que de frente se vea el costado y no solo el techo
  const arriba=fuera.clone().addScaledVector(norte,.9).normalize()
  const m=new THREE.Matrix4().makeBasis(este,arriba,new THREE.Vector3().crossVectors(este,arriba))
   .setPosition(fuera.multiplyScalar(radio(lat,lon)-.004)).scale(new THREE.Vector3(s,s,s))
  for(const g of M[n]())partes.push(g.applyMatrix4(m))
 }
 const g=mergeGeometries(partes);partes.forEach(p=>p.dispose());g.computeVertexNormals()
 return new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}))
}
