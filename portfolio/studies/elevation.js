import {paper,PI,clamp,sequence,dashed,field,ease,cycle,cross,text,windowAt,travel,mix} from './marks.js'

const prussian='#194d69', line='#447c94', construction='#83acbc', blue='#a4c9d4',
  light='#e1eff0', white='#fbfcf7', sky='#f2f8f7', bronze='#e6aa42', stamp='#a33124'
const rise=.132, depth=.53
const houses=[[137,203,167],[340,224,113],[564,196,145]]
// The front and side planes use the same world coordinates as the window lights.
function elevation(d,draw) {
  const c=d.c
  c.save()
  c.transform(1,rise,0,1,0,-450*rise)
  draw()
  c.restore()
}
function dimension(d,x,y,u,v,extent=10,col=line){
  const a=Math.atan2(v-y,u-x)
  d.line(col,1,x,y,u,v)
  for(const [cx,cy] of [[x,y],[u,v]])d.place(cx,cy,1,()=>{
    d.line(col,.95,0,-extent,0,extent)
    d.line(col,1.85,-4.8,4.8,4.8,-4.8)
  },a)
}
function side(d,x,y,w,h,tone=light,depthScale=depth) {
  d.polygon([x,y,x+w,y-w*depthScale,x+w,y+h-w*depthScale,x,y+h],tone,prussian,1.45)
  d.hatch(x-1,y-w*depthScale-4,w+1,h+w*depthScale+8,line+'71',4.8,-1.29,.82)
}
function slab(d,x,y,w,dep,h,shade=white){
  d.polygon([x,y,x+w,y,x+w+dep,y-dep*depth,x+dep,y-dep*depth],shade,prussian,1.65)
  side(d,x+w,y,dep,h)
  d.box(x,y,w,h,white,prussian,1.6)
}
function masonry(d,x,y,w,h){
  d.box(x,y,w,h,white,prussian,1.6)
  const r=sequence(Math.round(x*9))
  for(let k=0;k<h/8-1;k++){
    const yy=y+8*k+5
    const begin=x+2+r(0,10)
    if(k%4===1)d.line(blue+'a5',.76,x,yy,x+w,yy)
    for(let j=0;j<3;j++){
      const x0=begin+r(0,w-36)
      d.line(construction+'b8',.85,x0,yy,x0+16,yy,x0+16,yy+5)
    }
  }
}
function facings(d,x,y,w,h,arch=false){
  d.box(x-4,y-2,w+8,h+5,white,prussian,1.6)
  if(arch){
    d.c.beginPath()
    d.c.ellipse(x+w/2,y,w/2+4,11,0,PI,2*PI)
    d.finish(white,prussian,1.6)
    d.c.beginPath()
    d.c.ellipse(x+w/2,y,w/2,7,0,PI,2*PI)
    d.finish(light,line,1.1)
    for(let i=0;i<3;i++)d.line(line,1,x+5+i*(w-10)*.5,y-5,x+w/2,y)
  }else d.box(x-6,y-8,w+12,6,light,prussian,1.2)
  d.box(x,y,w,h,'#d5e7e9',prussian,1.5)
  d.box(x-6,y+h+2,w+12,4,white,prussian,1.2)
  d.box(x,y,4,h,line)
  d.box(x,y,w,5,line)
  d.line(prussian,1.45,x+w/2,y,x+w/2,y+h)
  d.line(prussian,2.2,x,y+h*.5,x+w,y+h*.5)
  d.line(line,.85,x,y+h*.25,x+w,y+h*.25)
  d.line(line,.85,x,y+h*.75,x+w,y+h*.75)
}
function casements(d,draw){
  for(const [i,[x,w,y]] of houses.entries()){
    const floor=i===0?[y+47,300]:[y+40,243,335]
    const count=3,span=(w-28)/count
    for(const [j,top] of floor.entries()){
      if(i===2&&j===1)continue
      if(i===2&&j===0) {
        for(let k=0;k<3;k++)draw(i,x+21+k*54,186,34,67,true)
        continue
      }
      for(let k=0;k<count;k++){
        if(j===floor.length-1&&k===2)continue
        const cx=i===1?[372,452,508][k]:x+14+span*(k+.5)-16
        const h=i===0?62:i===2?68:55
        draw(i,cx,top,32,h,i===1||i===0&&j===0)
      }
    }
  }
}
// A small stack of projecting sash windows cuts through the middle elevation.
const bayWindows=[[323,164,34,47],[367,164,34,47],[323,254,34,47],[367,254,34,47],[323,343,34,47],[367,343,34,47]]
function bay(d){
  side(d,413,140,33,270,light,.46)
  masonry(d,310,140,103,270)
  for(let y of [141,227,316,406]){
    d.box(305,y-4,113,7,white,prussian,1.85)
    side(d,418,y-4,31,7,light,.46)
    d.line(prussian,1.3,309,y+7,413,y+7)
  }
  for(const a of bayWindows)facings(d,...a)
  d.polygon([305,136,361,96,418,136],white,prussian,1.8)
  d.polygon([361,96,395,83,450,122,418,136],light,prussian,1.6)
  d.hatch(360,81,92,57,prussian,6.1,1.5,.76)
  d.line(prussian,1,317,133,361,102,407,133)
  d.oval(361,121,7,7,light,line,1.7)
}
function door(d,x,y,w){
  d.box(x-7,y-7,w+14,81,white,prussian,2)
  d.box(x-2,y-3,w+4,74,light,prussian,1.3)
  for(let i=0;i<2;i++){
    d.box(x+3+i*w/2,y+14,w*.5-6,23,white,line,1.2)
    d.box(x+3+i*w/2,y+43,w*.5-6,20,white,line,1.2)
  }
  d.line(prussian,2,x-2,y+9,x+w+2,y+9)
  d.box(x-12,y-13,w+24,6,white,prussian,1.4)
  d.oval(x+w-5,y+39,1.85,1.85,prussian)
  for(let j=0;j<6;j++)slab(d,x-10-j*6,y+71+j*6,w+19,6,5.8,light)
  for(const left of [x-10,x+w+9]){
    for(let j=0;j<=6;j+=2)d.line(prussian,1.55,left-6*j,y+68+6*j,left-6*j,y+43+6*j)
    d.line(prussian,2,left,y+43,left-36,y+79)
  }
}
function roof(d,x,w,y,i){
  const z=i===1?y-32:y-7
  if(i===1){
    for(const c of [x,x+w])dashed(d,[4,5],()=>d.line(line,1,c,z-18,c,y+17))
    dashed(d,[5,6],()=>d.line(line,1,x+w+116,z-66,x+w+116,y-51))
  }
  slab(d,x-7,z,w+14,125,9,light)
  for(let k=0;k<6;k++)d.line(line,1,x+4+k*29,z-1,x+119+k*29,z-62)
  for(let k=0;k<2;k++){
    const xx=x+w-66+k*24,yy=z-24-k*8
    slab(d,xx,yy-27,16,9,29)
    slab(d,xx-2,yy-30,20,9,4)
  }
  d.box(x-3,z+8,w+6,6,white,prussian,2)
  for(let i=0;i<w-5;i+=13)d.box(x+i,z+14,5,6,light,prussian,1.3)
}
function plan(d) {
  field(d,d.wash(d.top,d.bottom,paper,[.54,'#ebf5f6'],paper))
  for(let i=-15;i<=15;i++){
    const c=i%4===0?line+'28':line+'14'
    d.line(c,.8,450+i*45,d.top,450+i*45,d.bottom)
    d.line(c,.8,d.left,270+i*45,d.right,270+i*45)
  }
  elevation(d,()=>{
    for(let y of [81,113,145,227,316,431,456,492]) {
      d.line(construction,1,d.left,y,d.right,y)
      if(y!==81)cross(d,94,y,8,line)
    }
    for(let x of [137,340,564,760,877]){
      d.line(construction,1,x,d.top-100,x,d.bottom+100)
      dashed(d,[7,9],()=>d.line(construction,1,x-45,455,x+243,303))
    }
    for(let i=0;i<3;i++)dimension(d,88,181+83*i,88,264+83*i)
    d.polygon([36,465,722,465,935,352,273,352],light,line,1.4)
    for(let k=0;k<18;k++)d.line(construction,1,51+k*40,464,216+k*40,377)
    d.line(prussian,2,24,465,725,465,940,351)
    d.line(prussian,1.42,24,471,725,471,940,357)
    for(const [i,[x,w,y]] of houses.entries()) {
      side(d,x+w,y,122,431-y)
      masonry(d,x,y,w,431-y)
      for(let yy of [y+13,316,403,426])d.box(x-2,yy,w+4,5,light,prussian,1)
      dimension(d,x-42,492,x+w-42,492)
    }
    for(const [i,[x,w,y]] of houses.entries())roof(d,x,w,y,i)
    casements(d,(i,...args)=>facings(d,...args))
    for(const [x,w] of houses)door(d,x+w-64,324,37)
    bay(d)
    for(let j=0;j<3;j++){
      const x=604+43*j
      d.line(prussian,1.5,x,276,x,307)
      d.line(prussian,1.5,x,279,x+43,279)
      d.line(line,.9,x,286,x+43,286)
      for(let k=0;k<7;k++)d.line(line,.9,x+k*6,287,x+k*6,306)
    }
    d.line(prussian,1.5,733,276,733,307)
    d.box(601,308,136,5,white,prussian,1.3)
    dimension(d,775,442,898,376)
    dimension(d,912,70,912,364)
    dashed(d,[6,8],()=>d.line(line,1,760,145,942,48))
  })
}
function glass(d,x,y,w,h,power){
  if(power<.002)return
  d.fade(power,()=>{
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
      const cx=i?x+w/2+1:x+4,cy=y+(j?j*h/4+1:5)
      d.box(cx,cy,x+(i+1)*w/2-cx-1,y+(j+1)*h/4-cy-1,j%2?'#eda83c':'#ffd56c')
    }
    d.oval(x+w/2,y+h/2,w*1.32,h*.94,'#ffb83d25')
  })
}
export const vacancy={
  base:plan,start:.75,still:6.24,period:13,
  film(d){
    const mark=d.sprite(197,75,-99,-38,g=>{
      g.box(-93,-30,186,60,white,stamp,3.55)
      g.box(-88,-25,176,50,null,stamp,1.4)
      text(g,'VACANCY TAX',0,8,21.25,stamp,'center','sans',760,.16)
      const rand=sequence(111)
      for(let j=0;j<260;j++)g.box(rand(-95,94),rand(-32,32),rand(.6,3.5),rand(.5,1.2),'#fffdf6be')
    })
    return(p,t)=>{
      const age=cycle(t,13),fade=1-ease(age,9.8,12.65)
      const line=travel(age,.6,2.6)
      elevation(p,()=>{
        casements(p,(i,x,y,w,h)=>{
          if(i===1&&x<428)return
          const delay=i===1?2.8+(350-y)*.009:1.8+.006*(x-130)
          const amt=clamp(fade*ease(age,delay,delay+1.37))
          glass(p,x,y,w,h,i===1?amt:((Math.floor(x)%3)?.42:.18)*amt)
        })
        bayWindows.forEach(([x,y,w,h],j)=>{
          const a=2.14+(6-j)*.59
          glass(p,x,y,w,h,fade*ease(age,a,a+1.04))
        })
        const q=windowAt(age,.16,.88,3,2.43)
        p.fade(q,()=>{
          const y=mix(428,75,ease(age,.17,4.1))
          p.line(lineColor,1.4,292,y,587,y)
          p.line(lineColor,3.2,296,y,327,y)
          cross(p,578,y,7,lineColor,1.9)
        })
      })
      p.fade(fade*ease(age,.46,.98),()=>{
        const s=1+.18*(1-ease(age,.45,1.03))-.04*windowAt(age,.93,.1,1.08,.18)
        mark(p,749,105,p.format==='narrow'?1.16*s:s,-.105)
      })
      if(line>0)p.fade(fade,()=>{
        const path=new Path2D('M659 121L534 121L468 196')
        p.c.save()
        p.c.setLineDash([259*ease(line,.24,1),360])
        p.path(path,null,stamp,1.9)
        p.c.restore()
        if(line>.96)p.oval(468,196,5,5,stamp)
      })
    }
  }
}
const lineColor='#0b7483'
