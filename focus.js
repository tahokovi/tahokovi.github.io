import {draftingTable} from './drafting.js'
import {entrance} from './living.js?v=t1'
import {createGuide} from './about-guide.js'
history.scrollRestoration='manual'
import {fan, closeBranch, openPaper} from './branches/branches.js'
import {timeline} from './vita/timeline.js'
import {paused} from './harbor/motion.js'

const root = document.documentElement
const menu = document.querySelector('#menu')
const views = new Map([...document.querySelectorAll('[data-view]')].map(el=>[el.dataset.view,el]))
const links = new Map([...menu.querySelectorAll('[data-open]')].map(el=>[el.dataset.open,el]))
const bio = document.querySelector('#bio')
const guide=createGuide()
const living=entrance()
const original = document.title.split(' | ').pop()
const initial = new URL(location)
const system = matchMedia('(prefers-reduced-motion: reduce)')
let active, preview, restoring, pointer, keyboard, shown
for(const el of document.querySelectorAll('a,button:not([role="tab"]),summary')) el.tabIndex=0
const home = document.querySelector('#home')
const compact = key => key==='research'||key==='cv'
const pieces = [...menu.querySelectorAll('.photo,.intro-name,.intro-role,nav a')]
let moves=[]
function resizeProfile(key,previous,animate){
  for(const move of moves)move.cancel()
  moves=[]
  const before=pieces.map(el=>[el.getBoundingClientRect(),parseFloat(getComputedStyle(el).fontSize)])
  root.classList.toggle('exploring',compact(key))
  root.classList.toggle('cv-open',key==='cv')
  home.hidden=!compact(key)
  fan(key==='research')
  timeline(key==='cv',animate)
  if(!animate||paused())return
  pieces.forEach((el,i)=>{
    const [a,size]=before[i],b=el.getBoundingClientRect()
    if(!a.width||!b.width)return
    const scale=el.matches('.photo')?a.width/b.width:size/parseFloat(getComputedStyle(el).fontSize)
    const transform='translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+scale+')'
    const frames=el.matches('p')?[{opacity:0},{opacity:0,offset:.42},{opacity:1}]:
      [{transformOrigin:'left top',transform},{transformOrigin:'left top',transform:'none'}]
    const title=el===links.get(key)||el===links.get(previous)
    moves.push(el.animate(frames,{duration:title?580:490,easing:'cubic-bezier(.2,.72,.23,1)'}))
  })
}
home.onclick=goHome
bio.onclick=e=>navigate(e,'about')

function path(key){
  const url=new URL(key ? links.get(key).pathname : '/',location)
  if(paused())url.searchParams.set('motion','reduce')
  else if(system.matches)url.searchParams.set('motion','full')
  return url.pathname+url.search
}
function syncLinks(){
  for(const [key,link] of links)link.href=path(key)
  document.querySelector('.cv-stage .cv-links a').href='/cv.html'+(paused()?'?motion=reduce':'')
  if(bio.matches('a'))bio.href=path('about')
  for(const back of document.querySelectorAll('.return,.site-name'))back.href=path()
}
syncLinks()
document.addEventListener('motionchange',()=>{
  if(paused())for(const move of moves)move.cancel()
  syncLinks()
  const url=new URL(location)
  url.searchParams.set('motion',paused()?'reduce':'full')
  history.replaceState(history.state,'',url)
})

// Do not keep the drawing loop running behind other pages.
function harbor(){
  const visible=(active||preview)==='portfolio'
  if(visible===shown)return
  shown=visible
  document.dispatchEvent(new Event(visible?'menu-visible':'menu-hidden'))
}
function glimpse(key){
  if(root.dataset.table||active||restoring||key===preview)return
  views.get(preview)?.classList.remove('glimpse')
  links.get(preview)?.classList.remove('chosen')
  preview=links.has(key)?key:null
  views.get(preview)?.classList.add('glimpse')
  links.get(preview)?.classList.add('chosen')
  harbor()
  living.peek(preview==='portfolio')
}
function show(key,focus=true,trigger){
  const previous=active
  if(key===previous&&focus)return
  living.peek(false)
  const changingGuide=guide&&(key==='about'||previous==='about')
  const before=changingGuide&&guide.capture(key==='about',trigger)
  active=key
  restoring=true
  pointer=keyboard=undefined
  preview=null
  for(const link of links.values())link.classList.remove('chosen')
  const page=compact(key)?null:key
  menu.inert=!!page
  root.dataset.open=page||''
  if(compact(previous)||compact(key)){
    resizeProfile(key,previous,focus&&!page&&(!previous||compact(previous)))
  }
  for(const [name,view] of views){
    view.classList.remove('glimpse')
    view.classList.toggle('locked',name===page)
    view.classList.toggle('entering',name===page&&focus&&!paused()&&!(guide&&name==='about'))
    view.inert=name!==page
  }
  document.title=key?links.get(key).textContent+' | '+original:original
  scrollTo({top:0,behavior:'instant'})
  if(changingGuide)guide.show(key==='about',before,focus&&(!previous||!key))
  if(page){
    const view=views.get(key)
    const settled=()=> {
      if(active!==key)return
      view.classList.remove('entering')
    }
    if(view.classList.contains('entering')){
      Promise.allSettled(view.getAnimations().map(a=>a.finished)).then(settled)
    }else settled()
  }
  harbor()
  if(focus&&!(changingGuide&&(!key||key==='about'))){
    if(page)views.get(key).querySelector('.return').focus({preventScroll:true})
    else if(key==='cv')menu.querySelector('[aria-selected=true]').focus({preventScroll:true})
    else if(key==='research')links.get(key).focus({preventScroll:true})
    else links.get(previous)?.focus({preventScroll:true})
  }
  restoring=false
}
const table=draftingTable(links.get('portfolio'),paused,()=>{
  pointer=keyboard=preview=null
  living.peek(false,true)
  document.dispatchEvent(new Event('menu-hidden'))
  shown=false
})
function navigate(e,key){
  if(e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  if(key==='portfolio'){table.enter();return}
  if(key===active){goHome();return}
  history.pushState({view:key,from:active},'',path(key))
  show(key,true,e.currentTarget)
}
function goHome(){
  if(!active)return
  if(history.state?.view===active&&!history.state.from&&(!location.hash||active==='about'))history.back()
  else { history.replaceState(null,'',path());show(null) }
}
for(const [key,link] of links){
  link.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return
    if(document.activeElement.matches('a[data-open]')&&document.activeElement!==link)document.activeElement.blur()
    pointer=key
    glimpse(key)
  })
  link.addEventListener('pointerleave',()=>{
    if(pointer===key){pointer=null;glimpse(keyboard)}
  })
  link.addEventListener('focus',()=>{
    if(restoring||!link.matches(':focus-visible'))return
    keyboard=key
    glimpse(key)
  })
  link.addEventListener('blur',()=>{keyboard=null;glimpse(pointer)})
  link.addEventListener('click',e=>navigate(e,key))
}
for(const el of document.querySelectorAll('.return,.site-name')){
  el.onclick=e=>{
    if(e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    goHome()
  }
}
document.addEventListener('keydown',e=>{
  if(root.dataset.table||e.key!=='Escape')return
  if(active==='research'&&closeBranch())return
  if(active)goHome()
  else if(preview){pointer=keyboard=null;glimpse(null)}
},true)
function route(){
  return [...links].find(([,link])=>link.pathname===location.pathname)?.[0]||null
}
addEventListener('popstate',e=>{
  if(e.state?.reading)return
  if(route()==='portfolio'){table.enter(true);return}
  const wasTable=!!root.dataset.table
  table.leave()
  show(route(),!wasTable)
})
const legacy=location.hash.replace(/^#\/?/,'')
const paper=legacy&&document.getElementById(legacy)?.matches('.work')
if(paper)history.replaceState(null,'',path('research')+'#'+legacy)
else if(legacy==='portfolio')location.replace(path('portfolio'))
else if(location.pathname==='/'&&links.has(legacy))history.replaceState(null,'',path(legacy))
else if(location.pathname.endsWith('/index.html')||location.pathname==='/menu/'){
  const canonical=location.pathname.replace(/index\.html$/,'').replace(/^\/menu\/$/,'/')
  history.replaceState(null,'',canonical+location.search+location.hash)
}
show(route(),false)
if(!active)glimpse(initial.searchParams.get('tease'))

if(paper)openPaper(legacy)
