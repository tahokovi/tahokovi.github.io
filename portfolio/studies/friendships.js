import {teal,gold,red,paper,cycle,ease,text} from './marks.js'

// Both diagrams need their entire horizontal extent, even in a tall cell.
// Keep the two full-bleed layers registered as the caption and abstract reflow.
export function diagram({start,still,period,ground,animate}){
  function frame(d){
    const canvas=d.c.canvas
    const [width,height,top]=canvas.diagramBox||[1000,560,222]
    const space=(height-top)*1000/width
    const depth=Math.min(515,Math.max(290,space))
    const sx=canvas.width/1000
    const sy=canvas.height/height*Math.min(width/1000,(height-top)/depth)
    const y=canvas.height-sy*depth
    d.c.setTransform(sx,0,0,sy,0,y)
    return depth
  }
  function base(d,depth=frame(d)){
    const c=d.c
    c.save()
    c.resetTransform()
    const wash=c.createLinearGradient(0,0,c.canvas.width,c.canvas.height)
    wash.addColorStop(0,'#eee6d4')
    wash.addColorStop(.51,'#faf6e9')
    wash.addColorStop(1,'#d8e6e2')
    c.fillStyle=wash
    c.fillRect(0,0,c.canvas.width,c.canvas.height)
    c.restore()
    const top=-c.getTransform().f/c.getTransform().d
    for(let x=0;x<1000;x+=50)d.line('#71613f16',1,x,top,x,depth)
    for(let y=depth;y>top;y-=50)d.line('#71613f16',1,0,y,1000,y)
    ground(d,depth)
  }
  function film(plate){
    // The grid scales the printed surface and its film together.
    const depth=frame(plate)
    return (d,t,{strength,still:paused})=>{
      animate(d,depth,cycle(paused?still:t,period),strength)
    }
  }
  return {base,start,still,period,film}
}

// The fourteen people and their friendships illustrate the question only.
const body=new Path2D('M-15 6V-9Q-15 -18 0 -18T15 -9V6H9V30H1V9H-1V30H-9V6Z')
const local=[[0,3],[1,5],[3,6],[7,10],[8,12],[10,13]]
const bridges=[[1,10],[4,9],[6,12]]
const x=i=>84+64*i
const step=(i,h)=>h-96-i*(h-212)/13

function staircase(d,h){
  const s=Math.min(1.17,h/300)
  for(let i=0;i<14;i++){
    const u=x(i),v=step(i,h),color=i<7?teal:gold
    d.box(u-32,v,64,h-v,color+'28')
    d.c.beginPath()
    d.c.rect(u-32,v,64,h-v)
    d.hatch(u-32,v,64,h-v,'#67512d25',9,-.7,1.3)
    d.line(color,3,u-32,v,u+32,v)
    d.place(u,v-31*s,s,()=>{
      d.path(body,color,paper,1.6)
      d.oval(0,-27,9.5,9.5,color,paper,1.6)
    })
  }
  const size=Math.min(44,Math.max(32,10800/(d.c.canvas.diagramBox?.[0]||480)))
  const grad=d.c.createLinearGradient(350,0,650,0)
  grad.addColorStop(0,teal)
  grad.addColorStop(.5,'#ddd1ae')
  grad.addColorStop(1,gold)
  d.box(350,h-44,280,7,grad)
  d.polygon([630,h-52,654,h-40,630,h-29],gold)
  text(d,'Lower income',175,h-27,size,teal,'center','serif')
  text(d,'Higher income',832,h-27,size,'#835708','center','serif')
}

function friendship(d,h,[from,to],p,c,w){
  if(p<=0)return
  const a=x(from), b=x(to), head=69*Math.min(1.17,h/300)
  const y=step(from,h)-head,z=step(to,h)-head
  const lift=(to-from)*(h-170)*.101+24
  // Exact initial segment of the quadratic, so the leading point never jumps.
  const tip=y+(z-y)*p-2*lift*p*(1-p)
  d.c.beginPath()
  d.c.moveTo(a,y)
  d.c.quadraticCurveTo(a+(b-a)*p/2,y+((z-y)/2-lift)*p,a+(b-a)*p,tip)
  if(c===red)d.finish(null,paper,w+3.8)
  d.finish(null,c,w)
}

function ties(d,h,t,strength){
  d.fade(1-ease(t,9.1,11.65),()=>{
    local.forEach((pair,i)=>{
      const begin=.12+(i%3)*.48
      friendship(d,h,pair,ease(t,begin,begin+1.36),i<3?teal:gold,3.7)
    })
  })
  bridges.forEach((pair,i)=>{
    const begin=2.5+i*1.47
    d.fade(1-ease(t,8.4+i*.28,10.45+i*.28),()=>{
      friendship(d,h,pair,ease(t,begin,begin+1.4),red,5.8+strength*1.3)
    })
  })
}

export const networks=diagram({start:.35,still:8,period:12,ground:staircase,animate:ties})
