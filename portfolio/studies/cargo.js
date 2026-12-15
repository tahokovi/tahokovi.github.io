import {field,cycle,travel,ease,mix,PI,cos,sin,text,dashed,cross} from './marks.js'

const iron='#212e32', steel='#536267', zinc='#acb7b6', cream='#f8f7ef',
  signal='#c4361b', dark='#7d241a', sun='#eeb63d', sea='#85bcb9', line='#abb6b2'
function hazard(d,x,y,w,h){
  d.box(x,y,w,h,sun)
  d.c.save(); d.c.beginPath();d.c.rect(x,y,w,h);d.c.clip()
  for(let i=-15;i<w;i+=15)d.polygon([x+i,y+h,x+i+7,y+h,x+i+7+h,y,x+i+h,y],iron)
  d.c.restore()
}
function crate(d,col=signal){
  d.box(-46,-46,92,46,col,iron,1.7)
  d.box(-42,-42,84,38,null,dark,1.26)
  for(let i=0;i<12;i++){
    const x=-37+i*6.55
    d.box(x,-40,2,34,'#271d174e')
    d.box(x+2,-40,1.2,34,'#fff7dc68')
  }
  d.box(-35,-36,19,8,cream)
  d.box(22,-13,14,5,sun)
  for(const x of [-43,43])for(const y of [-43,-3])d.box(x-2,y-2,4,4,iron)
}
function wheel(d,x,y,c) {
  d.oval(x,y,10,10,iron,cream,1)
  d.oval(x,y,5,5,zinc)
  d.oval(x,y,3,3,iron)
  d.line(cream,1.4,x+7*cos(c),y+7*sin(c),x+4*cos(c),y+4*sin(c))
}
function chassis(d,x,y) {
  d.place(x,y,1,()=>{
    d.box(-52,0,133,11,iron)
    d.box(-9,11,35,10,steel)
    d.box(-4,12,25,6,zinc)
    for(let j=0;j<9;j++)d.box(-49+12*j,2,5,3,sun)
    d.polygon([53,3,53,-35,76,-35,88,-15,88,8,53,8],cream,iron,2)
    d.polygon([62,-30,74,-30,83,-15,62,-15],iron)
    d.box(55,-10,31,6,steel)
    d.box(77,0,10,4,sun)
    d.box(56,-27,3,9,iron)
    d.box(81,6,12,5,iron)
    for(const u of [-41,-20,45,69])wheel(d,u,18,x*.1)
  })
}
function ship(d){
  d.polygon([-111,321,121,321,103,363,-89,363],iron)
  d.polygon([-100,345,111,345,103,363,-89,363],dark)
  d.box(-110,319,231,5,cream)
  d.line(iron,2.4,-111,318,120,318)
  d.line(cream,1.6,-74,342,86,342)
  for(let i=0;i<9;i++)d.oval(-67+i*11,333,1.55,1.55,cream)
  d.oval(98,331,3.1,3.1,cream)
  d.box(-98,280,42,37,cream,iron,1.8)
  d.box(-102,264,47,16,iron)
  d.box(-108,259,58,5,cream,iron,1.4)
  d.box(-101,284,46,5,iron)
  d.box(-100,298,45,4,iron)
  d.box(-106,256,50,4,iron)
  d.box(-98,245,11,12,signal)
  d.line(iron,1.8,-76,258,-76,232)
  d.line(iron,1.65,-84,240,-67,240)
  for(let i=0;i<5;i++)d.box(-99+i*9,267,5,6,sea)
  for(let j=0;j<2;j++)d.place(73,316-23*j,.48,()=>crate(d,j?sun:zinc))
  d.line(iron,2,-46,315,46,315)
}
function truss(d,x,y,w,h){
  d.box(x,y,w,h,cream,iron,2)
  d.box(x,y,w,4,iron)
  d.box(x,y+h-4,w,4,iron)
  const n=Math.round(w/19)
  for(let i=0;i<n;i++) {
    const x0=x+i*w/n
    d.line(iron,2,x0,y+(i%2?h-2:2),x0+w/n,y+(i%2?2:h-2))
    if(i%2===0)d.line(steel,1,x0,y+3,x0,y+h-3)
  }
}
function quay(d,x,r){
  d.box(x,345,r-x,59,'#ccd1c7')
  d.box(x,344,r-x,8,iron)
  d.box(x,369,r-x,3,steel)
  for(let i=x;i<r-18;i+=60){
    d.box(i+8,353,15,47,steel)
    d.box(i+8,353,4,47,iron)
    d.line(zinc,4,i+25,358,i+52,393)
    d.line(zinc,4,i+25,393,i+52,358)
  }
  d.box(x,397,r-x,7,iron)
}
function frame(d){
  field(d,'#f7f6ef')
  d.c.lineCap='butt'
  for(let y=61;y<545;y+=20){
    d.line('#4f606013',.81,d.left,y,d.right,y)
  }
  for(let x=145;x<d.right;x+=86){
    d.line(line+'61',.95,x,d.top,x,d.bottom)
    cross(d,x,121,4.6,zinc)
    cross(d,x,524,4.6,zinc)
  }
  // Two independent bridge cranes share the same vertical loading clearance.
  for(let j=0;j<3;j++) {
    for(let i=0;i<4-j;i++)d.place(46-i*67,342-j*34,.70,()=>crate(d,[zinc,steel,cream][(i+j)%3]))
    for(let i=0;i<3;i++)d.place(977+i*66,342-j*34,.70,()=>crate(d,[steel,cream,zinc][(i+j)%3]))
  }
  d.box(312,354,479,49,sea+'99')
  for(let i=0;i<5;i++){
    for(let j=0;j<14;j++)d.line(cream,2.1,316+j*34-11*(i%2),360+8*i,335+j*34-11*(i%2),360+8*i)
  }
  quay(d,d.left,342);quay(d,786,d.right)
  hazard(d,309,354,33,10);hazard(d,786,354,35,10)
  for(let i=0;i<2;i++){
    const x=i?854:274,y=i?33:14
    d.place(x,y,i?-1:1,()=>{
      d.polygon([-39,119,-6,18,6,18,29,119,15,119,-1,46,-23,119],steel)
      d.line(iron,3,-40,117,-6,18,6,18,30,117)
      d.box(-9,13,18,18,iron)
      d.box(-5,10,10,3,signal)
      d.line(iron,2.4,0,24,242,111)
      d.line(iron,2.4,0,24,-141,111)
      d.line(iron,1.6,0,24,164,113)
      d.line(iron,1.6,0,24,-75,113)
      d.line(steel,1.8,3,30,236,112)
      d.box(-58,123,18,213-y,steel,iron,2)
      for(let j=0;j<17;j++)d.box(-55,128+j*11,10,4,zinc)
      d.polygon([-55,142,-41,139,34,320-y,18,321-y],iron)
      d.box(-68,318-y,113,20,steel,iron,2)
      for(let u of [-61,-46,22,37])d.oval(u,338-y,6,6,iron)
      d.box(-141,93,66,26,steel,iron,2)
      for(let j=0;j<3;j++)d.box(-134+j*19,99,13,12,cream)
      truss(d,-145,109,392,24)
      d.box(-106,133,44,34,cream,iron,2.8)
      d.box(-100,136,34,14,sea,iron,1.7)
      d.box(-85,136,4,16,iron)
      d.box(-103,157,38,6,sun)
    },0,1)
  }
  // Front elevations of two piers. Not a price axis.
  d.line(iron,1.8,d.left,403,d.right,403)
  for(let i=0;i<4;i++){
    const x=133+i*194,y=490-i*16
    d.box(x,y,184,13,cream,steel,1.8)
    if(i<3)d.line(iron,1.5,x+184,y+6,x+189,y+6,x+189,y-9,x+194,y-9)
    for(let j=0;j<9;j++)d.line(zinc,1.2,x+12+20*j,y+14,x+12+20*j,y+21)
  }
  dashed(d,[4,4],()=>d.line(steel,1.1,390,119,390,68,695,68,695,130))
}
function hoist(d,x,y,h){
  const top=h+133
  d.box(x-19,top-26,38,31,iron)
  d.box(x-16,top-21,32,18,sun)
  d.line(iron,2,x-18,top,x-40,y)
  d.line(iron,1.3,x-11,top,x-30,y)
  d.line(iron,2,x+18,top,x+40,y)
  d.line(iron,1.3,x+11,top,x+30,y)
  d.box(x-48,y-12,96,12,iron)
  hazard(d,x-45,y-10,90,7)
}
function cargo(d,x,y){
  d.place(x,y,1,()=>crate(d))
}
export const aidcosts={
  start:1.17,still:5.38,period:20,
  base:frame,
  film(d){
    const boat=d.sprite(247,151,-118,222,ship)
    return(p,t)=>{
      const a=cycle(t,20)*1.14
      const easing=(s,e)=>ease(a,s,e)
      const approach=mix(-220,244,easing(0,2.01))
      const put=easing(5.03,6.84)
      const sail=easing(9.62,12.6)
      const take=easing(14.78,16.38)
      const leave=mix(856,Math.max(1270,d.right+78),easing(18.6,21.1))
      const center=mix(465,650,sail)
      const fromY=316-99*easing(3.32,4.97)+98*easing(6.92,8.11)
      const toY=315-93*easing(13.52,14.74)+94*easing(16.47,17.65)
      const leftHeight=182+88*easing(1.96,3.12)-99*easing(3.32,4.97)+98*easing(6.92,8.11)-87*easing(8.34,9.37)
      const rightHeight=196+73*easing(12.47,13.47)-93*easing(13.52,14.74)+94*easing(16.47,17.65)-74*easing(17.88,18.56)
      const lst=244+221*put-221*easing(9.73,12.17)
      const rst=650+206*take-206*easing(18.82,21.46)
      hoist(p,lst,leftHeight,14)
      hoist(p,rst,rightHeight,33)
      const afloat=1-easing(18.94,21.2)
      if(a>21.2)p.fade(easing(21.2,22.8),()=>boat(p,465,0))
      else p.fade(afloat,()=>boat(p,center,0))
      if(a<9)p.fade(easing(0,.54)*(1-easing(6.5,8.15)),()=>chassis(p,approach-548*easing(5.45,8.22),316))
      p.fade(a<21.2?1:easing(21.2,22.8),()=>chassis(p,a<21.2?leave:856,316))
      if(a<3.32)p.fade(easing(0,.54),()=>cargo(p,approach,316))
      else if(a<8.11)cargo(p,lst,fromY)
      else if(a<13.52)cargo(p,center,315)
      else if(a<17.65)cargo(p,rst,toY)
      else cargo(p,leave,316)
      if(a>9.62&&a<12.6){
        for(let j=0;j<5;j++)p.line(cream,2.7,center-89-4*j,362+j*6,center-89-56*sin(PI*sail),362+6*j)
      }
      for(let i=0;i<4;i++){
        const x=133+i*194, y=490-i*16
        const start=[0,2.02,9.61,13.52][i],end=[2.02,9.61,13.52,21.7][i]
        const u=travel(a,start,end)
        const active=a>=start&&a<end
        p.fade(1-easing(21.81,22.8),()=>{
          p.box(x+1.6,y+1.6,181*u,9.8,active?signal:iron)
          if(active)p.box(x+182*u-2,y-3.2,5,19.4,signal)
        })
        text(p,['Inland','Port','Ocean','Delivery'][i],x+92,y-12,p.format==='narrow'?28:24,active?dark:iron,'center','sans',635)
      }
      p.box(434,48,216,33,'#f7f6ef')
      text(p,'Cost per ton?',542,76,p.format==='narrow'?30:28,iron,'center','sans',620)
    }
  }
}
