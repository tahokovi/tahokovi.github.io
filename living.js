import {paused} from './harbor/motion.js'
import {mountHarbor} from './harbor/drawing.js'

// The harbor preview belongs to the Menu. Portfolio has its own document.
export function entrance(){
  const root=document.documentElement, scene=document.querySelector('#panorama')
  let press,disposeTimer
  function load(){
    clearTimeout(disposeTimer)
    if(!press)press=mountHarbor(scene)
  }
  function release(afterEntry){
    clearTimeout(disposeTimer)
    disposeTimer=setTimeout(()=>{
      if(root.classList.contains('harbor-peek'))return
      press?.dispose()
      press=null
      scene.replaceChildren()
    },afterEntry?1400:550)
  }
  function peek(show,afterEntry=false){
    root.classList.toggle('harbor-peek',show)
    if(show&&!paused())load()
    if(!show)release(afterEntry)
  }
  document.addEventListener('motionchange',()=>{if(paused())peek(false)})
  return {peek}
}
