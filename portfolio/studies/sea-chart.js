import {paper,PI,tau,cos,sin,field,ease,sequence,curve,dashed,cubic,bearing,text,clockAt,cycle,travel,windowAt,cross} from './marks.js'

const deep='#174d55', land='#f5ebd2', amber='#d59b35', navy='#183c45', cream='#fff9e8', lane='#9b281d'
const course=[236,366,395,41,605,116,786,316]
function coastline(d,cx,cy,wide,high,seed,n){
  // Nested polar curves share headlands. Short wavelengths die down offshore.
  const r=sequence(seed), count=wide>100?516:96
  const samples=[]
  for(let j=0;j<count;j++){
    const a=tau*j/count
    const shelf=.984+.043*sin(9*a+seed*4)+.018*cos(12*a-3.2)+.053*cos(4*a+seed)+.044*sin(3*a)
    const inlets=.014*sin(37*a+1)+.014*cos(17*a+seed)+.011*cos(69*a+24)+.009*sin(31*a)+r(-.011,.011)
    samples.push([cos(a),sin(a),shelf,inlets])
  }
  const pen=wide>100?9:5
  for(let i=n;i>=0;i--){
    const path=new Path2D(),offset=i*pen
    const decay=Math.exp(-.26*i), step=wide<100||i<4?1:i<10?2:3
    for(let j=0;j<count;j+=step){
      const [u,v,shape,noise]=samples[j]
      const k=shape+noise*decay+.016*sin(i*.36+u*5-v*8)
      const ext=offset*(1+.18*sin(v*5+u*3))
      path.lineTo(cx+(wide*k+ext)*u,cy+(high*k+ext)*v)
    }
    path.closePath()
    const fill=i===0?land:i===1?'#e8f2e7':i===4?'#ceebe4':i===10?'#b1dcd9':null
    d.path(path,fill,i===0?deep:i<4?'#366f74b9':(i%5===0?'#30818486':'#40868f71'),i===0?2.4:i%5===0?1.48:.86)
    if(i===0&&wide>100){
      // Scaling a star-shaped coast about its own pole keeps every point on land.
      // Only the scattered hatch marks need the coastline as a mask.
      for(let j=1;j<.75*n;j++){
        d.place(cx,cy,1-j*.025,()=>{
          d.c.translate(-cx,-cy)
          d.path(path,null,amber+'65',.98)
        })
      }
      const rand=sequence(seed), lines=new Path2D()
      for(let j=0;j<1284;j++){
        const x=rand(cx-wide*1.2,cx+wide*1.2), y=rand(cy-high,cy+high)
        lines.moveTo(x,y)
        lines.lineTo(x+rand(1,9),y+rand(-5,-2))
      }
      d.clip(path,()=>d.path(lines,null,'#9888686b',.72))
    }
  }
}
function compass(d,x,y,r){
  d.place(x,y,r/116,()=>{
    for(const z of [61,70,86,97])d.oval(0,0,z,z,null,deep,z===86?1.8:.92)
    clockAt(d,[0,0],97,0,143,tau/144,9,11,5,deep)
    for(let j=0;j<16;j++) {
      const ext=j%4===0?119:j%2===0?90:63, color=j===0?lane:deep
      d.place(0,0,1,()=>{
        const s=j%2?10:18
        d.polygon([-s,-22,0,-ext,s,-22,0,0],cream,color,1.35)
        d.polygon([0,-ext,0,0,s,-22],color)
      },j*PI/8)
    }
    d.oval(0,0,18,18,cream,deep,1.9)
    d.oval(0,0,12,12,amber,deep,1.2)
    d.oval(0,0,4,4,lane)
  })
}
function grain(d,x,y,s,a){
  d.place(x,y,s,()=>{
    d.path('M0 32Q4 -12 0 -87',null,deep,3.4)
    for(const sign of [-1,1]){
      for(let j=0;j<7;j++){
        const yr=-11-j*12
        d.path('M2 '+yr+'q'+(sign*17)+' -2 '+(21*sign)+' -22q'+(-sign*22)+' 3 '+(-sign*21)+' 22Z',j%2?amber:'#edc261',navy,1.5)
        d.line(deep,1.25,sign*20,yr-21,sign*24,yr-35)
      }
    }
    d.oval(1,-101,6.5,14,amber,navy,1.4)
  },a)
}
function market(d,x,y){
  d.place(x,y,1,()=>{
    d.oval(0,2,92,85,'#f8f0d7c5')
    d.box(-73,43,146,8,deep)
    for(const x of [-60,53]){
      d.box(x,-33,8,77,cream,deep,2)
      d.box(x,-33,3,77,deep)
    }
    d.box(-55,-49,110,59,deep)
    for(let i=0;i<19;i++){
      const x=(i%7)*14-42
      d.oval(x,-2-7*Math.floor(i/7),9,7,i%3?amber:'#9cba80',deep,1.6)
    }
    d.box(-65,1,130,40,cream,deep,2.8)
    for(let i=0;i<12;i++)d.line(deep,1.02,-61+11*i,2,-61+11*i,40)
    d.box(-70,1,140,6,amber,deep,1.8)
    d.box(-63,33,126,5,amber,deep,1.5)
    for(let k=0;k<7;k++){
      const x=(k-3)*21
      d.polygon([x-10.5,-28,(k-3.5)*16,-69,(k-2.5)*16,-69,x+10.5,-28],k%2?cream:lane,deep,1.4)
      d.path('M'+(x-10.5)+' -28h21v7a10.5 10.5 0 0 1 -21 0Z',k%2?cream:lane,deep,1.5)
    }
  })
}
const compassXY=[542,411]
function sea(d){
  field(d,d.wash(d.top,d.bottom,paper,[.42,'#a3cdce'],[.57,'#9ec9c9'],'#d1e9e5'))
  d.c.lineCap='butt'
  const [rx,ry]=compassXY
  // Sounding contours and rhumb lines are illustrative. There are no coordinates or scale.
  coastline(d,-255,330,504,620,10,28)
  coastline(d,1348,332,558,686,3,20)
  coastline(d,318,72,41,22,2,5)
  coastline(d,360,98,12,8,4,2)
  coastline(d,708,508,22,39,4,5)
  coastline(d,666,542,11,9,4,3)
  for(let i=-16;i<=20;i++){
    const y=92*i+4, x=98*i+40
    d.path('M'+(x-27)+' -490q64 804 0 1610',null,deep+'4b',1.02)
    d.path('M-980 '+(y-100)+'q1450 230 2700 54',null,deep+'4b',1.02)
  }
  for(let i=0;i<16;i++) {
    const a=i*PI/8
    d.line(deep+'44',1,rx,ry,rx+cos(a)*1810,ry+sin(a)*1810)
  }
  const rnd=sequence(7745)
  for(let i=0;i<540;i++){
    const x=rnd(d.left,d.right),y=rnd(d.top,d.bottom)
    if(i%25===0)cross(d,x,y,3,deep+'72')
    else d.line(deep+'49',1,x,y,x+rnd(1,4),y-rnd(.3,1.2))
  }
  compass(d,rx,ry,103)
  for(const [i,alpha] of [-.42,.08,.46].entries())grain(d,176+i*19,302,1.06,alpha)
  market(d,847,274)
  curve(d,course,cream,6.8)
  dashed(d,[8,9],()=>curve(d,course,lane,2.8))
  for(const [x,y] of [[236,366],[786,316]]){
    d.oval(x,y,10,10,cream,lane,2.5)
    d.oval(x,y,5,5,lane)
  }
  d.fibers(979)
}
function carrier(d) {
  d.path('M-75 -15Q-61 -26 -37 -25H43Q63 -24 91 -1Q69 25 43 25H-37Q-62 26 -75 15Z',deep)
  d.path('M-69 -14Q-63 -20 -39 -20H40Q58 -19 82 0Q58 19 40 20H-40Q-63 20 -69 14Z',cream)
  d.box(-65,-16,118,32,lane)
  for(let k=0;k<3;k++){
    d.box(-33+26*k,-14,24,28,amber,deep,1.6)
    for(let i=0;i<4;i++)d.line(cream,1,-29+26*k+5*i,-12,-29+26*k+5*i,11)
  }
  d.box(-59,-24,20,48,cream,navy,2)
  d.box(-57,-15,11,30,deep)
  d.oval(-50,0,6,6,navy,cream,2)
  d.line(deep,2,55,0,75,0)
  d.oval(60,0,6,6,cream,deep,2)
}
function imprint(d,label,x,y,size){
  d.place(x,y,1,()=>{
    const c=d.c
    c.textAlign='center'
    c.font='600 '+size+'px "Source Sans 3",Palatino,serif'
    c.strokeStyle=land;c.lineWidth=9;c.strokeText(label,0,0)
    c.fillStyle=navy;c.fillText(label,0,0)
  })
}
export const foodaid={
  base:sea,start:3.78,still:6,period:14.2,
  film(d){
    const vessel=d.sprite(180,61,-81,-31,carrier)
    return (p,t)=>{
      const a=cycle(t,14.2), u=.096+.805*(.51*ease(a,1,12.9)+.49*travel(a,1,12.9))
      const point=cubic(course,u)
      const pulse=windowAt(a,.2,.82,12.11,1.98)
      p.fade(pulse,()=>{
        curve(p,course,lane,3.25,0,u)
        p.place(...point,1,()=>{
          for(const side of [1,-1]){
            for(let j=0;j<4;j++){
              const x=-6-20*j-12*sin(2.9*t+j), y=side*(22+j*6)
              p.line('#fffdf0ad',3.7,x,y,x-9,y+side*1.3,x-55,y+side*12)
            }
          }
          vessel(p,0,0,1)
        },bearing(course,u))
      })
      for(const [x,y,delay] of [[236,366,0],[786,316,10.4]]) {
        const f=cycle((a-delay)/2.4)
        p.fade(windowAt(a,delay,.1,delay+2.7,.8)*sin(PI*f),()=>p.oval(x,y,11+f*22,11+f*22,null,lane,2))
      }
      text(p,'N',compassXY[0],compassXY[1]-112,24,lane,'center','serif',700)
      const size=p.format==='narrow'?27:24
      imprint(p,'U.S. grain',184,408,size)
      imprint(p,'Local market',839,368,size)
    }
  }
}
