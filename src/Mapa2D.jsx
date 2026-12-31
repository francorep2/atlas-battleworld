// Mapa plano: arrastrar, pellizcar, doble toque y panel antes de entrar.
import {useEffect,useRef,useState} from 'react'
import mapa from './mapa.webp'
import './mapa2d.css'

const ASPECTO=2400/1297,MAXIMO=6
const entre=(v,a,b)=>Math.min(b,Math.max(a,v))

export default function Mapa2D({zonas,D,abrir,marcados}){
 const caja=useRef(null),dedos=useRef(new Map()),gesto=useRef({}),ultimo=useRef(null)
 const [t,setT]=useState(null),[medida,setMedida]=useState({w:0,h:0}),[sel,setSel]=useState(null),[suave,setSuave]=useState(false)
 const alto=medida.w/ASPECTO
 // posición del mapa sin salirse de la caja
 const ajustar=(z,x,y,m=medida)=>{z=entre(z,1,MAXIMO);const W=m.w*z,H=m.w/ASPECTO*z
  return {z,x:W<=m.w?(m.w-W)/2:entre(x,m.w-W,0),y:H<=m.h?(m.h-H)/2:entre(y,m.h-H,0)}}
 // arranca llenando el alto, para que los números no queden amontonados
 const inicial=m=>{const z=entre(m.h/(m.w/ASPECTO),1,2.6);return ajustar(z,(m.w-m.w*z)/2,0,m)}
 useEffect(()=>{const el=caja.current
  const medir=()=>{const m={w:el.clientWidth,h:el.clientHeight};if(!m.w)return;setMedida(m);setT(inicial(m))}
  const o=new ResizeObserver(medir);o.observe(el);return()=>o.disconnect()},[])
 // acercar manteniendo quieto el punto (px,py) de la caja
 const acercar=(f,px=medida.w/2,py=medida.h/2)=>setT(a=>{const z=entre(a.z*f,1,MAXIMO),k=z/a.z;return ajustar(z,px-(px-a.x)*k,py-(py-a.y)*k)})
 useEffect(()=>{const el=caja.current
  const rueda=e=>{e.preventDefault();const r=el.getBoundingClientRect();setSuave(false);acercar(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)}
  el.addEventListener('wheel',rueda,{passive:false});return()=>el.removeEventListener('wheel',rueda)})

 const lugar=([,x,y],v=t)=>({px:v.x+(x-300)/1272*medida.w*v.z,py:v.y+(y-262)/687*alto*v.z})
 const elegir=i=>{setSel(i);if(i===null)return
  // si el punto queda debajo del panel o fuera de vista, se corre el mapa
  const {px,py}=lugar(zonas[i]);if(px<30||px>medida.w-30||py<30||py>medida.h*.5){setSuave(true);setT(a=>ajustar(a.z,a.x+medida.w/2-px,a.y+medida.h*.3-py))}}
 const local=e=>{const r=caja.current.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 const bajar=e=>{if(e.target.closest('.m2-ui'))return
  caja.current.setPointerCapture(e.pointerId);const p=local(e);dedos.current.set(e.pointerId,p);setSuave(false)
  gesto.current=dedos.current.size===1?{inicio:p,movio:false}:{movio:true}}
 const mover=e=>{const d=dedos.current,antes=d.get(e.pointerId);if(!antes)return
  const p=local(e),g=gesto.current
  if(d.size===1){
   if(!g.movio&&Math.hypot(p.x-g.inicio.x,p.y-g.inicio.y)<8)return
   g.movio=true;const dx=p.x-antes.x,dy=p.y-antes.y;setT(a=>ajustar(a.z,a.x+dx,a.y+dy))
  }else{
   const [a1,b1]=[...d.values()];d.set(e.pointerId,p);const [a2,b2]=[...d.values()]
   const c1={x:(a1.x+b1.x)/2,y:(a1.y+b1.y)/2},c2={x:(a2.x+b2.x)/2,y:(a2.y+b2.y)/2}
   const f=Math.hypot(a2.x-b2.x,a2.y-b2.y)/(Math.hypot(a1.x-b1.x,a1.y-b1.y)||1)
   setT(a=>{const z=entre(a.z*f,1,MAXIMO),k=z/a.z;return ajustar(z,c2.x-(c1.x-a.x)*k,c2.y-(c1.y-a.y)*k)})
  }
  d.set(e.pointerId,p)}
 const soltar=e=>{const d=dedos.current;if(!d.delete(e.pointerId))return
  if(d.size){gesto.current={movio:true};return}
  if(gesto.current.movio||e.type==='pointercancel')return
  // toque: el número más cercano (margen generoso para el dedo)
  const p=local(e);let cerca=null,min=30
  zonas.forEach((z,i)=>{const {px,py}=lugar(z),dist=Math.hypot(px-p.x,py-p.y);if(dist<min){min=dist;cerca=i}})
  const antes=ultimo.current,ahora=Date.now();ultimo.current={...p,t:ahora}
  if(cerca!==null){ultimo.current=null;return elegir(cerca)}
  if(antes&&ahora-antes.t<320&&Math.hypot(p.x-antes.x,p.y-antes.y)<30){ultimo.current=null;setSuave(true);return t.z>MAXIMO/2?setT(inicial(medida)):acercar(2,p.x,p.y)}
  setSel(null)}

 const num=sel===null?null:zonas[sel][0]
 const elegidos=num===null?[]:D.filter(d=>num==='20'?d.num.startsWith('20'):d.num===num)
 const hallado=n=>marcados.some(m=>m===n||(n==='20'&&m.startsWith('20')))
 return <div className="m2" ref={caja} onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
   role="application" aria-label="Mapa de Battleworld. Arrastrá para moverte, pellizcá o tocá dos veces para acercar.">
  {t&&<>
   <img className={suave?'suave':''} src={mapa} alt="Mapa de Battleworld con los 41 dominios numerados" draggable="false" style={{width:medida.w,transform:`translate(${t.x}px,${t.y}px) scale(${t.z})`}}/>
   {zonas.map((z,i)=>{const {px,py}=lugar(z)
    return <button key={i} className={`m2-num${sel!==null&&num===z[0]?' activo':''}${hallado(z[0])?' hit':''}${t.z<1.7?' chico':''}${suave?' suave':''}`} style={{translate:`${px}px ${py}px`}}
     onClick={e=>{if(e.detail===0)elegir(i)}} aria-label={z[0]==='20'?'20, Manhattan':`${z[0]}, ${D.find(d=>d.num===z[0])?.name}`}>{z[0]}</button>})}
  </>}
  <div className="m2-ui m2-zoom">
   <button onClick={()=>{setSuave(true);acercar(1.6)}} aria-label="Acercar">+</button>
   <button onClick={()=>{setSuave(true);acercar(1/1.6)}} aria-label="Alejar">−</button>
   <button onClick={()=>{setSuave(true);setSel(null);setT(ajustar(1,0,0))}} aria-label="Ver todo el mapa">⤢</button>
  </div>
  {sel!==null&&<div className="m2-ui m2-panel" role="dialog" aria-label={`Territorio ${num}`}>
   <button className="m2-x" onClick={()=>setSel(null)} aria-label="Cerrar">×</button>
   {num==='20'&&<b className="m2-titulo">20 · Manhattan</b>}
   {elegidos.map(d=><div className="m2-fila" key={d.n}><span><small>{d.num}</small><strong>{d.name}</strong>{num!=='20'&&<em>{d.num==='41'?'The Thing':d.baron}</em>}</span><button onClick={()=>abrir(d.n)}>Entrar</button></div>)}
  </div>}
 </div>
}
