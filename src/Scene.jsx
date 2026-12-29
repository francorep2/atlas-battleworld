import {useEffect,useRef} from 'react'
import {paint} from './scenes.js'
import {THEMES} from './themes.js'
export default function Scene({num,live=true}){
 const ref=useRef()
 useEffect(()=>{
  const c=ref.current,x=c.getContext('2d'),th=THEMES[num]
  const still=!live||matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf,seen=true
  const draw=ms=>{const W=c.clientWidth,H=c.clientHeight,k=Math.min(devicePixelRatio||1,live?2:1.5)
   if(W&&H){if(c.width!==Math.round(W*k)||c.height!==Math.round(H*k)){c.width=Math.round(W*k);c.height=Math.round(H*k)}
    x.setTransform(k,0,0,k,0,0)
    // las tarjetas dibujan un lienzo grande reducido, para mostrar la escena completa
    if(live)paint(x,W,H,ms/1000,num,th);else{x.scale(W/360,W/360);paint(x,360,360*H/W,2.2,num,th)}}
   if(!still&&seen)raf=requestAnimationFrame(draw)}
  const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);draw(performance.now())});ro.observe(c)
  document.fonts.ready.then(()=>{if(c.isConnected){cancelAnimationFrame(raf);draw(performance.now())}})
  return()=>{seen=false;ro.disconnect();cancelAnimationFrame(raf)}
 },[num,live])
 return <canvas ref={ref} aria-hidden="true"/>
}
