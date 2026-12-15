import {paused} from './motion.js'

const register=document.querySelector('.register')
const heading=document.querySelector('.page-head h1')
const masthead=document.querySelector('.site-header')
const sky=document.querySelector('#landscape')
const footer=document.querySelector('.colophon')
const narrow=()=>getComputedStyle(sky).position==='sticky'
const height=el=>el.getBoundingClientRect().height
const padding=el=>parseFloat(getComputedStyle(el).paddingBottom)

// Use actual headings and the natural height of the new abstract. The
// previous abstract may still be folding, so its current height is ignored.
function page(active,open){
  const lines=[]
  const edge=narrow()?sky.getBoundingClientRect().bottom:masthead.offsetHeight
  if(!narrow()){
    const glyphs=new Range()
    glyphs.selectNodeContents(heading)
    const rect=glyphs.getBoundingClientRect()
    lines.push([rect.top+scrollY,rect.bottom+scrollY,false])
  }
  // A project can open while the Portfolio note is still folding away.
  const intro=document.getElementById('portfolio-note')
  let y=register.getBoundingClientRect().top+scrollY
  if(intro.inert)y-=height(intro)
  let start,end,later=false
  for(const el of register.children){
    const bar=el.querySelector('.entry-top').getBoundingClientRect()
    const title=el.querySelector('.project-title').getBoundingClientRect()
    lines.push([y+title.top-bar.top,y+title.bottom-bar.top,later])
    if(el===active)start=y
    y+=bar.height
    if(active===el&&open){
      y+=height(el.querySelector('.fold-content'))
      later=true
    }
    if(active===el)end=y
    y+=padding(el)
  }
  y+=padding(register.parentElement)
  const note=y+parseFloat(getComputedStyle(footer).paddingTop)
  lines.push([note,note+height(footer.querySelector('p')),later])
  return {start,end,edge,lines,last:y+height(footer)}
}

// A stop is safe when both viewport edges are in whitespace. Prefer the
// current scroll position. In a tight fit allow a little more space below
// the abstract, keeping all letters and the selected title at their own size.
function landing(el,open,initial){
  const {start,end,edge,lines,last}=page(el,open)
  const limit=Math.max(0,Math.min(Math.floor(start-edge-2),Math.round(last-innerHeight)))
  const minimum=Math.min(limit,Math.max(0,Math.ceil(end-innerHeight+6)))
  const wanted=Math.min(limit,Math.max(minimum,Math.round(start-initial)))
  // Keep the heading and motion control on their original baseline when
  // the menu fits and the first pixel of the footer is still off screen.
  if(!open&&!wanted&&lines.every(([a,b])=>a>=innerHeight+1||b<=innerHeight-1)){
    return {target:start,space:0}
  }
  let best=wanted,space=0,price=Infinity
  function crosses(a,b,v){return a-4<v&&b+4>v}
  for(let y=minimum;y<=limit;y++){
    const move=Math.abs(wanted-y)
    if(move>=price||lines.some(([a,b])=>crosses(a,b,y+edge)))continue
    const floor=y+innerHeight
    let gap=0
    for(const [a,b,below] of lines){
      if(!crosses(a,b,floor))continue
      if(!below){gap=Infinity;break}
      gap=Math.max(gap,Math.ceil(floor-a+5))
    }
    if(gap>42||move+gap>=price)continue
    price=move+gap
    best=y;space=gap
  }
  return {target:start-best,space}
}

let frame=0
function stop(){
  cancelAnimationFrame(frame)
  frame=0
}
for(const type of ['wheel','touchmove','pointerdown','keydown','motionchange']){
  document.addEventListener(type,stop,{capture:true,passive:true})
}
export function position(el,open=false,initial=Infinity,animate=false){
  stop()
  if(!el){window.scrollTo({top:0,behavior:'instant'});return}
  const from=Number.isFinite(initial)?initial:el.getBoundingClientRect().top
  const {target,space}=landing(el,open,initial)
  if(open)el.style.setProperty('--following-space',space+'px')
  const start=performance.now()
  // Follow the heading as the old text withdraws. Fresh input cancels
  // the adjustment, including a wheel gesture in mid-transition.
  function adjust(now){
    const progress=!animate||paused()?1:Math.min(1,Math.max(0,(now-start)/448))
    const y=progress===1?target:target+(from-target)*(1-progress)**4
    const delta=el.getBoundingClientRect().top-y
    if(Math.abs(delta)>.51)window.scrollBy({top:delta,behavior:'instant'})
    frame=progress<1?requestAnimationFrame(adjust):0
  }
  adjust(start)
}
