import {harbor,harborMotion} from './waterfront.js'
import {Press} from './marks.js'
import {paused} from './motion.js'

export function crop(width,height,narrow){
  const split=narrow?0:Math.max(48,(width-1088)/2+48)+Math.min(518,width*.52)
  const open=width-split
  const s=narrow?Math.min(width/975,height/545):Math.min(open/790,height/635)
  const x=split+open*(narrow?.5:.439)-500*s, y=(height-600*s)*(narrow?.5:.53)
  return {x,y,s,format:narrow?'narrow':'wide',left:-x/s-2,right:(width-x)/s+2,top:-y/s-2,bottom:(height-y)/s+2}
}
function panorama(width,height){
  const s=Math.min(width/725,height/548)
  const x=width*.48-462*s, y=height*.52-320*s
  return {x,y,s,format:'narrow',left:-x/s-2,right:(width-x)/s+2,top:-y/s-2,bottom:(height-y)/s+2}
}
function size(host){
  const width=host.clientWidth, height=host.clientHeight
  const narrow=matchMedia('(max-width:58rem)').matches
  const dpr=Math.min(1.6,devicePixelRatio||1)
  const trim=host.id==='panorama'?panorama(width,height):crop(width,height,narrow)
  const w=Math.round(width*dpr),h=Math.round(height*dpr)
  return {width,height,w,h,trim,dpr,token:[w,h,dpr,narrow].join('/')}
}

function surface(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(w)); canvas.height=Math.max(1,Math.round(h))
  canvas.setAttribute('aria-hidden','true')
  return canvas
}
function foreground(layer,trim,dpr,left,top){
  const c=layer.getContext('2d')
  const {s,x,y}=trim
  c.setTransform(s*dpr,0,0,s*dpr,(x-left)*dpr,(y-top)*dpr)
  const d=new Press(c,trim)
  d.sprite=(w,h,left,top,draw)=>{
    const density=Math.max(.7,s*dpr)
    const sprite=surface(w*density,h*density), ctx=sprite.getContext('2d')
    ctx.setTransform(density,0,0,density,-left*density,-top*density)
    draw(new Press(ctx,{left,top,right:left+w,bottom:top+h,format:trim.format}))
    return (target,u,v,scale=1,angle=0)=>target.place(u,v,scale,()=>{
      target.c.drawImage(sprite,left,top,w,h)
    },angle)
  }
  return d
}

export function mountHarbor(host){
  let t=0, last, frame, plate, token, draw, dead=false
  function paint(){
    if(!plate)return
    const c=plate.c
    c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore()
    const still=paused()
    draw(plate,still?6.05:t)
  }
  function resize(){
    if(dead)return
    const next=size(host)
    if(next.token===token||!next.w||!next.h)return
    token=next.token
    const {dpr,trim,w,h,width,height}=next
    const sheet=surface(w,h)
    const film=surface(w,h)
    const ctx=sheet.getContext('2d')
    ctx.setTransform(trim.s*dpr,0,0,trim.s*dpr,trim.x*dpr,trim.y*dpr)
    const pen=new Press(ctx,trim)
    harbor(pen)
    pen.fibers(122)
    plate=foreground(film,trim,dpr,0,0)
    draw=harborMotion(plate)
    paint()
    host.replaceChildren(sheet,film)
  }
  function advance(now){
    if(dead||document.hidden||paused())return
    const dt=last===undefined?0:Math.min(.062,(now-last)/1000)
    last=now
    t+=dt
    paint()
    frame=requestAnimationFrame(advance)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=undefined
    if(dead||document.hidden||suspended)return
    if(paused()){
      paint()
    }else frame=requestAnimationFrame(advance)
  }
  let suspended=false
  function toggle(event){suspended=event.type==='menu-hidden';sync()}
  document.addEventListener('menu-hidden',toggle)
  document.addEventListener('menu-visible',toggle)
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  // Sprites and the stationary layer can outlive the first frame.
  if(!document.fonts.check('600 16px "Source Sans 3"')){
    document.fonts.load('600 16px "Source Sans 3"').then(()=>{
      if(!dead){token=null;resize()}
    },()=>{})
  }
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('motionchange',sync)
  resize()
  if(!paused())sync()
  return {
    host,
    resize,
    dispose(){
      dead=true; cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',sync)
      document.removeEventListener('motionchange',sync)
      document.removeEventListener('menu-hidden',toggle)
      document.removeEventListener('menu-visible',toggle)
      observer.disconnect()
      plate=draw=null
    }
  }
}
