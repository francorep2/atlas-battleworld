import {useEffect} from 'react'
import {motion} from 'motion/react'
import './historia.css'

const PASOS=[
 ['¿Qué es Battleworld?','Un planeta hecho con pedazos de universos que dejaron de existir. Cada pedazo es un dominio, con su propio barón, sus leyes y su historia. Sobre todos ellos manda el God Emperor Doom.'],
 ['Las incursiones','El multiverso empezó a morir. Dos universos chocaban en el punto de sus Tierras y, si ninguna de las dos era destruida, desaparecían ambos. Uno tras otro, fueron cayendo.'],
 ['Los Beyonders','Detrás de la muerte del multiverso estaban los Beyonders, seres de poder casi infinito. Doctor Doom, con Doctor Strange y el Molecule Man, fue a enfrentarlos, y Doom les arrebató su poder.'],
 ['La última incursión','Solo quedaban dos mundos: la Tierra 616 y la Tierra Ultimate. Chocaron en una guerra final. Reed Richards y otro grupo, la Cábala, intentaron escapar en balsas salvavidas antes del fin.','c1','Portada de Secret Wars #1'],
 ['Nace Battleworld','Con el poder que había tomado, Doom salvó restos de realidades muertas y los unió en un solo mundo. Lo que no pudo conservar, se olvidó: casi nadie recuerda que antes hubo otra cosa.','c2','Portada de Secret Wars #2'],
 ['Ocho años después','Doom es dios y emperador. Los barones gobiernan en su nombre, los Thors hacen cumplir su ley y The Shield, un muro gigante, deja afuera los horrores. Hasta que las balsas se abren.']
]

export default function Historia({cerrar}){
 useEffect(()=>{const antes=document.body.style.overflow;document.body.style.overflow='hidden'
  const k=e=>e.key==='Escape'&&cerrar();addEventListener('keydown',k)
  return()=>{document.body.style.overflow=antes;removeEventListener('keydown',k)}},[])
 return <motion.div className="historia" role="dialog" aria-modal="true" aria-label="Qué es Battleworld" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
  <div className="historia-hoja">
   {PASOS.map(([titulo,texto,img,alt],k)=><motion.section key={titulo} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}}>
    {k?<h3><i>{k}</i>{titulo}</h3>:<h2>{titulo}</h2>}
    <p>{texto}</p>
    {img&&<img src={`img/19/${img}.webp`} alt={alt} loading="lazy"/>}
   </motion.section>)}
  </div>
  <button className="historia-cerrar" onClick={cerrar}>Cerrar ×</button>
 </motion.div>
}
