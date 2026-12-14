const system=matchMedia('(prefers-reduced-motion: reduce)')
const motion=new URLSearchParams(location.search).get('motion')
const forceStill=motion==='reduce'
let requested, stopped=forceStill||(motion!=='full'&&system.matches)
export const paused=()=>stopped

function setMotion(){
  stopped=requested??(forceStill||(motion!=='full'&&system.matches))
  document.documentElement.dataset.motion=stopped?'reduce':'full'
  for(const button of document.querySelectorAll('.motion-control')){
    button.hidden=false
    button.setAttribute('aria-pressed',String(stopped))
    button.querySelector('.motion-label').textContent=stopped?'Play motion':'Pause motion'
  }
  document.dispatchEvent(new Event('motionchange'))
}
system.addEventListener('change',()=>{requested=undefined;setMotion()})
for(const b of document.querySelectorAll('.motion-control')){
  b.addEventListener('click',()=>{requested=!stopped;setMotion()})
}
setMotion()
