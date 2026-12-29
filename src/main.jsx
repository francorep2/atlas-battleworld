import {createRoot} from 'react-dom/client'
import {useEffect,useState,useCallback,useRef} from 'react'
import {AnimatePresence,motion,MotionConfig} from 'motion/react'
import {D,BIOMES} from './data.js'
import Scene from './Scene.jsx'
import {load,save} from './images.js'
import './fonts.js'
import {THEMES} from './themes.js'
import './style.css'
import Greenland,{PORTADA} from './Greenland.jsx'
import mapa from './mapa.webp'
const ZONAS=[['1', 936, 294], ['2', 1019, 335], ['3', 368, 564], ['4', 477, 462], ['5', 477, 605], ['6', 505, 531], ['7', 602, 427], ['8', 564, 573], ['9', 628, 518], ['10', 716, 662], ['11', 624, 582], ['12', 741, 537], ['13', 835, 689], ['14', 836, 518], ['15', 834, 598], ['16', 772, 712], ['17', 730, 786], ['18', 869, 472], ['19', 944, 553], ['20', 891, 563], ['21', 909, 633], ['22', 982, 713], ['23', 808, 762], ['24', 845, 786], ['25', 937, 792], ['26', 1055, 765], ['27', 1214, 605], ['28', 1137, 702], ['29', 1100, 556], ['30', 1247, 487], ['31', 1379, 639], ['32', 1368, 484], ['33', 1451, 505], ['34', 1137, 492], ['35', 1239, 809], ['36', 1239, 721], ['37', 509, 836], ['38', 577, 909], ['39', 713, 909], ['40', 974, 894], ['41', 760, 843], ['3', 1529, 575], ['37', 1376, 810], ['38', 1252, 907], ['7', 568, 452], ['17', 765, 760], ['28', 1100, 748], ['18', 869, 510]]

const fromHash=()=>{const m=location.hash.match(/^#dominio-(\d+)$/);return m&&D[m[1]-1]?+m[1]:null}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()

function Gallery({n,title='Tus imágenes'}){
 const [urls,setUrls]=useState([]),[err,setErr]=useState('')
 const blobs=useRef([])
 const show=list=>{blobs.current=list;setUrls(u=>{u.forEach(URL.revokeObjectURL);return list.map(b=>URL.createObjectURL(b))})}
 useEffect(()=>{load(n).then(v=>show(v||[])).catch(()=>setErr('Este navegador no permite guardar imágenes.'))},[n])
 const put=async list=>{show(list);try{await save(n,list);setErr('')}catch{setErr('No se pudo guardar. La imagen se pierde al cerrar.')}}
 return <section className="gallery">
  <h3>{title}</h3>
  <div className="thumbs">
   <AnimatePresence>{urls.map((u,i)=><motion.figure key={u} initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.9}}>
    <img src={u} alt={`Imagen ${i+1} que cargaste`}/>
    <button onClick={()=>put(blobs.current.filter((_,j)=>j!==i))} aria-label={`Quitar imagen ${i+1}`}>×</button>
   </motion.figure>)}</AnimatePresence>
   <label className="add">+ Agregar imagen
    <input id={`file-${n}`} type="file" accept="image/*" multiple onChange={e=>{put([...blobs.current,...e.target.files]);e.target.value=''}}/>
   </label>
  </div>
  <p className="note">{err||'Quedan guardadas solo en este navegador y dispositivo.'}</p>
 </section>
}

const ENTRY={
 shake:{x:[60,-18,10,-4,0],opacity:[0,1,1,1,1]},drop:{y:[-120,0],opacity:[0,1]},slash:{clipPath:['polygon(0 0,0 0,0 100%,0 100%)','polygon(0 0,160% 0,100% 100%,0 100%)']},
 rise:{y:[110,0],opacity:[0,1]},scan:{clipPath:['inset(0 0 100% 0)','inset(0 0 0% 0)']},swing:{rotate:[-7,3,-1,0],opacity:[0,1,1,1]},zoom:{scale:[1.35,1],opacity:[0,1]},
 flip:{rotateY:[80,0],opacity:[0,1]},unroll:{clipPath:['inset(0 50% 0 50%)','inset(0 0% 0 0%)']},warp:{scale:[.6,1],skewX:[14,0],filter:['blur(12px)','blur(0px)']},
 bolt:{filter:['brightness(5)','brightness(.6)','brightness(3)','brightness(1)'],opacity:[0,1,1,1]},spin:{rotate:[-18,0],scale:[.75,1],opacity:[0,1]},bounce:{scale:[.4,1.08,.96,1],opacity:[0,1,1,1]}}
const vars=th=>({'--c1':th.c1,'--c2':th.c2,'--ac':th.ac,'--df':`"${th.font}"`})

function Detail({n,go,close}){
 const d=D[n-1],th=THEMES[d.num]
 return <motion.div className={`detail s-${th.shape}${th.light?' light':''}`} style={vars(th)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} role="dialog" aria-modal="true" aria-label={d.name}>
  {d.num==='1'?<Greenland key="g1" d={d} swipe={(e,i)=>{if(e.pointerType==='touch'&&Math.abs(i.offset.x)>70&&Math.abs(i.offset.x)>Math.abs(i.offset.y)*1.5)go(i.offset.x<0?1:-1)}}><Gallery n={n}/></Greenland>:
  <motion.article key={n} initial={{opacity:1}} animate={ENTRY[th.entry]} transition={{duration:.75,ease:'easeOut'}}
    onPanEnd={(e,i)=>{if(e.pointerType==='touch'&&Math.abs(i.offset.x)>70&&Math.abs(i.offset.x)>Math.abs(i.offset.y)*1.5)go(i.offset.x<0?1:-1)}}>
    <div className="hero"><Scene num={d.num}/>
     <div className="title"><span>Dominio {d.num} · {th.motto}</span><h2>{d.name}</h2></div>
    </div>
    <div className="body">
     {[<p className="story panel" key="s">{d.story}</p>,
       <dl key="d"><div className="panel"><dt>Barón o gobernante</dt><dd>{d.baron}</dd></div><div className="panel"><dt>Cómics relacionados</dt><dd>{d.comics}</dd></div></dl>,
       <Gallery key="g" n={n}/>].map((el,i)=><motion.div key={i} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{delay:.25+i*.12}}>{el}</motion.div>)}
    </div>
  </motion.article>}
  <nav className="bar">
   <button onClick={()=>go(-1)}>← Anterior</button>
   <button onClick={close}>Ver atlas</button>
   <button onClick={()=>go(1)}>Siguiente →</button>
  </nav>
 </motion.div>
}

function App(){
 const [sel,setSel]=useState(fromHash),[,setDir]=useState(1),[q,setQ]=useState(''),[biome,setBiome]=useState(null),[view,setView]=useState('mapa'),[zoom,setZoom]=useState(1),[manhattan,setManhattan]=useState(false)
 const open=n=>{location.hash=n?`dominio-${n}`:'atlas';setSel(n)}
 const go=useCallback(s=>{setDir(s);setSel(c=>{const n=(c-1+s+D.length)%D.length+1;history.replaceState(null,'',`#dominio-${n}`);return n})},[])
 useEffect(()=>{const f=()=>setSel(fromHash());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{document.body.style.overflow=sel?'hidden':''
  if(!sel)return
  const k=e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);if(e.key==='Escape')open(null)}
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[sel,go])
 const list=D.filter(d=>(!biome||d.biome===biome)&&norm(`${d.num} ${d.name} ${d.baron} ${d.comics}`).includes(norm(q)))
 return <MotionConfig reducedMotion="user">
  <header inert={!!sel}>
   <Scene num="19"/>
   <div className="hero-text">
    <motion.span initial={{opacity:0,letterSpacing:'.6em'}} animate={{opacity:1,letterSpacing:'.08em'}} transition={{duration:1.4}}>Por decreto del Dios Emperador Doom</motion.span>
    <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:.2,duration:.8}}>Battleworld</motion.h1>
    <p>41 dominios, un solo trono. El 20, Manhattan, se divide en cuatro. Elegí dónde entrar.</p>
    <motion.button className="cta" whileHover={{scale:1.05}} whileTap={{scale:.95}} onClick={()=>{setDir(1);open(1+Math.floor(Math.random()*D.length))}}>Que Doom decida</motion.button>
   </div>
  </header>
  <main inert={!!sel}>
   <div className="tools">
    <input id="q" type="search" placeholder="Buscar dominio, barón o cómic" value={q} onChange={e=>setQ(e.target.value)} aria-label="Buscar"/>
    <div className="chips">{[[null,['Todos']],...Object.entries(BIOMES)].map(([k,[label,h]])=>
     <button key={label} aria-pressed={biome===k} style={{'--h':h??45}} onClick={()=>setBiome(k)}>{label}</button>)}</div>
   </div>
   <div className="views">{[['mapa','Mapa'],['tarjetas','Tarjetas']].map(([k,l])=><button key={k} aria-pressed={view===k} onClick={()=>setView(k)}>{l}</button>)}</div>
   {view==='mapa'&&<>
    <div className="zoom"><button onClick={()=>setZoom(z=>Math.max(1,z-.5))} disabled={zoom===1} aria-label="Alejar">−</button><button onClick={()=>setZoom(z=>Math.min(4,z+.5))} disabled={zoom===4} aria-label="Acercar">+</button><span>Tocá un número para abrir el dominio.</span></div>
    <AnimatePresence>{manhattan&&<motion.div className="manhattan" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}><strong>20. Manhattan</strong>
     {D.filter(d=>d.num.startsWith('20')&&d.num.length===3).map(d=><button key={d.n} onClick={()=>{setManhattan(false);setDir(1);open(d.n)}}>{d.num} · {d.name}</button>)}</motion.div>}</AnimatePresence>
    <motion.div className="mapwrap" initial={{opacity:.4,scale:.97}} animate={{opacity:1,scale:1}}>
     <div className="map" style={{'--z':zoom}}>
      <img src={mapa} alt="Mapa de Battleworld con los 41 dominios numerados"/>
      {ZONAS.map(([num,x,y],i)=>{const d=D.find(v=>v.num===(num==='20'?'20b':num)),hit=(q||biome)&&list.includes(d)
       return <motion.button key={i} className={`spot${hit?' hit':''}`} style={{left:`${(x-300)/12.72}%`,top:`${(y-262)/6.87}%`}} whileHover={{scale:1.3}} whileTap={{scale:.85}} onClick={()=>{if(num==='20')return setManhattan(m=>!m);setDir(1);open(d.n)}} aria-label={num==='20'?'20, Manhattan':`${d.num}, ${d.name}`} title={num==='20'?'Manhattan':d.name}/>})}
     </div>
    </motion.div>
   </>}
   {view==='tarjetas'&&<motion.ul layout className="grid">
    <AnimatePresence mode="popLayout">{list.map(d=><motion.li layout key={d.n} initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.92}} whileHover={{y:-6}} whileTap={{scale:.97}}>
     <button className={`card s-${THEMES[d.num].shape}${THEMES[d.num].light?' light':''}`} style={vars(THEMES[d.num])} onClick={()=>{setDir(1);open(d.n)}}>
      {d.num==='1'?<img className="card-img" src={PORTADA} alt=""/>:<Scene num={d.num} live={false}/>}<span className="info"><span className="num">{d.num}</span><strong>{d.name}</strong><small>{d.baron}</small></span>
     </button></motion.li>)}</AnimatePresence>
   </motion.ul>}
   {!list.length&&<p className="empty">Ningún dominio coincide. Probá con otra palabra o elegí «Todos».</p>}
   <footer>Guía personal no oficial. Algunas series y detalles conviene verificarlos.</footer>
  </main>
  <AnimatePresence>{sel&&<Detail key="detail" n={sel} go={go} close={()=>open(null)}/>}</AnimatePresence>
 </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
