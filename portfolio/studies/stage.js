import {studies,print} from './collection.js'
import {Press,clamp} from './marks.js'
import {paused} from './motion.js'

export function crop(width,height,key,narrow){
  // The harbor fills more of the open area beside the titles.
  if(key==='honolulu'){
    const split=narrow?0:Math.max(48,(width-1088)/2+48)+Math.min(518,width*.52)
    const open=width-split
    const s=narrow?Math.min(width/975,height/545):Math.min(open/790,height/635)
    const x=split+open*(narrow?.5:.439)-500*s, y=(height-600*s)*(narrow?.5:.53)
    return {x,y,s,format:narrow?'narrow':'wide',left:-x/s-2,right:(width-x)/s+2,top:-y/s-2,bottom:(height-y)/s+2}
  }
  const split=narrow?0:Math.max(48,(width-1088)/2+48)+Math.min(518,width*.51)
  const space=width-split
  const highRoof=narrow&&(key==='vacancy'||key==='aidcosts')
  const depth=highRoof?597:key==='networks'?582:552
  const s=Math.min(space/(narrow?970:907),height/(narrow?depth:670))
  const x=split+space*(narrow?.5:.51)-(key==='aidcosts'&&!narrow?537:500)*s
  const y=height*(narrow?.503:.529)-(highRoof?278:300)*s
  return {x,y,s,format:narrow?'narrow':'wide',left:-x/s-2,right:(width-x)/s+2,top:-y/s-2,bottom:(height-y)/s+2}
}
function size(host,key){
  const width=host.clientWidth, height=host.clientHeight
  const narrow=matchMedia('(max-width:58rem)').matches
  const dpr=Math.min(3,devicePixelRatio||1)
  const trim=crop(width,height,key,narrow)
  const w=Math.round(width*dpr),h=Math.round(height*dpr)
  return {width,height,w,h,key,trim,dpr,token:[key,w,h,dpr,narrow].join('/')}
}

// Keep the latest choice and one in-flight print. A sweep cannot leave a
// trail of queued background drawings, and an obsolete bitmap is released.
export function printingPress(sky){
  let worker, active, latest
  function drain(){
    if(!worker||active||!latest)return
    active=latest.spec
    worker.postMessage(active)
  }
  function disable(){
    worker?.terminate()
    worker=active=null
    const pending=latest
    latest=null
    pending?.done(null)
  }
  if(typeof OffscreenCanvas==='function'&&typeof Worker==='function'){
    try {
      worker=new Worker(new URL('etch.js',import.meta.url),{type:'module'})
      worker.onerror=disable
      worker.onmessage=({data})=>{
        const finished=active
        active=null
        if(finished?.token===latest?.spec.token){
          const {done}=latest
          latest=null
          done(data)
        }else data.close()
        drain()
      }
    }catch{ disable() }
  }
  return {
    cancel(){latest=null},
    request(key,done) {
      if(!worker)return done(null)
      latest={spec:size(sky,key),done}
      drain()
    }
  }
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

export function mountStudy(host,active,prepared){
  const key=host.dataset.art, scene=studies[key]
  let t=scene.start, selected=0, sign=+active, strength=sign
  let last, frame, plate, token, draw, dead=false
  function paint(){
    if(!plate)return
    const c=plate.c
    c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore()
    const still=paused()
    draw(plate,still?scene.still:t,{selected:still?scene.still:selected,strength:still?sign:strength,still})
  }
  function resize(){
    if(dead)return
    const next=size(host,key)
    if(next.token===token||!next.w||!next.h)return
    token=next.token
    const {dpr,trim,w,h,width,height}=next
    const sheet=surface(w,h)
    // The paper reaches the edges. Most motion stays inside the drawing.
    // Limit the area uploaded per frame without lowering pixel density.
    const harbor=key==='honolulu'
    const left=harbor?0:Math.max(0,Math.floor(trim.x-trim.s*(key==='aidcosts'?375:20)))
    const top=harbor?0:Math.max(0,Math.floor(trim.y-trim.s*54))
    const bottom=harbor?height:Math.min(height,Math.ceil(trim.y+trim.s*654))
    const film=surface((width-left)*dpr,(bottom-top)*dpr)
    film.style.cssText='inset:'+top+'px 0 auto '+left+'px;width:'+(width-left)+'px;height:'+(bottom-top)+'px'
    if(prepared&&prepared.width===w&&prepared.height===h){
      const sink=sheet.getContext('bitmaprenderer')
      if(sink)sink.transferFromImageBitmap(prepared)
      else sheet.getContext('2d').drawImage(prepared,0,0)
    }else print(sheet,key,trim,dpr)
    prepared?.close()
    prepared=null
    plate=foreground(film,trim,dpr,left,top)
    draw=scene.film(plate)
    paint()
    host.replaceChildren(sheet,film)
  }
  function advance(now){
    if(dead||document.hidden||paused())return
    const dt=last===undefined?0:Math.min(.062,(now-last)/1000)
    last=now
    t+=dt
    if(sign||strength)selected+=dt
    strength+=clamp(dt*4.5)*(sign-strength)
    if(Math.abs(sign-strength)<.001)strength=sign
    paint()
    frame=requestAnimationFrame(advance)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=undefined
    if(dead||document.hidden||suspended)return
    if(paused()){
      strength=sign
      paint()
    }else frame=requestAnimationFrame(advance)
  }
  let suspended=false
  function toggle(event){suspended=event.type==='menu-hidden';sync()}
  document.addEventListener('menu-hidden',toggle)
  document.addEventListener('menu-visible',toggle)
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('motionchange',sync)
  resize()
  if(!paused())sync()
  return {
    host,
    highlight(on){
      if(+on===sign)return
      sign=+on
      if(on&&strength<.02)selected=0
      if(paused())paint()
    },
    resize,
    dispose(){
      dead=true; cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',sync)
      document.removeEventListener('motionchange',sync)
      document.removeEventListener('menu-hidden',toggle)
      document.removeEventListener('menu-visible',toggle)
      observer.disconnect();prepared?.close()
      plate=draw=null
    }
  }
}
