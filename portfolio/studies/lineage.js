import {diagram} from './friendships.js'
import {teal,gold,red,darkRed,ink,paper,ease,PI} from './marks.js'

// The positions are relative to the middle of each generation. Each parent
// branches to two children. The selected child in each pair returns to campus.
const generations=[[0],[-2,2],[-3,-1,1,3],[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5]]
const graduate=[0,1,2,5]
const column=[57,210,371,533]
const gateX=803
const spacing=h=>(h-111)/7
const row=(i,k,h)=>30+(3.5+generations[i][k])*spacing(h)
const gateY=h=>h*.74

function cap(d,x,y,s){
  d.place(x,y,s,()=>{
    d.path('M-12 -2V7Q0 13 12 7V-2Z',darkRed,paper,2)
    d.polygon([-22,-2,0,-11,22,-2,0,6],red,paper,1.8)
    d.line(gold,2.3,0,-2,18,0,18,13)
    d.oval(18,14,2.8,2.8,gold)
  })
}

function person(d,x,y,s,attended){
  const color=attended?darkRed:teal
  d.place(x,y,s,()=>{
    d.path('M-17 18V12Q-16 -2 0 -2T17 12V18Z',color,paper,2.4)
    d.oval(0,-9,10.5,10.5,color,paper,2.4)
    if(attended)cap(d,0,-18,1.15)
  })
}

function college(d,h){
  const s=Math.min(1.46,(gateY(h)-14)/255)
  d.box(652,0,302,h,'#b5831a10')
  d.place(gateX,gateY(h),s,()=>{
    d.path('M-114 0V-75L-98 -91H98L114 -75V0Z','#e8c7a3',ink,2.4)
    d.hatch(-114,-91,228,91,'#74543260',7,-1)
    for(const side of [-1,1]){
      d.place(0,0,side,()=>{
        d.path('M34 -76H115L102 -94H34Z',teal,ink,2)
        for(const x of [53,76,99]){
          d.path('M'+(x-6)+' -27V-55l6 -8 6 8V-27Z',paper,ink,1.8)
          d.line(teal,3,x,-56,x,-27)
        }
        for(const y of [-71,-18,-7])d.line(darkRed,1.8,34,y,115,y)
      },0,1)
    }
    d.box(-38,-169,76,169,'#c4775d',ink,2.6)
    for(const x of [-38,38]){
      d.box(x-5,-183,10,183,'#f4deb8',ink,2)
      d.polygon([x-7,-183,x,-206,x+7,-183],teal,ink,2)
    }
    d.polygon([-32,-172,0,-230,32,-172],teal,ink,2.4)
    d.line(ink,2.6,0,-232,0,-255)
    d.polygon([1,-255,44,-248,1,-239],red,darkRed,1)
    for(const y of [-173,-163,-96,-90])d.box(-42,y,84,5,'#f6e3ba',ink,1.5)
    d.oval(0,-127,26,26,'#f4d58a',ink,2)
    d.oval(0,-127,21,21,paper,ink,1.5)
    for(let k=0;k<12;k++){
      const a=PI*k/6
      d.line(ink,1.7,16*Math.cos(a),-127+16*Math.sin(a),19*Math.cos(a),-127+19*Math.sin(a))
    }
    d.line(ink,3,-11,-135,0,-127,12,-140)
    d.path('M-26 0V-48Q-26 -67 0 -80Q26 -67 26 -48V0Z','#f3dfbc',ink,2)
    d.path('M-18 0V-46Q-18 -62 0 -71Q18 -62 18 -46V0Z',teal,ink,2)
    d.polygon([-16,0,0,-43,16,0],'#f8e8be')
    for(const y of [0,6,12])d.line(ink,2,-123,y,123,y)
    cap(d,0,-40,1.2)
  })
}

// Reveal a single uninterrupted stroke along each bracket or return path.
function trace(d,path,length,p,color,weight){
  if(p<=0)return
  const c=d.c
  c.save()
  if(p<1)c.setLineDash([length*p,2000])
  if(color===red)d.path(path,null,paper,weight+3)
  d.path(path,null,color,weight)
  c.restore()
}

function tree(d,h,t,strength){
  const pen=4.8+strength*1.3
  const size=Math.min(1.12,spacing(h)/47)
  // Let the first ancestor remain as the tree returns to its starting pose.
  const fade=1-ease(t,11,13.8)
  for(let i=1;i<generations.length;i++){
    const x=column[i-1], u=column[i], branch=x+77
    const start=i*2.37-.98
    generations[i].forEach((_,k)=>{
      const y=row(i-1,Math.floor(k/2),h),v=row(i,k,h)
      const direct=k===graduate[i]
      const route=new Path2D('M'+x+' '+y+'H'+branch+'V'+v+'H'+u)
      const p=ease(t,start,start+1.1)
      d.fade(fade,()=>trace(d,route,u-x+Math.abs(v-y),p,direct?red:'#776f63',direct?pen:3))
    })
  }
  // The four lanes meet at the threshold. Keep them below the last siblings.
  for(let i=0;i<4;i++){
    const start=.27+i*2.37
    const x=column[i],y=row(i,graduate[i],h)
    const lane=h-24-i*10,end=gateY(h)-16
    const route=new Path2D()
    route.moveTo(x,y+9)
    route.quadraticCurveTo(x+45,y+9,x+45,y+38)
    route.lineTo(x+45,lane-20)
    route.quadraticCurveTo(x+45,lane,x+68,lane)
    route.lineTo(665,lane)
    route.quadraticCurveTo(787,lane,gateX,end)
    d.fade(fade,()=>trace(d,route,gateX-x+lane-y+.65*(lane-end),ease(t,start,start+1.78),red,pen-.8))
  }
  generations.forEach((level,i)=>{
    const start=i*2.37-.23
    const reveal=i?ease(t,start,start+.52)*fade:1
    d.fade(reveal,()=>level.forEach((_,k)=>{
      const hot=k===graduate[i]
      person(d,column[i],row(i,k,h),size*(hot?1.15:.91),hot)
    }))
  })
}

export const families=diagram({start:0,still:10,period:14,ground:college,animate:tree})
