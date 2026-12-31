import {createRoot} from 'react-dom/client'
import {useEffect,useState,useCallback,useRef} from 'react'
import {AnimatePresence,motion,MotionConfig} from 'motion/react'
import {D} from './data.js'
import './fonts.js'
import {THEMES} from './themes.js'
import './style.css'
import Dominio,{CHICA} from './Dominio.jsx'
import Mapa2D from './Mapa2D.jsx'
import Globo from './Globo.jsx'
import './holo.css'
import './efectos.css'
import Historia from './Historia.jsx'
const ZONAS=[['1', 936, 294], ['2', 1019, 335], ['3', 368, 564], ['4', 477, 462], ['5', 477, 605], ['6', 505, 531], ['7', 602, 427], ['8', 564, 573], ['9', 628, 518], ['10', 716, 662], ['11', 624, 582], ['12', 741, 537], ['13', 835, 689], ['14', 836, 518], ['15', 834, 598], ['16', 772, 712], ['17', 730, 786], ['18', 869, 472], ['19', 944, 553], ['20', 891, 563], ['21', 909, 633], ['22', 982, 713], ['23', 808, 762], ['24', 845, 786], ['25', 937, 792], ['26', 1055, 765], ['27', 1214, 605], ['28', 1137, 702], ['29', 1100, 556], ['30', 1247, 487], ['31', 1379, 639], ['32', 1368, 484], ['33', 1451, 505], ['34', 1137, 492], ['35', 1239, 809], ['36', 1239, 721], ['37', 509, 836], ['38', 577, 909], ['39', 713, 909], ['40', 974, 894], ['41', 760, 843], ['3', 1529, 575], ['37', 1376, 810], ['38', 1252, 907], ['7', 568, 452], ['17', 765, 760], ['28', 1100, 748], ['18', 869, 510]]

const fromHash=()=>{const m=location.hash.match(/^#dominio-(\d+)$/);return m&&D[m[1]-1]?+m[1]:null}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()

const ENTRY={
 shake:{x:[60,-18,10,-4,0],opacity:[0,1,1,1,1]},drop:{y:[-120,0],opacity:[0,1]},slash:{clipPath:['polygon(0 0,0 0,0 100%,0 100%)','polygon(0 0,160% 0,100% 100%,0 100%)']},
 rise:{y:[110,0],opacity:[0,1]},scan:{clipPath:['inset(0 0 100% 0)','inset(0 0 0% 0)']},swing:{rotate:[-7,3,-1,0],opacity:[0,1,1,1]},zoom:{scale:[1.35,1],opacity:[0,1]},
 flip:{rotateY:[80,0],opacity:[0,1]},unroll:{clipPath:['inset(0 50% 0 50%)','inset(0 0% 0 0%)']},warp:{scale:[.6,1],skewX:[14,0],filter:['blur(12px)','blur(0px)']},
 bolt:{filter:['brightness(5)','brightness(.6)','brightness(3)','brightness(1)'],opacity:[0,1,1,1]},spin:{rotate:[-18,0],scale:[.75,1],opacity:[0,1]},bounce:{scale:[.4,1.08,.96,1],opacity:[0,1,1,1]}}
const vars=th=>({'--c1':th.c1,'--c2':th.c2,'--ac':th.ac,'--df':`"${th.font}"`})

function Detail({n,go,close}){
 const d=D[n-1],th=THEMES[d.num]
 return <motion.div className={`detail s-${th.shape}${th.light?' light':''}`} style={{...vars(d.num==='1'?{...th,font:'Bebas Neue'}:th),'--esc':d.num==='1'?1:CHICA[th.font]||1}} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} role="dialog" aria-modal="true" aria-label={d.name}>
  <Dominio key={n} d={d} th={th} entrada={ENTRY[th.entry]} swipe={(e,i)=>{if(e.pointerType==='touch'&&Math.abs(i.offset.x)>70&&Math.abs(i.offset.x)>Math.abs(i.offset.y)*1.5)go(i.offset.x<0?1:-1)}}/>
  <nav className="bar">
   <button onClick={()=>go(-1)}>← Anterior</button>
   <button onClick={close}>Mapa</button>
   <button onClick={()=>go(1)}>Siguiente →</button>
  </nav>
 </motion.div>
}

// pantalla de arranque: se va cuando el planeta está armado (mínimo 1,8 s, máximo 7 s; se puede saltar tocando)
function Carga({listo,fin}){
 const [minimo,setMinimo]=useState(false)
 useEffect(()=>{const a=setTimeout(()=>setMinimo(true),1800),b=setTimeout(fin,7000);return()=>{clearTimeout(a);clearTimeout(b)}},[])
 useEffect(()=>{if(listo&&minimo)fin()},[listo,minimo])
 return <motion.button className="carga" onClick={fin} exit={{opacity:0,scale:1.15}} transition={{duration:.6}} aria-label="Saltar la carga">
  <span className="carga-globo" aria-hidden="true"><i/><i/><i/><i/><i/><b/></span>
  <strong>Battleworld</strong><small role="status">Cargando el mapa…</small>
  <span className="carga-barra" aria-hidden="true"/>
 </motion.button>
}

// la pantalla se cierra, cambia lo que hay detrás y se vuelve a abrir
function useTelon(){
 const [fase,setFase]=useState(null),ocupado=useRef(false),relojes=useRef([])
 useEffect(()=>()=>relojes.current.forEach(clearTimeout),[])
 const telon=useCallback(cambio=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return cambio()
  if(ocupado.current)return
  ocupado.current=true;setFase('cierra')
  relojes.current=[setTimeout(()=>{cambio();setFase('abre')},330),setTimeout(()=>{setFase(null);ocupado.current=false},920)]
 },[])
 return [telon,fase&&<div className={`telon ${fase}`} aria-hidden="true"><i/><b/><span><u/><u/><u/></span></div>]
}
function App(){
 const [sel,setSel]=useState(fromHash),[,setDir]=useState(1),[q,setQ]=useState(''),[view,setView]=useState('globo'),[cargando,setCargando]=useState(()=>!fromHash()),[armado,setArmado]=useState(false)
 const open=n=>{location.hash=n?`dominio-${n}`:'atlas';setSel(n)}
 const go=useCallback(s=>{setDir(s);setSel(c=>{const n=(c-1+s+D.length)%D.length+1;history.replaceState(null,'',`#dominio-${n}`);return n})},[])
 const [telon,cortina]=useTelon()
 // "Mapa" vuelve al mapa como al principio: sin búsqueda ni nada elegido
 const [reinicio,setReinicio]=useState(0),[historia,setHistoria]=useState(false)
 const alMapa=()=>{setQ('');setView(v=>v==='tarjetas'?'globo':v);setReinicio(n=>n+1);open(null)}
 useEffect(()=>{const f=()=>setSel(fromHash());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{document.body.style.overflow=sel?'hidden':''
  if(!sel)return
  const k=e=>{if(e.key==='ArrowRight')telon(()=>go(1));if(e.key==='ArrowLeft')telon(()=>go(-1));if(e.key==='Escape')telon(alMapa)}
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[sel,go])
 const list=D.filter(d=>norm(`${d.num} ${d.name} ${d.baron} ${d.comics}`).includes(norm(q)))
 return <MotionConfig reducedMotion="user">
  <AnimatePresence>{cargando&&<Carga key="carga" listo={armado} fin={()=>setCargando(false)}/>}</AnimatePresence>
  <header inert={!!sel||historia} className="simple"><h1>Battleworld</h1></header>
  <main inert={!!sel||historia}>
   <div className="tools">
    <input id="q" type="search" placeholder="Buscar dominio, barón o cómic" value={q} onChange={e=>setQ(e.target.value)} aria-label="Buscar"/>
   </div>
   <div className="views">{[['globo','3D'],['mapa','2D'],['tarjetas','Tarjetas']].map(([k,l])=><button key={k} aria-pressed={view===k} onClick={()=>view!==k&&telon(()=>setView(k))}>{l}</button>)}</div>
   {view==='globo'&&<div className="visor"><Globo reinicio={reinicio} pausa={!!sel||historia} abrir={n=>{setDir(1);open(n)}} falla={()=>{setView('mapa');setArmado(true)}} alListo={()=>setArmado(true)} marcados={q?[...new Set(list.map(d=>parseInt(d.num)))]:[]}/></div>}
   {view==='mapa'&&<>
    <motion.div className="visor" initial={{opacity:.4,scale:.97}} animate={{opacity:1,scale:1}}>
     <Mapa2D key={reinicio} zonas={ZONAS} D={D} abrir={n=>{setDir(1);open(n)}} marcados={q?list.map(d=>d.num):[]}/>
    </motion.div>
    <p className="globo-ayuda">Arrastrá para moverte, pellizcá o tocá dos veces para acercar y tocá un número.</p>
   </>}
   {view==='tarjetas'&&<motion.ul layout className="grid">
    <AnimatePresence mode="popLayout">{list.map(d=><motion.li layout key={d.n} initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.92}} whileHover={{y:-6}} whileTap={{scale:.97}}>
     <button className={`card s-${THEMES[d.num].shape}${THEMES[d.num].light?' light':''}`} style={vars(THEMES[d.num])} onClick={()=>{setDir(1);open(d.n)}}>
      <img className="card-img" src={`img/mini/${d.num}.webp`} alt="" loading="lazy" decoding="async"/><span className="info"><span className="num">{d.num}</span><strong>{d.name}</strong><small>{d.baron}</small></span>
     </button></motion.li>)}</AnimatePresence>
   </motion.ul>}
   {!list.length&&<p className="empty">Ningún dominio coincide. Probá con otra palabra.</p>}
   <button className="que-es" onClick={()=>telon(()=>setHistoria(true))}>¿Qué es Battleworld?</button>
   <footer><p>Marvel Comics y sus personajes e imágenes © MARVEL. Todos los derechos reservados.</p><p>Guía de fans, no oficial y sin relación con Marvel.</p></footer>
  </main>
  <AnimatePresence>{sel&&<Detail key="detail" n={sel} go={x=>telon(()=>go(x))} close={()=>telon(alMapa)}/>}</AnimatePresence>
  <AnimatePresence>{historia&&<Historia cerrar={()=>telon(()=>setHistoria(false))}/>}</AnimatePresence>
  {cortina}
 </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
