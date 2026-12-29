// El sol, la luna y el muro viviente. Modelos propios; el arte de la ficha sale de los cómics.
import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const CIELO={
 sol:{nombre:'El Sol',sub:'Johnny Storm',img:'img/cielo/sol.webp',texto:'Doom condenó a Johnny Storm por rebelde y dejó que Susan eligiera el castigo: ella lo subió al cielo, donde arde como el sol de Battleworld.'},
 luna:{nombre:'La Luna',sub:'Knowhere',img:'img/cielo/luna.webp',texto:'La cabeza de un Celestial que vino a reclamar este mundo. Doom lo destruyó y dejó la cabeza flotando como advertencia.'},
 muro:{sub:'El muro es La Mole',img:'img/cielo/muro.webp',texto:'Doom convenció a Ben Grimm de volverse parte del Escudo, la muralla que separa los dominios de los horrores del otro lado.'}
}
export const LUGAR={sol:new THREE.Vector3(-.95,.96,0),luna:new THREE.Vector3(.98,.92,0)}

const azar=i=>{const s=Math.sin(i*91.7)*43758.5;return s-Math.floor(s)}

export function sol(){
 const g=new THREE.Group()
 const bola=new THREE.IcosahedronGeometry(.13,3),p=bola.attributes.position,col=[],a=new THREE.Color('#ff7a00'),b=new THREE.Color('#ffe86a')
 for(let i=0;i<p.count;i++){const c=a.clone().lerp(b,azar(p.getX(i)*31+p.getY(i)*57+p.getZ(i)*13));col.push(c.r,c.g,c.b)}
 bola.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
 g.add(new THREE.Mesh(bola,new THREE.MeshBasicMaterial({vertexColors:true})))
 const llama=new THREE.MeshBasicMaterial({color:'#ffa51f'}),arriba=new THREE.Vector3(0,1,0)
 for(let i=0;i<16;i++){const d=new THREE.Vector3(Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8),0)
  const l=new THREE.Mesh(new THREE.ConeGeometry(.026,i%2?.06:.1,5),llama);l.position.copy(d).multiplyScalar(.155);l.quaternion.setFromUnitVectors(arriba,d);g.add(l)}
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,10,64,64,64)
 r.addColorStop(0,'rgba(255,220,120,.9)');r.addColorStop(1,'rgba(255,120,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128)
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false}))
 halo.scale.setScalar(.62);g.add(halo);g.position.copy(LUGAR.sol);return g
}

export function luna(){
 const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c,flatShading:true})
 const pon=(geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,typeof c==='string'?m(c):c);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o}
 pon(new THREE.IcosahedronGeometry(.12,1),'#9aa7b4',0,.02,0,1,1.1,1)          // cráneo
 pon(new THREE.BoxGeometry(.12,.075,.09),'#7f8b97',0,-.11,.035)               // mandíbula
 const ojo=new THREE.MeshBasicMaterial({color:'#ff5a3a'})
 for(const s of [-1,1]){pon(new THREE.IcosahedronGeometry(.032,0),'#1b222b',s*.045,0,.1);pon(new THREE.IcosahedronGeometry(.015,0),ojo,s*.045,0,.128)}
 for(let i=0;i<5;i++)pon(new THREE.BoxGeometry(.014,.028,.012),'#e2e8ee',-.042+i*.021,-.085,.082)
 for(let i=0;i<9;i++)pon(new THREE.BoxGeometry(.022,.03+azar(i)*.05,.022),'#5d6874',(azar(i+9)-.5)*.16,.13+azar(i+3)*.025,(azar(i+21)-.5)*.1) // ciudad minera
 g.rotation.y=-.35;g.position.copy(LUGAR.luna);return g
}

// rocas naranjas a lo largo de la franja 41 (se lee del mapa de identificadores)
export function muralla(mapa,punto,radio){
 const partes=[],PASOS=130
 for(let k=0;k<PASOS;k++){
  const x=Math.floor(k/PASOS*mapa.w);let suma=0,n=0
  for(let y=0;y<mapa.h;y++)if(mapa.d[(y*mapa.w+x)*4]===41){suma+=y;n++}
  if(!n)continue
  const lat=(.5-(suma/n+.5)/mapa.h)*180,lon=((x+.5)/mapa.w-.5)*360
  const g=new THREE.DodecahedronGeometry(.019+azar(k)*.009,0);g.deleteAttribute('uv')
  g.rotateX(azar(k+1)*3);g.rotateY(azar(k+2)*3)
  g.translate(...punto(lat,lon,radio(lat,lon)+.004).toArray())
  const c=new THREE.Color(['#d9722b','#c25f1f','#e8883a'][k%3]),col=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<col.length;i+=3)col.set([c.r,c.g,c.b],i)
  g.setAttribute('color',new THREE.BufferAttribute(col,3));partes.push(g)
 }
 const g=mergeGeometries(partes);partes.forEach(p=>p.dispose())
 return new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}))
}
