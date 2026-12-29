import {useState,useEffect,useRef} from 'react'
import {AnimatePresence,motion,useScroll,useTransform} from 'motion/react'
import mapa from './g1/mapa.webp'
import c5 from './g1/c5.webp'
import steve from './g1/steve.webp'
import singh from './g1/singh.webp'
import dino from './g1/dino.webp'
import ancho from './g1/ancho.webp'
import p1 from './g1/p1.webp'
import p2 from './g1/p2.webp'
import p3 from './g1/p3.webp'
import p4 from './g1/p4.webp'
import p5 from './g1/p5.webp'
import './greenland.css'

// imágenes de marvel.fandom.com (arte © Marvel, uso privado)
export const PORTADA=c5
// posiciones medidas sobre el mapa (en % de ancho y alto)
const ZONAS=[['Barrens of the Tribal Hulks',23,38,'El territorio de las tribus de Hulks. Los estandartes y las calaveras avisan: no sigas.'],['Fang Mountain',55,35.5,'La cordillera del colmillo cierra el paso al norte.'],['Mud Kingdom',27,58,'El reino del barro y su fortaleza sobre la roca.'],['Gamma Lake',85.5,54,'El lago gamma. Ni se te ocurra tomar agua.'],['Badlands',67,62.5,'Las tierras yermas, sin un lugar donde esconderte.'],['Port Banner',57,73,'El puerto de la costa.'],['She-Hulk Shore',80,73,'La costa de She-Hulk.'],['Sea of Monsters',53,91,'El mar de los monstruos. Por acá tampoco hay salida.']]
const COMICS=[
 [p1,'#1 · El juramento','Steve Rogers, gladiador, acepta entrar a Greenland.'],
 [p2,'#2 · El camino','Junto a Devil Dinosaur y Doc Green se mete en la selva.'],
 [p3,'#3 · La tormenta','Toman un atajo peligroso hacia Mud Kingdom.'],
 [p4,'#4 · El reino','Llegan a la tierra del Red King.'],
 [p5,'#5 · La crónica','El cierre de la misión.']]

function Escena({img,foco='50% 30%',paso,titulo,children,temblor}){
 return <motion.section className="g1-escena" initial="fuera" whileInView="dentro" viewport={{amount:.45}}>
  <img className="g1-bruma" src={img} alt=""/>
  <motion.img className="g1-vista" src={img} alt="" style={{objectPosition:foco}} variants={{fuera:{scale:1.25,opacity:.25},dentro:{scale:1.02,opacity:1,x:temblor?[0,-9,7,-4,0]:0}}} transition={{duration:1.6,ease:'easeOut',x:{duration:.5,delay:.2}}}/>
  <motion.div className="g1-relato" variants={{fuera:{opacity:0,y:60},dentro:{opacity:1,y:0}}} transition={{duration:.7,delay:.25}}><small>{paso}</small><h3>{titulo}</h3>{children}</motion.div>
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
   <Escena img={steve} foco="0% 0%" paso="En resumen" titulo={d.name} temblor>
    <p>Una tierra salvaje, arrasada por la radiación gamma y llena de Hulks.</p>
    <dl className="g1-baron"><dt>Barón</dt><dd><b>{d.baron}</b>Manda desde su castillo en Mud Kingdom.</dd></dl>
    <span className="g1-pista">Deslizá para conocer su historia ↓</span>
   </Escena>
   <section className="g1-relatolargo">
    <h3>La historia</h3>
    <p className="g1-capitular">Greenland no siempre fue así. Alguna vez fue un mundo en paz, hasta que A.I.M., una organización de científicos criminales, lo bombardeó entero con bombas gamma. Buena parte quedó convertida en un páramo, poblado por monstruos y por Hulks de todo tipo. Hoy es el dominio más grande de Battleworld, y el Red King es su barón: gobierna desde el Mud Kingdom, en guerra con las tribus Hulk.</p>
    <p>Lejos de ahí, en la arena de gladiadores de Doom, pelea Steve Rogers junto a Devil, su dinosaurio rojo. Steve busca a Bucky, su mejor amigo. Después de cometer crímenes en la arena, el propio dios emperador le encarga un trabajo: entrar a Greenland y matar al Red King, que según le dicen tiene prisionero a Bucky.</p>
    <img src={dino} alt="Devil Dinosaur en el Mud Kingdom"/>
    <p>Apenas cruzan la frontera los atacan insectos Hulk. Los salva Doc Green, un Hulk que, a diferencia del resto, puede pensar y hablar. Se ofrece a guiarlos, y Steve acepta.</p>
    <p>El camino casi los mata varias veces. Primero es una planta que se come Hulks. Después, una estampida de Hulks toro que los separa de Devil. Steve y Doc Green escapan por un río, terminan en el lago gamma y una criatura con tentáculos arrastra a Steve al fondo, hasta que Devil aparece y la mata de un mordisco.</p>
    <img src={singh} alt="Los Hulks de Greenland"/>
    <p>Perdieron el rumbo. Rodear Fang Mountain lleva tres días; cruzar las tierras de las tribus es más rápido y mucho peor. Steve elige el atajo. Allí encuentran un muro hecho con las calaveras de la guerra entre las tribus y el Mud Kingdom. Doc Green le dice que la radiación no inventa nada: solo saca lo que cada uno ya lleva adentro, y que a Steve le pasaría lo mismo, porque ya está haciendo el trabajo sucio de Doom. Steve le contesta que no: va a liberar a Bucky sin matar a nadie.</p>
    <p>Una tormenta los obliga a meterse en una cueva y las tribus los capturan. A Steve se lo llevan para venderlo como esclavo. Doc Green lo rescata y, ya frente al castillo del Red King, se le escapa un recuerdo de la infancia de Steve que un desconocido no podría saber.</p>
    <img src={ancho} alt="Devil Dinosaur bajo el cielo amarillo"/>
    <p className="g1-aviso">De acá en adelante se cuenta el final.</p>
    <p>Con Devil a su lado, Steve asalta el castillo. Le ofrece al Red King perdonarle la vida si suelta a Bucky. El rey se ríe: Doom le mintió. Bucky murió, y su cabeza fue enviada a Doomgard hace un mes. Lo único que queda es su brazo de metal, que el Red King guarda como trofeo. Después le propone unirse para derrocar a Doom. Steve lo mata.</p>
    <p>Entonces llega Doc Green a felicitarlo. Todo era su plan: con el rey muerto, él ocupa el trono. Para demostrar que no es tan distinto de Steve, vuelve a su forma humana, y es otro Steve Rogers, uno que también perdió a Bucky y eligió la radiación gamma. Le dice que Bucky lo hacía débil. Steve responde que Bucky le daba el valor para hacer lo necesario, y lo mata.</p>
    <p>Steve arroja la cabeza del Red King frente a las tribus y la batalla termina. Después, él y Devil dejan atrás el Mud Kingdom.</p>
   </section>
   <section className="g1-pergamino">
    <h3>El mapa</h3>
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
    <h3>Cómics relacionados</h3>
    <p>Serie <b>Planet Hulk</b> (2015). Tocá una portada para verla grande.</p>
    <div className="g1-estante">{COMICS.map(([src,t,r],k)=><motion.button key={k} initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.3}} whileTap={{scale:.98}} onClick={()=>setGrande(k)}><img src={src} alt={`Portada de Planet Hulk ${t}`}/><span><b>{t}</b>{r}</span></motion.button>)}</div>
    {children}
   </section>
  </motion.article>
  <motion.div className="g1-tinte" style={{opacity:tinte}}/>
  <div className="g1-brasas" aria-hidden="true">{Array.from({length:24},(_,n)=><i key={n} style={{left:`${(n*41)%100}%`,animationDelay:`${-n*.8}s`,animationDuration:`${7+n%6}s`,scale:String(.6+(n%3)*.4)}}/>)}</div>
  <AnimatePresence>{entrando&&<motion.button className="g1-portal" onClick={()=>setEntrando(false)} exit={{opacity:0,scale:1.6}} transition={{duration:.6}} aria-label="Entrar a Greenland">
<motion.span className="g1-caida" initial={{scale:2.6,opacity:0}} animate={{scale:1,opacity:1,x:[0,0,-16,12,-7,3,0]}} transition={{scale:{duration:.6,ease:'easeIn'},opacity:{duration:.3},x:{duration:1.1,delay:.1}}}><img src={c5} alt=""/></motion.span>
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
