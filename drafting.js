// The home document owns history. P1e keeps its own styles and live canvases.
export function draftingTable(link,quiet,stopPeek){
  const frame=document.createElement('iframe')
  frame.id='drafting-table'
  frame.title='Portfolio'
  frame.inert=true
  frame.src=link.href
  let ready=false, pending=false, entered=false, animations=[], rules=[]
  const root=document.documentElement
  const menu=document.querySelector('#menu')
  const emit=name=>frame.contentDocument.dispatchEvent(new Event(name))
  const doc=()=>frame.contentDocument

  function sync(){
    if(!ready)return
    if((doc().documentElement.dataset.motion==='reduce')!==quiet()){
      doc().querySelector('#motion').click()
    }
  }
  document.addEventListener('motionchange',sync)
  frame.addEventListener('table-ready',()=>{
    ready=true
    const page=doc()
    for(const a of page.querySelectorAll('.site-header a'))a.onclick=e=>{
      if(e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
      e.preventDefault()
      if(history.state?.fromHome)history.back()
      else{
        history.replaceState(null,'',quiet()?'/?motion=reduce':'/')
        dispatchEvent(new PopStateEvent('popstate'))
      }
    }
    if(!entered)sync()
    if(pending&&ready)enter()
  })
  document.body.append(frame)

  function clear(){
    for(const a of animations)a.cancel()
    for(const line of rules)line.remove()
    animations=[]
    rules=[]
    doc().documentElement.classList.remove('ruling')
  }
  function settle(){
    if(!entered)return
    root.dataset.table='open'
    clear()
    frame.inert=false
    doc().querySelector('#main').focus({preventScroll:true})
    emit('menu-visible')
  }
  function leave(){
    pending=false
    if(!entered)return
    entered=false
    clear()
    emit('table-reset')
    frame.inert=true
    delete root.dataset.table
    menu.inert=false
    if(quiet()!==(doc().documentElement.dataset.motion==='reduce'))
      document.querySelector('.motion-control').click()
  }
  function enter(restore=false){
    if(entered)return
    stopPeek()
    if(!ready){pending=true;return}
    pending=false
    entered=true
    const page=doc()
    document.title=page.title
    if(!restore)history.pushState({view:'portfolio',fromHome:location.pathname==='/'},'',link.href)
    if(quiet()||restore){menu.inert=true;settle();return}

    // Read all geometry before creating layers. The destination heading itself travels.
    const rect=el=>el.getBoundingClientRect()
    const textRect=el=>{
      const range=el.ownerDocument.createRange()
      range.selectNodeContents(el)
      return rect(range)
    }
    const h=page.querySelector('h1'), from=textRect(link), to=textRect(h), box=rect(h)
    const sx=from.width/to.width,sy=from.height/to.height
    const x=from.left-box.left-(to.left-box.left)*sx
    const y=from.top-box.top-(to.top-box.top)*sy
    const cells=[...page.querySelectorAll('.row')].flatMap((row,j)=>
      [...row.children].map((el,k)=>({el,j,k,r:rect(el)})))
    const width=frame.clientWidth
    root.dataset.table='ruling'
    page.documentElement.classList.add('ruling')
    menu.inert=true

    function move(el,first,last,start,end){
      const a=el.animate([first,last],{duration:end-start,delay:start,
        easing:'cubic-bezier(.43,0,.32,1)',fill:'both'})
      animations.push(a)
      return a
    }
    const reveal=(el,start,end)=>move(el,{transform:'translateY(6px)',opacity:0},
      {transform:'none',opacity:1},start,end)
    for(const el of document.querySelectorAll('#menu .photo,#menu .intro-name,#menu .intro-role,#menu .intro-lead,#menu .reach,#menu nav a:not([data-open=portfolio]),#menu #home,#branches,.cv-stage,.motion-control,.ambience,#tide')){
      move(el,{},{transform:'translateY(-12px)',opacity:0},0,185)
    }
    move(h,{transform:'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')'},
      {transform:'none'},140,710)
    const sheet=page.querySelector('.sheet')
    function rule(left,top,w,height,axis,start){
      const line=page.createElement('div')
      line.style.cssText='position:absolute;background:#b5b0a6;transform-origin:0 0;left:'+left+'px;top:'+top+'px;width:'+w+'px;height:'+height+'px'
      rules.push(line)
      sheet.append(line)
      move(line,{transform:'scale'+axis+'(0)'},{transform:'none'},start,start+410)
    }
    for(const {el,j,k,r} of cells){
      if(k)rule(r.left,r.top,1,r.height,'Y',140+78*(j+k-1))
      if(j&&!k)rule(0,r.top-1,width,1,'X',140+78*(j-1))
      if(!j&&!k)continue
      const delay=(j+k)*40
      move(el.querySelector('.art'),{opacity:0,transform:'scale(.93)'},
        {opacity:.67,transform:'none'},510+delay,900+delay)
      reveal(el.querySelector('.caption'),640+delay,900+delay)
    }
    reveal(page.querySelector('header'),580,1020)
    reveal(page.querySelector('#about'),680,1030)
    const last=reveal(page.querySelector('#motion'),710,1100)
    last.onfinish=settle
  }
  addEventListener('resize',()=>{if(root.dataset.table==='ruling')settle()})
  return {enter,leave}
}
