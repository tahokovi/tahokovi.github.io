import {paused} from './harbor/motion.js'
import {crop,mountHarbor} from './harbor/drawing.js'

export function entrance(menu,sheet,links){
  const root=document.documentElement
  const one=(q,parent=document)=>parent.querySelector(q)
  const tide=one('#tide'), scene=one('#panorama')
  const photo=one('.photo',menu), name=one('.intro-name',menu), role=one('.intro-role',menu)
  const header=one('.site-header',sheet), bar=one('.site-header-inner',sheet)
  const heading=one('.page-head h1',sheet), portfolio=links.get('portfolio')
  mountHarbor(one('#landscape .impression',sheet))
  const entries=[...sheet.querySelectorAll('.worksite > *')]
  const otherLinks=[...links.values()].filter(a=>a!==portfolio)
  const duration=1030
  let press,disposeTimer,active=[],done=Promise.resolve(),serial=0
  const ease='cubic-bezier(.2,.72,.22,1)', glide='cubic-bezier(.48,0,.19,1)'
  function load(){
    clearTimeout(disposeTimer)
    if(!press)press=mountHarbor(scene)
  }
  function release(){
    clearTimeout(disposeTimer)
    disposeTimer=setTimeout(()=>{
      if(root.classList.contains('harbor-peek')||active.length)return
      press?.dispose()
      press=null
      scene.replaceChildren()
    },550)
  }
  function peek(show){
    if(active.length)return
    root.classList.toggle('harbor-peek',show)
    if(show&&!paused())load()
    if(!show)release()
  }
  function clear(){
    ++serial
    // Hide the outgoing layer before removing the keyframes that hold it transparent.
    root.classList.remove('crossing','harbor-peek')
    for(const a of active)a.cancel()
    active=[]
    release()
  }
  document.addEventListener('motionchange',()=>{if(paused())clear()})
  window.addEventListener('resize',()=>{if(active.length)clear()})
  function before(previous,key,focus){
    const opening=key==='portfolio'
    const relevant=focus&&((opening&&!previous)||(!key&&previous==='portfolio'))
    const opacity=parseFloat(getComputedStyle(tide).opacity)
    clear()
    if(!relevant||paused())return
    load()
    const scroll=scrollY
    return ()=>play(opening,opacity,scroll)
  }

  function play(opening,opacity,scroll){
    const token=++serial
    root.classList.add('crossing')
    const w=innerWidth,h=innerHeight
    function sequence(el,frames){
      const a=el.animate(frames,{duration,fill:'both',direction:opening?'normal':'reverse',easing:'linear'})
      active.push(a)
    }
    function pair(el,from,to,start,end,curve=ease){
      sequence(el,[{...from,offset:0},{...from,offset:start,easing:curve},{...to,offset:end},{...to,offset:1}])
    }
    const fade=(el,start,end,arrive=true,y=0)=>{
      const off={opacity:0},on={opacity:1}
      if(y){off.transform='translateY('+y+'px)';on.transform='none'}
      pair(el,arrive?off:on,arrive?on:off,start,end)
    }
    const box=el=>el.getBoundingClientRect()
    // Return from a scrolled project without moving the titles back to the top mid-fade.
    if(!opening&&scroll>0){
      for(const part of [one('.worksite',sheet)].filter(Boolean)){
        sequence(part,[{transform:'translateY(-'+scroll+'px)'},{transform:'translateY(-'+scroll+'px)'}])
      }
    }
    const homeText=[name,role,one('.intro-lead',menu),one('.reach',menu),...otherLinks]
    const controls=[one('.motion-control',sheet)].filter(Boolean)
    fade(one('.motion-control',menu),.001,.18,false)
    // Match the two drawings by their shared world coordinates during the dissolve.
    const art=one('#landscape .impression',sheet)
    if(art){
      const b=box(art)
      const narrow=w<=928
      const end=crop(b.width,b.height,narrow)
      const start=Math.min(w/725,h/548)
      const ratio=start/end.s
      const dx=w*.48-462*start-b.x-end.x*ratio
      const shift=narrow?b.y+b.height/2-h*.52:0
      if(narrow){
        pair(tide,{translate:'0 0'},{translate:'0 '+shift+'px'},.002,.316,glide)
      }
      const dy=h*.52+shift-320*start-b.y-end.y*ratio
      const transform='translate3d('+dx+'px,'+dy+'px,0) scale('+ratio+')'
      pair(art,{transform,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'},.44,.865,glide)
    }
    const level=opening?opacity:.22
    sequence(tide,[{opacity:level,offset:0,easing:'ease-out'},{opacity:.96,offset:.46},{opacity:1,offset:1}])
    pair(scene,{transform:'translate3d(-1%,-1%,0) scale(1.024)'},{transform:'none'},.001,.415)
    ;[photo,...homeText].forEach((el,i)=>pair(el,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-9px) scale(.94)'},.001+i*.007,.315+i*.007))
    // Keep a single moving word above the waterfront until the page heading takes over.
    const a=box(portfolio),b=box(heading)
    const scale=parseFloat(getComputedStyle(heading).fontSize)/parseFloat(getComputedStyle(portfolio).fontSize)
    const move='translate3d('+(b.x-a.x)+'px,'+(b.y-a.y+(b.height-a.height*scale)/2)+'px,0) scale('+scale+')'
    pair(portfolio,{transform:'none',color:'#8c1515'},{transform:move,color:'#1b1a17'},.05,.68,glide)
    sequence(portfolio,[{opacity:1,offset:0},{opacity:1,offset:.675},{opacity:0,offset:.73},{opacity:0,offset:1}])
    fade(heading,.675,.73)
    fade(sheet,.31,.552)
    fade(header,.58,.91)
    controls.forEach(el=>fade(el,.64,.93))
    entries.forEach((el,i)=>fade(el,.458+i*.037,.695+i*.037,true,22))
    done=Promise.allSettled(active.map(a=>a.finished)).then(()=>{if(token===serial)clear()})
  }
  return {peek,before,ready:()=>done}
}
