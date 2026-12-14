import {paused} from '/harbor/motion.js'

export function createGuide(){
  if(!document.querySelector('#story'))return null
  const find=q=>document.querySelector(q)
  const menu=find('#menu'), story=find('#story'), rail=find('#guide')
  const portrait=find('#menu .photo'), name=find('#menu .intro-name'), motion=find('#menu .motion-control')
  const about=find('#menu [data-open=about]'), more=find('#bio'), title=find('#title')
  const links=[...rail.querySelectorAll('a')]
  const chapters=[find('#questions'),find('#journey'),find('#purpose')]
  const small=matchMedia('(max-width:43rem), (max-height:36rem)')
  let openingLink=about, moves=[],section=-1


  function updateGuide(){
    if(!open)return
    const y=small.matches?rail.getBoundingClientRect().bottom+innerHeight*.16:innerHeight*.32
    let index=chapters.findLastIndex(h=>h.getBoundingClientRect().top<=y)
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)index=2
    index=Math.max(0,index)
    if(section!==index){
      section=index
      links.forEach((link,i)=>{
        if(i===index)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
    }
    const active=links[index]
    rail.style.setProperty('--offset',(small.matches?active.offsetLeft:active.offsetTop)+'px')
    rail.style.setProperty('--size',(small.matches?active.offsetWidth:active.offsetHeight)+'px')
  }
  function jump(index,instant=false){
    const head=index<0?title:chapters[index]
    const inset=small.matches?rail.getBoundingClientRect().bottom+22:Math.min(72,Math.max(36,innerHeight*.055))
    const pos=index<0?0:scrollY+head.getBoundingClientRect().top-inset
    scrollTo({top:pos,behavior:instant||paused()?'instant':'smooth'})
    head.tabIndex=-1
    head.focus({preventScroll:true})
    updateGuide()
  }
  function play(el,frames,ms,delay=0){
    if(!paused())moves.push(el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.22,.72,.22,1)',fill:'backwards'}))
  }
  function finish(){for(const a of moves)a.cancel();moves=[]}
  function flip(el,from,duration){
    const to=el.getBoundingClientRect()
    if(!to.width||from.bottom<0||from.top>innerHeight)return
    const transform='translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+from.width/to.width+')'
    play(el,[{transformOrigin:'left top',transform},{transformOrigin:'left top',transform:'none'}],duration)
  }
  let open=false
  function capture(enter,trigger){
    finish()
    if(enter)openingLink=trigger===more?more:about
    return [portrait,name,enter?about:title].map(el=>el.getBoundingClientRect())
  }
  function show(enter,before,animate){
    open=enter
    const stacked=small.matches
    if(open){
      find('#story .author').append(portrait,name)
    }else{
      find('#menu .spread').prepend(portrait)
      find('#menu .profile').prepend(name)
    }
    positionMotion()
    if(open)jump(links.findIndex(a=>a.hash===location.hash),true)
    if(!open&&animate)openingLink.focus({preventScroll:true})
    if(!animate||paused()||open&&location.hash)return
    flip(portrait,before[0],610)
    if(!stacked&&name.getBoundingClientRect().height<48)flip(name,before[1],560)
    else play(name,[{opacity:0},{opacity:1}],260,170)
    const heading=open?title:about
    if(before[2].bottom>0)flip(heading,before[2],590)
    else play(heading,[{opacity:0},{opacity:1}],330)
    const entering=open?[find('#return'),rail,find('#article .section-lead'),find('#top-link')]:
      [find('.intro-role'),find('.intro-lead'),find('.reach'),...menu.querySelectorAll('nav a:not([data-open=about])')]
    entering.forEach((el,i)=>play(el,[{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],360,(open?240:140)+Math.min(i*48,160)))
  }
  function positionMotion(){
    if(!open)menu.append(motion)
    else (small.matches?story:find('#story aside')).append(motion)
  }
  for(const a of [...links,find('#top-link')]){
    a.onclick=e=>{
      if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
      e.preventDefault()
      // Moving through one story should keep Back one step away from the menu.
      history.replaceState(history.state,'',location.pathname+location.search+a.hash)
      jump(links.indexOf(a))
    }
  }
  addEventListener('scroll',updateGuide,{passive:true})
  addEventListener('resize',updateGuide)
  small.addEventListener('change',()=>{positionMotion();updateGuide()})
  document.fonts.ready.then(updateGuide)
  document.addEventListener('motionchange',()=>{if(paused())finish()})
  return {capture,show}
}
