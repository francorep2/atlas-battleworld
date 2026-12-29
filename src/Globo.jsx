// Planeta 3D propio: las fronteras salen del mapa de referencia (ver planeta/).
import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import color from './planeta/color.webp'
import alto from './planeta/alto.webp'
import ids from './planeta/ids.png'
import CENTROS from './planeta/centros.js'
import {D} from './data.js'
import './globo.css'

const RAD=Math.PI/180
const punto=(lat,lon,r)=>{const p=(lon+180)*RAD,t=(90-lat)*RAD;return new THREE.Vector3(-Math.cos(p)*Math.sin(t)*r,Math.cos(t)*r,Math.sin(p)*Math.sin(t)*r)}
const dominios=num=>num===20?D.filter(d=>/^20[a-d]$/.test(d.num)):D.filter(d=>d.num===String(num))
const cargar=src=>new Promise((ok,mal)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=mal;i.src=src})
const limitar=(v,a,b)=>Math.min(b,Math.max(a,v))

export default function Globo({abrir,marcados,pausa,falla}){
 const caja=useRef(null),api=useRef(null),marcas=useRef({})
 const [sel,setSel]=useState(null),[listo,setListo]=useState(false)
 const pausado=useRef(pausa);pausado.current=pausa

 useEffect(()=>{
  const el=caja.current
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{falla();return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));el.prepend(r.domElement)
  const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50)
  const inclina=new THREE.Group(),gira=new THREE.Group();inclina.add(gira);escena.add(inclina)
  const carga=new THREE.TextureLoader()
  const tex=carga.load(color,()=>setListo(true)),relieve=carga.load(alto)
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=r.capabilities.getMaxAnisotropy()
  const bola=new THREE.SphereGeometry(1,256,192)
  const tierra=new THREE.Mesh(bola,new THREE.MeshStandardMaterial({map:tex,displacementMap:relieve,displacementScale:.055,bumpMap:relieve,bumpScale:3,roughness:.85}))
  gira.add(tierra)
  // capa que ilumina el dominio elegido o buscado
  const lienzo=document.createElement('canvas');lienzo.width=1024;lienzo.height=512
  const luz=new THREE.CanvasTexture(lienzo);luz.colorSpace=THREE.SRGBColorSpace
  const capa=new THREE.Mesh(bola,new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,map:luz,emissiveMap:luz,displacementMap:relieve,displacementScale:.055,transparent:true,depthWrite:false}))
  capa.scale.setScalar(1.003);gira.add(capa)
  const aire=new THREE.Mesh(new THREE.SphereGeometry(1.16,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;void main(){float k=pow(clamp(-n.z*1.9,0.,1.),2.2);gl_FragColor=vec4(.3,.7,1.,k);}'}))
  escena.add(aire)
  const estrellas=new Float32Array(2100)
  for(let i=0;i<700;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(18);estrellas.set([v.x,v.y,-Math.abs(v.z)],i*3)}
  const cielo=new THREE.BufferGeometry();cielo.setAttribute('position',new THREE.BufferAttribute(estrellas,3))
  escena.add(new THREE.Points(cielo,new THREE.PointsMaterial({color:0xffffff,size:.07,transparent:true,opacity:.7})))
  const sol=new THREE.DirectionalLight(0xfff2dc,2.3);sol.position.set(-2,2,3);escena.add(sol,new THREE.AmbientLight(0x9fb4ff,1.1))

  let mapa=null
  cargar(ids).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0)
   mapa={w:i.width,h:i.height,d:x.getImageData(0,0,i.width,i.height).data};api.current?.repintar()})

  const v={yaw:-Math.PI/2+10*RAD,pitch:.18,dist:3.9,vy:0,auto:!matchMedia('(prefers-reduced-motion: reduce)').matches,meta:null}
  let elegido=null,buscados=[]
  const pintar=()=>{if(!mapa)return
   const x=lienzo.getContext('2d'),img=x.createImageData(mapa.w,mapa.h),set=new Set([...buscados,elegido])
   for(let p=0;p<mapa.w*mapa.h;p++){const n=mapa.d[p*4];if(!n||!set.has(n))continue
    const borde=mapa.d[(p+2)*4]!==n||mapa.d[Math.max(0,p-2)*4]!==n||mapa.d[(p+2*mapa.w)*4]!==n||mapa.d[Math.max(0,p-2*mapa.w)*4]!==n
    img.data.set(borde?[255,244,190,255]:[255,255,255,n===elegido?80:55],p*4)}
   x.putImageData(img,0,0);luz.needsUpdate=true}
  api.current={
   repintar:pintar,
   marcar(e,b){elegido=e;buscados=b;pintar()},
   zoom(f){v.auto=false;v.dist=limitar(v.dist*f,1.75,6)},
   mirar(n){const [lat,lon]=CENTROS[n];let y=-Math.PI/2-lon*RAD
    y+=Math.round((v.yaw-y)/(2*Math.PI))*2*Math.PI
    v.auto=false;v.meta={yaw:y,pitch:limitar(lat*RAD,-1.2,1.2)}}
  }

  const medir=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(medir);ro.observe(el);medir()

  const dedos=new Map();let movido=0,sep=0
  const lz=r.domElement,rayo=new THREE.Raycaster()
  const abajo=e=>{lz.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)movido=0;sep=0;v.auto=false;v.meta=null;v.vy=0}
  const mover=e=>{const a=dedos.get(e.pointerId);if(!a)return
   const dx=e.clientX-a[0],dy=e.clientY-a[1];dedos.set(e.pointerId,[e.clientX,e.clientY])
   if(dedos.size===1){movido+=Math.abs(dx)+Math.abs(dy);const k=.0022*(v.dist-1)
    v.yaw+=dx*k;v.vy=dx*k;v.pitch=limitar(v.pitch+dy*k,-1.35,1.35)}
   else{const [p,q]=[...dedos.values()],s=Math.hypot(p[0]-q[0],p[1]-q[1]);if(sep)api.current.zoom(sep/s);sep=s;movido=99}}
  const arriba=e=>{if(!dedos.delete(e.pointerId))return;sep=0
   if(e.type!=='pointerup'||movido>8||dedos.size||!mapa)return
   const b=lz.getBoundingClientRect()
   rayo.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)
   const t=rayo.intersectObject(tierra)[0]
   const n=t?mapa.d[(Math.min(mapa.h-1,Math.floor((1-t.uv.y)*mapa.h))*mapa.w+Math.floor(t.uv.x*mapa.w)%mapa.w)*4]:0
   setSel(n||null)}
  const rueda=e=>{e.preventDefault();api.current.zoom(Math.exp(e.deltaY*.0012))}
  lz.addEventListener('pointerdown',abajo);lz.addEventListener('pointermove',mover);lz.addEventListener('pointerup',arriba);lz.addEventListener('pointercancel',arriba)
  lz.addEventListener('wheel',rueda,{passive:false})

  let visible=true;const io=new IntersectionObserver(([x])=>visible=x.isIntersecting);io.observe(el)
  const w=new THREE.Vector3(),ojo=new THREE.Vector3()
  r.setAnimationLoop(()=>{
   if(!visible||pausado.current)return
   if(v.meta){v.yaw+=(v.meta.yaw-v.yaw)*.09;v.pitch+=(v.meta.pitch-v.pitch)*.09;if(Math.abs(v.meta.yaw-v.yaw)<.002)v.meta=null}
   else if(!dedos.size){if(v.auto)v.yaw+=.0016;else{v.yaw+=v.vy;v.vy*=.92}}
   inclina.rotation.x=v.pitch;gira.rotation.y=v.yaw
   // en pantallas angostas la cámara se aleja para que entre el planeta
   cam.position.z=v.dist*Math.max(1,1/cam.aspect);cam.updateMatrixWorld();inclina.updateMatrixWorld()
   r.render(escena,cam)
   for(const [n,m] of Object.entries(marcas.current)){if(!m)continue
    const [lat,lon]=CENTROS[n]
    w.copy(punto(lat,lon,1.065)).applyMatrix4(gira.matrixWorld)
    const frente=ojo.copy(cam.position).sub(w).normalize().dot(w.clone().normalize())
    w.project(cam)
    m.style.transform=`translate(${(w.x+1)/2*el.clientWidth}px,${(1-w.y)/2*el.clientHeight}px) translate(-50%,-50%)`
    m.style.opacity=limitar((frente-.2)*4,0,1);m.style.visibility=frente>.2?'visible':'hidden'}
  })
  return()=>{r.setAnimationLoop(null);ro.disconnect();io.disconnect();api.current=null
   escena.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tex.dispose();relieve.dispose();luz.dispose();r.dispose();r.domElement.remove()}
 },[])

 const clave=marcados.join()
 useEffect(()=>{api.current?.marcar(sel,clave?clave.split(',').map(Number):[])},[sel,clave])
 useEffect(()=>{if(sel)api.current?.mirar(sel)},[sel])
 const elegidos=sel?dominios(sel):[]

 return <div className="globo">
  <div className="globo-caja" ref={caja} role="application" aria-label="Planeta Battleworld en 3D. Arrastrá para girarlo.">
   {!listo&&<p className="globo-carga">Armando el planeta…</p>}
   {Object.keys(CENTROS).map(n=><button key={n} ref={e=>marcas.current[n]=e} className={`globo-num${+n===sel?' activo':''}`} onClick={()=>setSel(+n)} aria-label={`${n}, ${+n===20?'Manhattan':dominios(+n)[0]?.name}`}>{n}</button>)}
   <div className="globo-zoom"><button onClick={()=>api.current?.zoom(.8)} aria-label="Acercar">+</button><button onClick={()=>api.current?.zoom(1.25)} aria-label="Alejar">−</button></div>
  </div>
  <div className="globo-ficha" aria-live="polite">
   {!sel?<p>Arrastrá para girar, pellizcá para acercar y tocá un territorio.</p>:
    elegidos.map(d=><div key={d.n}><span><small>{d.num}</small><strong>{d.name}</strong><em>{d.baron}</em></span><button onClick={()=>abrir(d.n)}>Entrar</button></div>)}
  </div>
 </div>
}
