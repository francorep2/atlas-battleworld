// Planeta 3D propio: las fronteras salen del mapa de referencia (ver planeta/).
import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import color from './planeta/color.webp'
import alto from './planeta/alto.webp'
import ids from './planeta/ids.png'
import CENTROS from './planeta/centros.js'
import {monumentos} from './monumentos.js'
import {CIELO,LUGAR,sol as astroSol,luna,muralla} from './cielo.js'
import {D} from './data.js'
import './globo.css'

const RAD=Math.PI/180
const punto=(lat,lon,r)=>{const p=(lon+180)*RAD,t=(90-lat)*RAD;return new THREE.Vector3(-Math.cos(p)*Math.sin(t)*r,Math.cos(t)*r,Math.sin(p)*Math.sin(t)*r)}
const dominios=num=>typeof num!=='number'?[]:num===20?D.filter(d=>/^20[a-d]$/.test(d.num)):D.filter(d=>d.num===String(num))
const cargar=src=>new Promise((ok,mal)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=mal;i.src=src})
const limitar=(v,a,b)=>Math.min(b,Math.max(a,v))
// ¿el planeta está entre la cámara y el punto?
const tapado=(p,c)=>{const d=p.clone().sub(c),t=limitar(-c.dot(d)/d.lengthSq(),0,1);return d.multiplyScalar(t).add(c).length()<1.03}

export default function Globo({reinicio,abrir,marcados,pausa,falla,alListo}){
 const caja=useRef(null),api=useRef(null),marcas=useRef({}),astros=useRef({})
 const [sel,setSel]=useState(null),[listo,setListo]=useState(false)
 const pausado=useRef(pausa);pausado.current=pausa
 const holo=useRef(null),elegidoRef=useRef(sel);elegidoRef.current=sel

 useEffect(()=>{
  const el=caja.current
  let r;try{r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'})}catch{falla();return}
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));el.prepend(r.domElement)
  const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50)
  const inclina=new THREE.Group(),gira=new THREE.Group();inclina.add(gira);escena.add(inclina)
  const astrosM={sol:astroSol(),luna:luna(()=>sucio=true)}
  escena.add(...Object.values(astrosM))
  // solo se vuelve a dibujar cuando algo cambió: quieto no gasta batería
  let sucio=true
  const carga=new THREE.TextureLoader()
  const tex=carga.load(color,()=>{sucio=true;setListo(true);alListo?.()}),relieve=carga.load(alto,()=>sucio=true)
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  const esfera=new THREE.SphereGeometry(1,160,112)
  const tierra=new THREE.Mesh(esfera,new THREE.MeshLambertMaterial({map:tex,displacementMap:relieve,displacementScale:.055}))
  gira.add(tierra)
  // capa que ilumina el dominio elegido o buscado (oculta si no hay ninguno)
  const lienzo=document.createElement('canvas');lienzo.width=1024;lienzo.height=512
  const luz=new THREE.CanvasTexture(lienzo);luz.colorSpace=THREE.SRGBColorSpace
  const capa=new THREE.Mesh(esfera,new THREE.MeshLambertMaterial({color:0x000000,emissive:0xffffff,map:luz,emissiveMap:luz,displacementMap:relieve,displacementScale:.055,transparent:true,depthWrite:false}))
  capa.scale.setScalar(1.003);capa.visible=false;gira.add(capa)
  let mapa=null
  const idsListo=cargar(ids).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0)
   mapa={w:i.width,h:i.height,d:x.getImageData(0,0,i.width,i.height).data};api.current?.repintar()})
  cargar(alto).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0)
   const radio=(lat,lon)=>1+x.getImageData(Math.floor((lon/360+.5)*i.width)%i.width,Math.floor((.5-lat/180)*i.height),1,1).data[0]/255*.055
   if(!api.current)return
   gira.add(monumentos(CENTROS,punto,radio));sucio=true
   idsListo.then(()=>{if(api.current){gira.add(muralla(mapa,punto,radio));sucio=true}})})
  const aire=new THREE.Mesh(new THREE.SphereGeometry(1.16,40,28),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;void main(){float k=pow(clamp(-n.z*1.9,0.,1.),2.2);gl_FragColor=vec4(.3,.7,1.,k);}'}))
  escena.add(aire)
  const estrellas=new Float32Array(1050)
  for(let i=0;i<350;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(18);estrellas.set([v.x,v.y,-Math.abs(v.z)],i*3)}
  const cielo=new THREE.BufferGeometry();cielo.setAttribute('position',new THREE.BufferAttribute(estrellas,3))
  escena.add(new THREE.Points(cielo,new THREE.PointsMaterial({color:0xffffff,size:.07,transparent:true,opacity:.7})))
  const sol=new THREE.DirectionalLight(0xfff2dc,2.3);sol.position.set(-2,2,3);escena.add(sol,new THREE.AmbientLight(0x9fb4ff,1.1))



  const v={yaw:-Math.PI/2+10*RAD,pitch:.18,dist:3.9,vy:0,meta:null,px:0,py:0,tx:0,ty:0}
  let elegido=null,buscados=[]
  const pintar=()=>{if(!mapa)return
   const x=lienzo.getContext('2d'),img=x.createImageData(mapa.w,mapa.h),set=new Set([...buscados,elegido])
   for(let p=0;p<mapa.w*mapa.h;p++){const n=mapa.d[p*4];if(!n||!set.has(n))continue
    const borde=mapa.d[(p+2)*4]!==n||mapa.d[Math.max(0,p-2)*4]!==n||mapa.d[(p+2*mapa.w)*4]!==n||mapa.d[Math.max(0,p-2*mapa.w)*4]!==n
    img.data.set(borde?[255,244,190,255]:[255,255,255,n===elegido?80:55],p*4)}
   x.putImageData(img,0,0);luz.needsUpdate=true;capa.visible=set.size>1||elegido!==null;sucio=true}
  api.current={
   repintar:pintar,
   marcar(e,b){elegido=e;buscados=b;pintar()},
   zoom(f){v.meta=null;v.dist=limitar(v.dist*f,1.75,6);sucio=true},
   mirar(n){const [lat,lon]=CENTROS[n];let y=-Math.PI/2-lon*RAD
    y+=Math.round((v.yaw-y)/(2*Math.PI))*2*Math.PI
    v.tx=v.ty=0;v.meta={yaw:y,pitch:limitar(lat*RAD,-1.2,1.2),dist:v.dist}},
   // se acerca al territorio, al Sol o a la Luna, dejándolo abajo del centro para que entre el panel
   enfocar(n){v.vy=0
    // Sol y Luna: la cámara viaja hasta ellos sin girar el planeta
    const a=LUGAR[n];if(a){v.tx=a.x;v.ty=a.y+.2;v.meta={yaw:v.yaw,pitch:v.pitch,dist:1.7};return}
    v.tx=v.ty=0
    const [lat,lon]=CENTROS[n];let y=-Math.PI/2-lon*RAD
    y+=Math.round((v.yaw-y)/(2*Math.PI))*2*Math.PI
    v.meta={yaw:y,pitch:limitar(lat*RAD+.2,-1.2,1.2),dist:2.6}},
   soltar(){v.tx=v.ty=0;v.meta={yaw:v.yaw,pitch:.18,dist:3.9}},
   reiniciar(){Object.assign(v,{yaw:-Math.PI/2+10*RAD,pitch:.18,dist:3.9,vy:0,meta:null,px:0,py:0,tx:0,ty:0});sucio=true}
  }

  const medir=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();sucio=true}
  const ro=new ResizeObserver(medir);ro.observe(el);medir()

  const dedos=new Map();let movido=0,sep=0
  const lz=r.domElement,rayo=new THREE.Raycaster()
  const abajo=e=>{lz.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)movido=0;sep=0;v.meta=null;v.vy=0}
  const mover=e=>{const a=dedos.get(e.pointerId);if(!a)return
   const dx=e.clientX-a[0],dy=e.clientY-a[1];dedos.set(e.pointerId,[e.clientX,e.clientY])
   if(dedos.size===1){movido+=Math.abs(dx)+Math.abs(dy);const k=.0022*(v.dist-1)
    v.yaw+=dx*k;v.vy=dx*k;v.pitch=limitar(v.pitch+dy*k,-1.35,1.35);sucio=true}
   else{const [p,q]=[...dedos.values()],s=Math.hypot(p[0]-q[0],p[1]-q[1]);if(sep)api.current.zoom(sep/s);sep=s;movido=99}}
  const arriba=e=>{if(!dedos.delete(e.pointerId))return;sep=0
   if(e.type!=='pointerup'||movido>8||dedos.size||!mapa)return
   const b=lz.getBoundingClientRect()
   rayo.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)
   const t=rayo.intersectObjects([tierra,...Object.values(astrosM)],true)[0]
   const tocado=t&&Object.keys(astrosM).find(k=>{for(let o=t.object;o;o=o.parent)if(o===astrosM[k])return true;return false})
   if(tocado)return setSel(tocado)
   const n=t?mapa.d[(Math.min(mapa.h-1,Math.floor((1-t.uv.y)*mapa.h))*mapa.w+Math.floor(t.uv.x*mapa.w)%mapa.w)*4]:0
   setSel(n||null)}
  const rueda=e=>{e.preventDefault();api.current.zoom(Math.exp(e.deltaY*.0012))}
  lz.addEventListener('pointerdown',abajo);lz.addEventListener('pointermove',mover);lz.addEventListener('pointerup',arriba);lz.addEventListener('pointercancel',arriba)
  lz.addEventListener('wheel',rueda,{passive:false})

  let visible=true;const io=new IntersectionObserver(([x])=>visible=x.isIntersecting);io.observe(el)
  const w=new THREE.Vector3(),ojo=new THREE.Vector3()
  r.setAnimationLoop(()=>{
   if(!visible||pausado.current)return
   const dx=v.tx-v.px,dy=v.ty-v.py
   if(Math.abs(dx)+Math.abs(dy)>.002){v.px+=dx*.11;v.py+=dy*.11;sucio=true}
   if(v.meta){sucio=true;let falta=0;for(const k of ['yaw','pitch','dist']){const d=v.meta[k]-v[k];v[k]+=d*.11;falta=Math.max(falta,Math.abs(d))}if(falta<.003)v.meta=null}
   else if(!dedos.size&&Math.abs(v.vy)>.0002){v.yaw+=v.vy;v.vy*=.92}
   else if(!sucio)return
   sucio=false
   inclina.rotation.x=v.pitch;gira.rotation.y=v.yaw
   // en pantallas angostas la cámara se aleja para que entre el planeta
   cam.position.set(v.px,v.py,v.dist*Math.max(1,1/cam.aspect));cam.updateMatrixWorld();inclina.updateMatrixWorld()
   r.render(escena,cam)
   // el holograma flota encima del territorio elegido y lo sigue al girar
   const h=holo.current,n0=elegidoRef.current
   if(h&&n0){const astro=LUGAR[n0]
    if(astro)w.copy(astro);else w.copy(punto(...CENTROS[n0],1.06)).applyMatrix4(gira.matrixWorld)
    const frente=astro?1:ojo.copy(cam.position).sub(w).normalize().dot(w.clone().normalize());w.project(cam)
    const W=el.clientWidth,H=el.clientHeight,x=(w.x+1)/2*W,y=(1-w.y)/2*H,a=h.offsetWidth,b=h.offsetHeight
    const izq=limitar(x-a/2,6,W-a-6),sube=y-b-(astro?52:34),abajo=sube<6&&y+44+b<H
    h.style.transform=`translate(${izq}px,${abajo?y+44:limitar(sube,6,H-b-6)}px)`
    h.style.setProperty('--x',`${limitar(x-izq,14,a-14)}px`)
    h.classList.toggle('abajo',abajo);h.classList.toggle('oculto',frente<.1)}
   for(const [n,m] of Object.entries(astros.current)){if(!m)continue
    w.copy(LUGAR[n])
    const oculto=tapado(w,cam.position);w.y-=.12;w.project(cam)
    m.style.visibility=oculto?'hidden':'visible'
    m.style.transform=`translate(${(w.x+1)/2*el.clientWidth}px,${(1-w.y)/2*el.clientHeight}px) translate(-50%,0)`}
   for(const [n,m] of Object.entries(marcas.current)){if(!m)continue
    const [lat,lon]=CENTROS[n]
    w.copy(punto(lat,lon,1.06)).applyMatrix4(gira.matrixWorld)
    const frente=ojo.copy(cam.position).sub(w).normalize().dot(w.clone().normalize())
    w.project(cam)
    m.style.transform=`translate(${(w.x+1)/2*el.clientWidth}px,${(1-w.y)/2*el.clientHeight}px) translate(-50%,10%)`
    const o=frente>.2?String(Math.round(limitar((frente-.2)*4,0,1)*10)/10):'0'
    if(m.dataset.o!==o){m.dataset.o=o;m.style.opacity=o;m.style.visibility=o==='0'?'hidden':'visible'}}
  })
  return()=>{r.setAnimationLoop(null);ro.disconnect();io.disconnect();api.current=null
   escena.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tex.dispose();relieve.dispose();luz.dispose();r.dispose();r.domElement.remove()}
 },[])

 const habia=useRef(false)
 const clave=marcados.join()
 useEffect(()=>{if(!reinicio)return;habia.current=false;setSel(null);api.current?.reiniciar()},[reinicio])
 useEffect(()=>{api.current?.marcar(sel,clave?clave.split(',').map(Number):[])},[sel,clave])
 // al buscar, el planeta gira hasta el primer resultado
 useEffect(()=>{if(clave)api.current?.mirar(+clave.split(',')[0])},[clave])
 useEffect(()=>{
  if(sel){habia.current=true;api.current?.enfocar(sel)}
  else if(habia.current){habia.current=false;api.current?.soltar()}
  if(!sel)return
  // tocar fuera del mapa también cierra
  const fuera=e=>{if(caja.current&&!e.composedPath().includes(caja.current)&&!pausado.current)setSel(null)}
  addEventListener('click',fuera);return()=>removeEventListener('click',fuera)
 },[sel])
 const elegidos=sel?dominios(sel):[]
 const astro=typeof sel==='string'?CIELO[sel]:null,extra=astro

 return <div className="globo">
  <div className="globo-caja" ref={caja} role="application" aria-label="Planeta Battleworld en 3D. Arrastrá para girarlo.">
   {!listo&&<p className="globo-carga">Armando el planeta…</p>}
   {Object.keys(CENTROS).map(n=><button key={n} ref={e=>marcas.current[n]=e} className={`globo-num${+n===sel?' activo':''}`} onClick={()=>setSel(+n)} aria-label={`${n}, ${+n===20?'Manhattan':dominios(+n)[0]?.name}`}>{n}</button>)}
   {Object.keys(LUGAR).map(k=><button key={k} ref={e=>astros.current[k]=e} className="globo-astro" onClick={()=>setSel(k)}>{k==='sol'?'Sol':'Luna'}</button>)}
   <div className="globo-zoom"><button onClick={()=>api.current?.zoom(.8)} aria-label="Acercar">+</button><button onClick={()=>api.current?.zoom(1.25)} aria-label="Alejar">−</button></div>
   {sel&&<div className={`holo${sel==='luna'?' ancho':''}`} ref={holo} key={sel} role="dialog" aria-label={astro?astro.nombre:`Territorio ${sel}`}>
    <div className="holo-panel">
     <button className="holo-x" onClick={()=>setSel(null)} aria-label="Cerrar">×</button>
     {elegidos.length>1&&<b className="holo-titulo">20 · Manhattan</b>}
     {astro&&<b className="holo-titulo">{astro.nombre}</b>}
     {extra&&<div className="holo-extra"><small>{extra.sub}</small><p>{extra.texto}</p></div>}
     {elegidos.map(d=><div className={elegidos.length>1?'holo-fila':'holo-uno'} key={d.n}><span><small>{d.num}</small><strong>{d.name}</strong><em>{d.num==='41'?'The Thing':d.baron}</em></span><button onClick={()=>abrir(d.n)}>Entrar</button></div>)}
    </div>
   </div>}
  </div>
  <p className="globo-ayuda">{sel?'':'Arrastrá para girar, pellizcá para acercar y tocá un territorio.'}</p>
 </div>
}
