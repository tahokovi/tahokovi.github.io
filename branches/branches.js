import {paused} from '/harbor/motion.js'

const $=q=>document.querySelector(q)
const root=document.documentElement, menu=$('#menu'), nav=$('#menu nav')
const research=nav.querySelector('[data-open=research]'), shelf=$('#branches'), svg=$('#connections')
const titles=['Authored','In Progress','Research Assistance']
const design="fan"
root.dataset.layout=design
let selected=null,expanded=false,depart,guard=false,lockHover=false,scheduled=0
const mobile=matchMedia('(max-width: 43rem)')
const sections=[...document.querySelectorAll('#research [data-block]')].map((block,i)=>{
  const id=block.dataset.block, list=block.querySelector('ul').cloneNode(true)
  const node=document.createElement('section')
  node.className='branch'
  node.style.setProperty('--i',i)
  node.setAttribute('aria-labelledby',id+'-title')
  const items=[...list.querySelectorAll('li')]
  node.innerHTML=`<button type="button" class="heading" id="${id}-title" aria-controls="${id}-list" aria-expanded="false">
    <span class="anchor" aria-hidden="true"></span><span class="word">${titles[i]}<sup aria-hidden="true">${items.length}</sup></span>
  </button>
  <div class="synopsis" aria-hidden="true"></div>
  <div class="reading" role="region" id="${id}-list" aria-labelledby="${id}-title" tabindex="0" inert></div>`
  const button=node.querySelector('button'),reading=node.querySelector('.reading')
  for(const item of items){
    let line=document.createElement('p')
    line.textContent=item.querySelector('h4').textContent
    node.querySelector('.synopsis').append(line)
  }
  for(const item of items){
    if(item.id){item.dataset.paper=item.id;item.removeAttribute('id')}
  }
  reading.append(list)
  shelf.append(node)
  const rule=document.createElementNS(svg.namespaceURI,'line')
  svg.append(rule)
  const scroll=()=> {
    const size=reading.scrollHeight-reading.clientHeight
    node.classList.toggle('more-below',size>reading.scrollTop+3)
    node.classList.toggle('more-above',reading.scrollTop>3)
  }
  reading.addEventListener('scroll',scroll,{passive:true})
  new ResizeObserver(scroll).observe(reading)
  node.addEventListener('pointerenter',e=>{
    if(mobile.matches||e.pointerType==='touch'||lockHover||guard)return
    choose(i)
  })
  node.addEventListener('pointermove',e=>{
    if(mobile.matches||e.pointerType==='touch'||guard)return
    lockHover=false
    if(selected!==i)choose(i)
  })
  node.addEventListener('pointerleave',e=>{
    if(mobile.matches||e.pointerType==='touch'||selected!==i)return
    clearTimeout(depart)
    depart=setTimeout(()=>{if(!node.matches(':hover')&&selected===i)choose(null)},110)
  })
  button.onclick=e=>{
    if(mobile.matches||e.pointerType==='touch'||e.detail===0){
      if(selected===i && e.detail===0){reading.focus({preventScroll:true});return}
      choose(selected===i?null:i)
    }else choose(i)
  }
  node.addEventListener('focusin',e=>{
    if(!guard&&e.target.matches(':focus-visible'))choose(i)
  })
  node.addEventListener('focusout',e=>{
    if(!node.contains(e.relatedTarget)&&selected===i&&!node.matches(':hover'))choose(null)
  })
  return {id,node,button,reading,rule,anchor:node.querySelector('.anchor')}
})
research.setAttribute('aria-controls','branches')
research.setAttribute('aria-expanded','false')
function choose(index){
  clearTimeout(depart)
  if(selected===index)return
  selected=index
  shelf.classList.toggle('reading-open',index!==null)
  sections.forEach(({node,button,reading,rule},i)=>{
    const active=i===index
    node.classList.toggle('current',active)
    rule.classList.toggle('current',active)
    button.setAttribute('aria-expanded',String(active))
    reading.inert=!active
    reading.setAttribute('aria-hidden',String(!active))
  })
  trace()
}
function connect(){
  if(!expanded)return
  const box=svg.getBoundingClientRect(),r=research.getBoundingClientRect()
  const small=mobile.matches
  const x=r.left-box.left+(small?7:r.width/2)
  const y=r.bottom+4-box.top
  const segment=r.width*.26
  // Start with three adjoining segments, then follow the moving headings.
  sections.forEach(({rule,anchor,node},i)=>{
    const end=anchor.getBoundingClientRect()
    const u=end.left-box.left+(small?1:0)
    const v=end.top-box.top+(small?0:1)
    const halfWidth=small?0:Math.min(node.clientWidth/8,49)
    const halfHeight=small?10:0
    rule.setAttribute('x1',u-halfWidth)
    rule.setAttribute('x2',u+halfWidth)
    rule.setAttribute('y1',v-halfHeight)
    rule.setAttribute('y2',v+halfHeight)
    rule.style.setProperty('--dx',(x-u+(small?0:(i-1)*segment))+'px')
    rule.style.setProperty('--dy',(y-v)+'px')
    rule.style.setProperty('--scale',small?1:segment/Math.max(1,2*halfWidth))
  })
}
let traceUntil=0
function trace(duration=480){
  if(!expanded)return
  traceUntil=paused()?0:Math.max(traceUntil,performance.now()+duration)
  if(!scheduled)scheduled=requestAnimationFrame(draw)
}
function draw(now){
  connect()
  scheduled=expanded&&now<traceUntil?requestAnimationFrame(draw):0
}
const measure=new ResizeObserver(()=>trace(50))
for(const el of [menu,shelf,research,...sections.map(s=>s.node)])measure.observe(el)
document.fonts.ready.then(()=>trace())
window.addEventListener('resize',()=>trace())

export function fan(on) {
  if (expanded===on) return
  lockHover=true
  choose(null)
  expanded=on
  shelf.hidden=!on
  research.setAttribute('aria-expanded',String(on))
  if(on) {
    research.id='root-label'
    menu.insertBefore(research,shelf)
    connect()
    trace(1000)
  } else {
    cancelAnimationFrame(scheduled)
    scheduled=traceUntil=0
    research.removeAttribute('id')
    nav.prepend(research)
  }
}
export function closeBranch(){
  if (selected===null) return false
  lockHover=true
  choose(null)
  focusRoot()
  return true
}
research.addEventListener('keydown',e=>{
  if(e.key===' '){e.preventDefault();research.click()}
  if(expanded&&e.key==='ArrowDown'){e.preventDefault();sections[0].button.focus()}
})
// Reset keyboard focus without reopening a node that Escape just dismissed.
function focusRoot(){
  guard=true
  research.focus({preventScroll:true})
  guard=false
}
shelf.addEventListener('keydown',e=>{
  if(!e.target.matches('.heading'))return
  const direction={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
  if(!direction)return
  e.preventDefault()
  const i=sections.findIndex(s=>s.button===e.target)
  sections[(i+direction+3)%3].button.focus({preventScroll:true})
})
document.addEventListener('motionchange',()=>trace())
// Omit a whole preview title if it cannot fit. The expanded lists retain all papers.
const summaries=document.querySelectorAll('.synopsis')
const fit=new ResizeObserver(entries=>{
  const changed=new Set(entries.map(e=>e.target.closest(".synopsis")))
  for(const target of changed){
    const bottom=target.getBoundingClientRect().bottom
    for(const p of target.children)p.style.visibility=p.getBoundingClientRect().bottom>bottom+1?'hidden':''
  }
})
for(const summary of summaries){
  fit.observe(summary)
  for(const p of summary.children)fit.observe(p)
}

export function openPaper(id){
  const i=sections.findIndex(s=>[...s.reading.querySelectorAll('[data-paper]')].some(item=>item.dataset.paper===id))
  if(i<0)return
  choose(i)
  const panel=sections[i].reading
  const paper=[...panel.querySelectorAll('[data-paper]')].find(el=>el.dataset.paper===id)
  const summary=paper.querySelector('details')
  if(summary)summary.open=true
  requestAnimationFrame(()=>{panel.scrollTop+=paper.getBoundingClientRect().top-panel.getBoundingClientRect().top})
}
