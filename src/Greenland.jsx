import {useState,useEffect,useRef} from 'react'
import {AnimatePresence,motion,useScroll,useTransform} from 'motion/react'
import puno from './g1/puno.webp'
import hulk from './g1/hulk.webp'
import num2 from './g1/num2.webp'
import pag1 from './g1/pag1.webp'
import pag2 from './g1/pag2.webp'
import mapa from './g1/mapa.webp'
import './greenland.css'

export const PORTADA=hulk
// posiciones medidas sobre el mapa (en % de ancho y alto)
const ZONAS=[['Barrens of the Tribal Hulks',23,38,'El territorio de las tribus de Hulks. Los estandartes y las calaveras avisan: no sigas.'],['Fang Mountain',55,35.5,'La cordillera del colmillo cierra el paso al norte.'],['Mud Kingdom',27,58,'El reino del barro y su fortaleza sobre la roca.'],['Gamma Lake',85.5,54,'El lago gamma. Ni se te ocurra tomar agua.'],['Badlands',67,62.5,'Las tierras yermas, sin un lugar donde esconderte.'],['Port Banner',57,73,'El puerto de la costa.'],['She-Hulk Shore',80,73,'La costa de She-Hulk.'],['Sea of Monsters',53,91,'El mar de los monstruos. Por acá tampoco hay salida.']]
const COMICS=[[puno,'Portada: Planet Hulk'],[num2,'Planet Hulk #2'],[pag1,'Página interior'],[pag2,'Página interior']]

function Escena({img,foco='50% 30%',paso,titulo,texto,temblor,pista}){
 return <motion.section className="g1-escena" initial="fuera" whileInView="dentro" viewport={{amount:.45}}>
  <img className="g1-bruma" src={img} alt=""/>
  <motion.img className="g1-vista" src={img} alt="" style={{objectPosition:foco}} variants={{fuera:{scale:1.25,opacity:.25},dentro:{scale:1.02,opacity:1,x:temblor?[0,-9,7,-4,0]:0}}} transition={{duration:1.6,ease:'easeOut',x:{duration:.5,delay:.2}}}/>
  <motion.div className="g1-relato" variants={{fuera:{opacity:0,y:60},dentro:{opacity:1,y:0}}} transition={{duration:.7,delay:.25}}><small>{paso}</small><h3>{titulo}</h3><p>{texto}</p>{pista&&<span className="g1-pista">Deslizá hacia abajo ↓</span>}</motion.div>
 </motion.section>
}

export default function Greenland({d,swipe,children}){
 const [entrando,setEntrando]=useState(true),[zona,setZona]=useState(null),[grande,setGrande]=useState(null)
 const pasar=s=>setGrande(g=>(g+s+COMICS.length)%COMICS.length)
 const caja=useRef()
 const {scrollYProgress}=useScroll({container:caja})
 const tinte=useTransform(scrollYProgress,[0,1],[0,.28])
 useEffect(()=>{const t=setTimeout(()=>setEntrando(false),2800);return()=>clearTimeout(t)},[])
 return <motion.div className="g1" onPanEnd={swipe}>
  <motion.article ref={caja} className="g1-viaje">
   <Escena pista img={hulk} paso="Llegada" titulo={d.name} texto={`Cruzaste la frontera. El aire es verde y el suelo tiembla. Acá manda el ${d.baron} y todos pueden volverse Hulks.`} temblor/>
   <Escena img={puno} foco="50% 100%" paso="La amenaza" titulo="Algo cae sobre vos" texto="Levantás lo que tengas para cubrirte. En Greenland el golpe llega antes que el aviso." temblor/>
   <Escena img={pag2} foco="50% 0%" paso="La compañía" titulo="No vas solo" texto="Steve Rogers cruza la selva junto a Devil Dinosaur. Es una misión casi suicida y vos vas detrás." temblor/>
   <Escena img={pag1} foco="30% 0%" paso="Las ruinas" titulo="Humo y escombros" texto="Caminás entre restos de batalla. A lo lejos se recorta una fortaleza."/>
   <section className="g1-pergamino">
    <h3>Orientate antes de seguir</h3>
    <p>Tocá un número o el nombre de una zona.</p>
    <div className="g1-mapa">
     <motion.div className="g1-plano" style={{transformOrigin:zona===null?'50% 50%':`${ZONAS[zona][1]}% ${ZONAS[zona][2]}%`}} animate={{scale:zona===null?1:1.7}} transition={{duration:.6,ease:'easeInOut'}}>
      <img src={mapa} alt="Mapa de Greenland"/>
      {ZONAS.map(([n,x,y],k)=><button key={n} className={zona===k?'on':''} style={{left:`${x}%`,top:`${y+4.5}%`}} onClick={()=>setZona(zona===k?null:k)} aria-label={n}>{k+1}</button>)}
     </motion.div>
    </div>
    <div className="g1-cartel" aria-live="polite">
     <AnimatePresence mode="wait"><motion.div key={zona??'x'} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.2}}>
      <b>{zona===null?'Ocho zonas, ninguna segura':ZONAS[zona][0]}</b>{zona===null?'Elegí una para acercarte.':ZONAS[zona][3]}
     </motion.div></AnimatePresence>
    </div>
    <div className="g1-zonas">{ZONAS.map(([n],k)=><button key={n} aria-pressed={zona===k} onClick={()=>setZona(zona===k?null:k)}><i>{k+1}</i>{n}</button>)}</div>
   </section>
   <section className="g1-final">
    <h3>Lo que queda escrito</h3>
    <div className="g1-estante">{COMICS.map(([src,t],k)=><motion.button key={k} initial={{opacity:0,y:40,rotate:0}} whileInView={{opacity:1,y:0,rotate:k%2?2:-2}} viewport={{once:true,amount:.3}} transition={{delay:(k%2)*.12}} whileHover={{y:-8,rotate:0}} whileTap={{scale:.96}} onClick={()=>setGrande(k)}><img src={src} alt={t}/><span>{t}</span></motion.button>)}</div>
    {children}
   </section>
  </motion.article>
  <motion.div className="g1-tinte" style={{opacity:tinte}}/>
  <div className="g1-brasas" aria-hidden="true">{Array.from({length:24},(_,n)=><i key={n} style={{left:`${(n*41)%100}%`,animationDelay:`${-n*.8}s`,animationDuration:`${7+n%6}s`,scale:String(.6+(n%3)*.4)}}/>)}</div>
  <AnimatePresence>{entrando&&<motion.button className="g1-portal" onClick={()=>setEntrando(false)} exit={{opacity:0,scale:1.6}} transition={{duration:.6}} aria-label="Entrar a Greenland">
   <motion.span className="g1-caida" initial={{y:'-100%'}} animate={{y:0,x:[0,0,-16,12,-7,3,0]}} transition={{y:{duration:.6,ease:'easeIn'},x:{duration:1.1,delay:.1}}}><img src={puno} alt=""/></motion.span>
   <span className="g1-sombra"/>
   <motion.span className="g1-onda" initial={{scale:0,opacity:0}} animate={{scale:[0,9],opacity:[1,0]}} transition={{delay:.6,duration:.9,ease:'easeOut'}}/>
   <motion.span className="g1-destello" initial={{opacity:0}} animate={{opacity:[0,.85,0]}} transition={{delay:.58,duration:.45}}/>
   <span className="g1-titular">
    <motion.small initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.7}}>Estás en</motion.small>
    <strong>{[...'Greenland'].map((c,k)=><motion.i key={k} initial={{opacity:0,y:-60,scale:2}} animate={{opacity:1,y:0,scale:1}} transition={{delay:.75+k*.06,type:'spring',stiffness:420,damping:18}}>{c}</motion.i>)}</strong>
    <motion.em initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.5}}>Tocá para entrar</motion.em>
   </span>
  </motion.button>}</AnimatePresence>
  <AnimatePresence>{grande!==null&&<motion.div className="g1-visor" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onPointerDownCapture={e=>e.stopPropagation()}>
   <button className="cerrar" onClick={()=>setGrande(null)}>Cerrar ×</button>
   <div><motion.img key={grande} src={COMICS[grande][0]} alt={COMICS[grande][1]} initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}}/></div>
   <footer><button onClick={()=>pasar(-1)} aria-label="Imagen anterior">←</button><span>{COMICS[grande][1]} · {grande+1} de {COMICS.length}</span><button onClick={()=>pasar(1)} aria-label="Imagen siguiente">→</button></footer>
  </motion.div>}</AnimatePresence>
 </motion.div>
}
