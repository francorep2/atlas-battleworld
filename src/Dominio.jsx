import {useState,useEffect,useRef} from 'react'
import {AnimatePresence,motion,useScroll,useTransform} from 'motion/react'
import texto from './relatos.txt?raw'
import Scene from './Scene.jsx'
import './dominio.css'

// relatos.txt: P personaje|rol, @dominio, R resumen, B barón, H historia (H! = final), I imagen, Z zona del mapa, C cómic
// Las imágenes están en public/img/<dominio>/ (arte © Marvel, de marvel.fandom.com, solo uso privado)
export const RELATOS={}
let actual
for(const linea of texto.split('\n')){
 if(linea[0]==='@'){actual=RELATOS[linea.slice(1).trim()]={h:[],z:[],c:[],q:[]};continue}
 const k=linea.indexOf(': ');if(k<0)continue
 const t=linea.slice(0,k),v=linea.slice(k+2)
 if(t==='R')actual.r=v;else if(t==='B')actual.b=v;else if(t==='IMG')actual.img=v;else if(t==='S')actual.s=v
 else if(t==='H'||t==='H!')actual.h.push({p:v,fin:t==='H!'});else if(t==='I'){const [n,a]=v.split('|');actual.h.push({foto:n,alt:a})}
 else if(t==='Z'){const [n,x,y,d]=v.split('|');actual.z.push([n,+x,+y,d])}else if(t==='C')actual.c.push(v.split('|'));else if(t==='P')actual.q.push(v.split('|'))
}
// cuántas portadas y artes hay de cada dominio
const archivos=Object.keys(import.meta.glob('/public/img/*/*.webp',{query:'?url'}))
const hay=(dir,n)=>archivos.includes(`/public/img/${dir}/${n}.webp`)
const url=(dir,n)=>`img/${dir}/${n}.webp`
export const portada=num=>{const dir=RELATOS[num]?.img||num;return hay(dir,'a1')?url(dir,'a1'):null}
export const CHICA={'Press Start 2P':.5,Monoton:.7,Audiowide:.72,Orbitron:.68,'Cinzel Decorative':.68,'Playfair Display':.8,'Uncial Antiqua':.8,UnifrakturCook:.95,'Special Elite':.82,Rye:.78,'Russo One':.8,Creepster:.95,Fredoka:.85,'Ma Shan Zheng':.95,Cinzel:.75,Nosifer:.62}

function Escena({img,num,children,temblor}){
 return <motion.section className={`d-escena${img?' con-arte':''}`} initial="fuera" whileInView="dentro" viewport={{amount:.2}}>
  {img?<><img className="d-bruma" src={img} alt=""/>
   <motion.img className="d-vista" src={img} alt="" variants={{fuera:{scale:1.08,opacity:.25},dentro:{scale:1,opacity:1,x:temblor?[0,-9,7,-4,0]:0}}} transition={{duration:1.6,ease:'easeOut',x:{duration:.5,delay:.2}}}/></>:<Scene num={num}/>}
  <motion.div className="d-relato" variants={{fuera:{opacity:0,y:60},dentro:{opacity:1,y:0}}} transition={{duration:.7,delay:.25}}>{children}</motion.div>
 </motion.section>
}

export default function Dominio({d,th,entrada,swipe}){
 const r=RELATOS[d.num],dir=r.img||d.num,green=d.num==='1'
 const arte=n=>hay(dir,n)?url(dir,n):null
 const a1=arte('a1'),a2=arte('a2')||a1,mapa=arte('mapa')
 const comics=r.c.filter(([n])=>hay(dir,'c'+n)).map(([n,t,l])=>({src:url(dir,'c'+n),t:`#${n} · ${t}`,l}))
 const fuente=green?'Bebas Neue':th.font,escala=green?1:CHICA[th.font]||1
 const primerFin=r.h.findIndex(p=>p.fin)
 const [entrando,setEntrando]=useState(true),[zona,setZona]=useState(null),[grande,setGrande]=useState(null)
 const pasar=s=>setGrande(g=>(g+s+comics.length)%comics.length)
 const caja=useRef()
 const {scrollYProgress}=useScroll({container:caja})
 const tinte=useTransform(scrollYProgress,[0,1],[0,.22])
 useEffect(()=>{const t=setTimeout(()=>setEntrando(false),2800);return()=>clearTimeout(t)},[])
 // la imagen del medio: la segunda que no se haya usado en el relato
 const medio=r.h.some(p=>p.foto)?-1:Math.min(1,r.h.length-1)
 return <motion.div className={`dom${th.light?' claro':''}`} style={{'--bg':th.c1,'--c2':th.c2,'--ac':th.ac,'--df':`"${fuente}"`,'--esc':escala}} onPanEnd={swipe}>
  <motion.article ref={caja} className="d-viaje">
   <Escena img={a2} num={d.num} temblor>
    <small>En resumen</small><h3>{d.name}</h3><p>{r.r}</p>
    <dl className="d-baron"><dt>Barón</dt><dd><b>{d.baron==='Sin dato'?'No registrado':d.baron==='No aplica'?'No tiene':d.baron}</b>{r.b}</dd></dl>
    <span className="d-pista">Deslizá para conocer su historia ↓</span>
   </Escena>
   <section className="d-historia">
    <h3>La historia</h3>
    {r.h.map((p,k)=>p.foto?<img key={k} src={url(dir,p.foto)} alt={p.alt} loading="lazy"/>:<div key={k}>
     {k===primerFin&&<p className="d-aviso">De acá en adelante se cuenta el final.</p>}
     <p className={k===0?'d-capitular':''}>{p.p}</p>
     {k===medio&&a1&&a1!==a2&&<img src={a1} alt={`Arte de ${d.name}`} loading="lazy"/>}
    </div>)}
   </section>
   <section className="d-personajes">
    <h3>Personajes</h3>
    <ul>{r.q.map(([n,rol],k)=><motion.li key={n} initial={{opacity:0,x:k%2?24:-24}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.4}}><b>{n}</b>{rol}</motion.li>)}</ul>
   </section>
   {mapa&&<section className="d-pergamino">
    <h3>El mapa</h3>
    {r.z.length?<p>Tocá un número o el nombre de una zona.</p>:null}
    <div className="d-mapa">
     <motion.div className="d-plano" style={{transformOrigin:zona===null?'50% 50%':`${r.z[zona][1]}% ${r.z[zona][2]}%`}} animate={{scale:zona===null?1:1.7}} transition={{duration:.6,ease:'easeInOut'}}>
      <img src={mapa} alt={`Mapa de ${d.name}`} loading="lazy"/>
      {r.z.map(([n,x,y],k)=><button key={n} className={zona===k?'on':''} style={{left:`${x}%`,top:`${y+4.5}%`}} onClick={()=>setZona(zona===k?null:k)} aria-label={n}>{k+1}</button>)}
     </motion.div>
    </div>
    {r.z.length?<>
     <div className="d-cartel" aria-live="polite">
      <AnimatePresence mode="wait"><motion.div key={zona??'x'} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.2}}>
       <b>{zona===null?`${r.z.length} zonas, ninguna segura`:r.z[zona][0]}</b>{zona===null?'Elegí una para acercarte.':r.z[zona][3]}
      </motion.div></AnimatePresence>
     </div>
     <div className="d-zonas">{r.z.map(([n],k)=><button key={n} aria-pressed={zona===k} onClick={()=>setZona(zona===k?null:k)}><i>{k+1}</i>{n}</button>)}</div>
    </>:null}
   </section>}
   <section className="d-final">
    <h3>Cómics relacionados</h3>
    {comics.length?<><p>{r.s||(d.comics==='Secret Wars (serie principal)'?'Secret Wars':d.comics)}. Tocá una portada para verla grande.</p>
     <div className="d-estante">{comics.map((c,k)=><motion.button key={k} initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.3}} whileTap={{scale:.98}} onClick={()=>setGrande(k)}><img src={c.src} alt={`Portada ${c.t}`} loading="lazy"/><span><b>{c.t}</b>{c.l}</span></motion.button>)}</div></>
    :<p className="d-vacio">Este dominio no tiene una serie propia identificada.</p>}
   </section>
  </motion.article>
  <motion.div className="d-tinte" style={{opacity:tinte}}/>
  <div className="d-brasas" aria-hidden="true">{Array.from({length:18},(_,n)=><i key={n} style={{left:`${(n*41)%100}%`,animationDelay:`${-n*.8}s`,animationDuration:`${7+n%6}s`,scale:String(.6+(n%3)*.4)}}/>)}</div>
  <AnimatePresence>{entrando&&<motion.button className="d-portal" onClick={()=>setEntrando(false)} exit={{opacity:0,scale:1.6}} transition={{duration:.6}} aria-label={`Entrar a ${d.name}`}>
   <motion.span className="d-caida" initial={{opacity:0}} animate={{opacity:1,...entrada}} transition={{duration:.8,ease:'easeOut'}}>{a1?<img src={a1} alt=""/>:<Scene num={d.num}/>}</motion.span>
   <span className="d-sombra"/>
   <motion.span className="d-onda" initial={{scale:0,opacity:0}} animate={{scale:[0,9],opacity:[1,0]}} transition={{delay:.6,duration:.9,ease:'easeOut'}}/>
   <span className="d-titular">
    <motion.small initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.7}}>Estás en</motion.small>
    <strong>{d.name.split(' ').map((w,j,todas)=><span key={j}>{[...w].map((c,k)=><motion.i key={k} initial={{opacity:0,y:-60,scale:2}} animate={{opacity:1,y:0,scale:1}} transition={{delay:.75+(todas.slice(0,j).join('').length+k)*.045,type:'spring',stiffness:420,damping:18}}>{c}</motion.i>)}</span>)}</strong>
    <motion.q initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.4}}>{th.motto}</motion.q>
    <motion.em initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.7}}>Tocá para entrar</motion.em>
   </span>
  </motion.button>}</AnimatePresence>
  <AnimatePresence>{grande!==null&&<motion.div className="d-visor" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onPointerDownCapture={e=>e.stopPropagation()}>
   <button className="cerrar" onClick={()=>setGrande(null)}>Cerrar ×</button>
   <div><motion.img key={grande} src={comics[grande].src} alt={comics[grande].t} initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}}/></div>
   <footer><button onClick={()=>pasar(-1)} aria-label="Portada anterior">←</button><span>{comics[grande].t} · {grande+1} de {comics.length}</span><button onClick={()=>pasar(1)} aria-label="Portada siguiente">→</button></footer>
  </motion.div>}</AnimatePresence>
 </motion.div>
}
