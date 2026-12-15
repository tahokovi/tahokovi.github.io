import {paused} from './studies/motion.js'
import {studies,print} from './studies/collection.js'
import {Press} from './studies/marks.js'
import {crop} from './studies/stage.js'

function surface(w,h){
  const c=document.createElement('canvas')
  c.width=Math.round(w)
  c.height=Math.round(h)
  return c
}

// Keep the same registration for every layout, including during strip expansion.
function mount(host,width,height,diagramBox){
  const key=host.dataset.art, scene=studies[key]

  const trim=crop(width,height,key,true)
  const base=surface(width,height), film=surface(width,height)
  if(diagramBox)base.diagramBox=film.diagramBox=diagramBox
  print(base,key,trim,1)
  // Extend the plate's pigment through the paper areas of each engraving.
  const c=base.getContext('2d')
  c.resetTransform()
  const wash=c.createLinearGradient(0,0,width,height)
  wash.addColorStop(0,'#efe2c8')
  wash.addColorStop(.52,'#fcf4df')
  wash.addColorStop(1,'#bfdadd')
  c.globalCompositeOperation='destination-over'
  c.fillStyle=wash
  c.fillRect(0,0,width,height)
  c.globalCompositeOperation='multiply'
  c.globalAlpha=.58
  c.fillRect(0,0,width,height)
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
  const ctx=film.getContext('2d')
  ctx.setTransform(trim.s,0,0,trim.s,trim.x,trim.y)
  const plate=new Press(ctx,trim)
  plate.sprite=(w,h,left,top,draw)=>{
    const sprite=surface(w*trim.s,h*trim.s), c=sprite.getContext('2d')
    c.setTransform(trim.s,0,0,trim.s,-left*trim.s,-top*trim.s)
    draw(new Press(c,{left,top,right:left+w,bottom:top+h,format:trim.format}))
    return (target,u,v,scale=1,angle=0)=>target.place(u,v,scale,()=>{
      target.c.drawImage(sprite,left,top,w,h)
    },angle)
  }
  const draw=scene.film(plate)
  host.replaceChildren(base,film)
  let t=scene.start, selected=0, strength=0, last=0
  return (now,on,still)=>{
    const dt=last && !still?Math.min(.14,(now-last)/1000):0
    last=now
    t+=dt
    if(on||strength)selected+=dt
    strength+=Math.min(1,dt*5)*(Number(on)-strength)
    ctx.save()
    ctx.resetTransform()
    ctx.clearRect(0,0,width,height)
    ctx.restore()
    draw(plate,still?scene.still:t,{selected:still?scene.still:selected,strength:still?0:strength,still})
  }
}

// One wakeup for the next due drawing. The timer sleeps between display frames.
function press(hosts){
  const visible=new Set(), films=new Map(), due=new Map()
  let frame,timer,active,held=window.frameElement?.id==='drafting-table'
  function schedule(){
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    if(held||paused()||document.hidden||!visible.size)return
    if(visible.has(active)){
      frame=requestAnimationFrame(paint)
      return
    }
    let next=Infinity
    for(const host of visible)next=Math.min(next,due.get(host)||0)
    const delay=next-performance.now()-7
    if(delay>4)timer=setTimeout(()=>{frame=requestAnimationFrame(paint)},delay)
    else frame=requestAnimationFrame(paint)
  }
  function paint(now){
    if(held||paused()||document.hidden)return
    for(const host of visible){
      if(now+1<(due.get(host)||0))continue
      const on=host===active
      films.get(host)(now,on,false)
      due.set(host,now+(on?1000/50:90))
    }
    schedule()
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRect.height>0)visible.add(e.target)
      else visible.delete(e.target)
    }
    schedule()
  })
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,1.5)
    // Size for the resting crop, even if the pointer currently expands a column.
    const rects=hosts.map(host=>{
      const i=cells.indexOf(host.parentElement)
      const j=rows.indexOf(host.parentElement.parentElement)
      const aspect=innerWidth<600&&i>2?.91:.6
      const w=Math.ceil(Math.max(innerWidth*base[rows.length+i],base[j]/aspect)*dpr)
      const diagram=host.dataset.art==='families'||host.dataset.art==='networks'
      const box=diagram?[innerWidth*base[rows.length+i],base[j],
        Math.min(base[j]-1,host.nextElementSibling.offsetHeight+2)]:null
      return [host,w,Math.round(w*aspect),box]
    })
    for(const [host,w,h,box] of rects){
      const old=host.querySelector('canvas')
      if(old?.width===w&&old.height===h)continue
      const draw=mount(host,w,h,box)
      films.set(host,draw)
      draw(performance.now(),false,paused())
      observer.observe(host)
    }
    document.dispatchEvent(new Event('plates-resized'))
    schedule()
  }
  document.addEventListener('visibilitychange',schedule)
  resize()
  return {resize,schedule,select(host){active=host;due.delete(host);schedule()},
    hold(value){held=value;schedule()}}
}

const $=selector=>document.querySelector(selector)
const wall=$('section'), intro=$('aside'), about=$('#about')
const cells=[intro,...document.querySelectorAll('article')]
let active=null, expanded=null, compact, rows
for(const cell of cells.slice(1))cell.querySelector('button').onclick=()=>expand(cell)
about.onclick=()=>expand(intro)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded){
   const trigger=expanded.querySelector('button')
   expand(expanded)
   trigger.focus({preventScroll:true})
 }
})
function expand(cell){
 const next=expanded===cell?null:cell
 if(expanded){
   expanded.classList.remove('open')
   expanded.querySelector('button').setAttribute('aria-expanded','false')
   if(expanded!==intro)expanded.lastElementChild.hidden=true
 }
 expanded=next
 if(next){
   next.classList.add('open')
   next.querySelector('button').setAttribute('aria-expanded','true')
   if(next!==intro)next.lastElementChild.hidden=false
 }
 activate(next)
 if(next&&next!==intro){
   const reveal=()=>{if(expanded===next)next.scrollIntoView({block:'nearest',behavior:paused()?'instant':'smooth'})}
   if(paused())reveal()
   else setTimeout(reveal,440)
 }
}

// Use actual pointer movement as the input. Layout-generated enter/leave events
// cannot reverse the motion when a rule passes a stationary pointer.
let lastX,lastY
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||(lastX===e.clientX&&lastY===e.clientY))return
 lastX=e.clientX
 lastY=e.clientY
 const cell=e.target.closest('article,aside')
 if(expanded)return
 if(!cell)return activate(null)
 if(cell!==active&&active){
   const old=active.getBoundingClientRect()
   if(lastX>old.left-2&&lastX<old.right+2&&lastY>old.top-2&&lastY<old.bottom+2)return
 }
 activate(cell)
})
document.documentElement.addEventListener('pointerleave',()=>{if(!expanded)activate(null)})
document.addEventListener('focusin',e=>{
 if(!e.target.matches(':focus-visible'))return
 const cell=e.target.closest('article,aside')
 if(expanded&&cell!==expanded)expand(expanded)
 activate(cell)
})
function activate(cell){
 const change=cell!==active
 if(change){
   active?.classList.remove('active')
   active=cell
   active?.classList.add('active')
   engine.select(active?.querySelector('.art'))
 }
 if(change||expanded||!cell)target()
}
let engine
let base,values,goal,velocity,frame,previous
let widthOfWall
function arrange(){
 widthOfWall=wall.clientWidth
 const narrow=innerWidth<950
 if(narrow!==compact){
   compact=narrow
   rows=[]
   wall.replaceChildren()
   let index=0
   for(const count of compact?[2,2,2,2,2]:[3,3,4]){
     const row=document.createElement('div')
     row.className='row'
     row.append(...cells.slice(index,index+count))
     wall.append(row)
     rows.push(row)
     index+=count
   }
 }
 const h=Math.max(810,innerHeight-document.querySelector('header').offsetHeight)
 const firstHeight=Math.round(h*.39),secondHeight=Math.round(h*.305)
 base=compact?[312,298,266,266,266]:[firstHeight,secondHeight,h-firstHeight-secondHeight]
 const first=compact?[.45,.55]:[.22,.39,.39]
 values=[...base,...first,...Array(10-first.length).fill(0)]
 for(const row of rows.slice(1)){
   for(const item of row.children)values[rows.length+cells.indexOf(item)]=1/row.childElementCount
 }
 base=values.slice()
 velocity=values.map(()=>0)
 render()
 target()
}
function target(){
 const n=rows.length
 goal=base.slice()
 const item=expanded||(paused()?null:active)
 if(item){
   const i=cells.indexOf(item), row=rows.indexOf(item.parentNode)
   const [dw,dh,share,depth]=[.085,.08,.39,394]
   const w=base[n+i], h=base[row]
   const width=expanded?(compact?(i===0?.585:.61):(i===0?share:row===2?.49:.54)):w*(1+dw)
   let height=expanded?(i===0?Math.max(h+45,compact?420:depth):Math.max(h+100,compact?470:512)):h*(1+dh)
   if(expanded&&i!==0){
     // Measure the text at its final width once, outside the spring loop.
     const measure=document.createElement('article')
     measure.className='open'
     measure.dataset.project=item.dataset.project
     measure.setAttribute('aria-hidden','true')
     measure.style.cssText='position:fixed;visibility:hidden;left:0;top:0;width:'+Math.floor(width*wall.clientWidth-3)+'px'
     measure.append(item.querySelector('button').cloneNode(true),item.lastElementChild.cloneNode(true))
     measure.lastChild.removeAttribute('id')
     item.parentNode.append(measure)
     height=Math.max(height,measure.offsetHeight+18)
     measure.remove()
   }
   const total=base.slice(0,n).reduce((a,b)=>a+b)
   // In reading mode keep an editorial minimum for every neighboring row.
   const ratio=Math.max(expanded?(compact?.88:.80):0,(total-height)/(total-h))
   for(let j=0;j<n;j++)goal[j]=j===row?height:base[j]*ratio
   for(const sibling of item.parentNode.children){
     const k=n+cells.indexOf(sibling)
     goal[k]=sibling===item?width:base[k]*(1-width)/(1-w)
   }
 }
 if(paused()){
   values=goal.slice()
   velocity.fill(0)
   render()
 }else if(!frame&&goal.some((v,i)=>v!==values[i])){
   previous=performance.now()
   frame=requestAnimationFrame(step)
 }
}
function step(now){
 const dt=Math.min(.035,(now-previous)/1000), freq=17
 previous=now
 let moving=false
 for(let j=0;j<values.length;j++){
   const delta=values[j]-goal[j]
   const v=velocity[j]+freq*delta
   const decay=Math.exp(-freq*dt)
   values[j]=goal[j]+(delta+v*dt)*decay
   velocity[j]=(velocity[j]-v*freq*dt)*decay
   if(Math.abs(values[j]-goal[j])>(j<rows.length?.04:.00003))moving=true
 }
 if(!moving){values=goal.slice();velocity.fill(0)}
 render()
 frame=moving?requestAnimationFrame(step):0
}
function render(){

 rows.forEach((row,i)=>{
   row.style.height=values[i]+'px'
   let edge=0,share=0
   row.style.gridTemplateColumns=Array.from(row.children,(c,k)=>{
     share+=values[rows.length+cells.indexOf(c)]
     const x=k===row.childElementCount-1?widthOfWall:Math.round(share*widthOfWall)
     const width=x-edge
     edge=x
     return width+'px'
   }).join(' ')
 })
}

function motion(){
 document.body.toggleAttribute('data-still',paused())
 engine.schedule()
 target()
}
document.addEventListener('motionchange',motion)
document.addEventListener('menu-hidden',()=>engine.hold(true))
document.addEventListener('menu-visible',()=>engine.hold(false))
document.addEventListener('table-reset',()=>{
 engine.hold(true)
 if(expanded)expand(expanded)
 activate(null)
 cancelAnimationFrame(frame)
 frame=0
 lastX=lastY=undefined
 arrange()
 scrollTo(0,0)
})
arrange()
engine=press(cells.slice(1).map(c=>c.firstElementChild))
motion()
let resizeTimer,viewport=[innerWidth,innerHeight,devicePixelRatio].join('/')
addEventListener('resize',()=>{
 const size=[innerWidth,innerHeight,devicePixelRatio].join('/')
 if(size===viewport)return
 viewport=size
 arrange()
 clearTimeout(resizeTimer)
 resizeTimer=setTimeout(engine.resize,240)
})

// Signal T1 when the heading can be measured in the final typeface.
if(window.frameElement?.id==='drafting-table'){
  document.fonts.ready.then(()=>window.frameElement?.dispatchEvent(new Event('table-ready')))
}
