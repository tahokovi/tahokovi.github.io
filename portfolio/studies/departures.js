import {Press,field,paper,ease,cos,sin,PI,cycle,cubic,bearing,curve,dashed,travel,windowAt,sequence} from './marks.js'

const salt='#fff8dd', sulfur='#f7b532', saffron='#ed9236', citrus='#ef6c45', coral='#cf3930',
  shade='#133f40', palm='#076054', blue='#17888e', surf='#73cec0', sand='#f3cf85',
  deck='#fef0c5', dusk='#733637'
const beaches=[
  ['M-2000 267L290 267C830 274 932 400 610 514C399 590 631 690 897 717Q1202 778 1500 1010V2000H-2000Z',surf],
  ['M-2000 264L249 264C831 276 884 387 563 495C349 569 550 686 823 718Q1232 823 1500 1120V2000H-2000Z',salt],
  ['M-2000 263L250 263C792 279 865 392 502 491C247 562 571 716 778 747Q1172 806 1500 1180V2000H-2000Z',sand],
  ['M-2000 263L227 263C580 274 695 355 544 418C431 462 214 525 383 678L515 760L1300 1600H-2000Z','#f2a854']
]
function house(d,x,y,s,col){
  d.place(x,y,s,()=>{
    d.polygon([-66,0,38,0,72,13,-43,13],'#763c292f')
    d.polygon([-50,0,-50,-51,-10,-85,24,-51,24,0],salt)
    d.polygon([24,0,24,-51,61,-51,61,0],col===shade?blue:saffron)
    d.box(-40,-43,22,19,blue)
    d.box(-36,-41,4,15,shade)
    d.box(-7,-30,18,30,col)
    d.box(35,-42,17,19,shade)
    d.polygon([-63,-49,-12,-94,28,-49,18,-49,-12,-82,-52,-49],shade)
    d.polygon([-12,-94,34,-94,72,-49,28,-49],col)
    d.box(-35,-21,12,3,shade)
    d.box(-39,-19,20,5,col)
    d.box(20,-105,8,24,dusk)
    d.box(18,-108,12,5,shade)
  })
}
// A parcel is a single cut piece. When the color lifts, the vacant outline stays.
const lots=[
  {x:487,y:350,s:.72,hue:coral,delay:0,via:[490,310,555,123,751,137,1102,34]},
  {x:513,y:443,s:.92,hue:'#ed5937',delay:2.6,via:[526,402,694,305,800,231,1116,285]},
  {x:317,y:475,s:1.03,hue:shade,delay:5.3,via:[309,406,414,213,693,24,1126,165]}
]
function palmTree(d,x,y,s,lean){
  d.place(x,y,s,()=>{
    d.path('M-14 0Q-24 -111 12 -233L21 -235Q-8 -133 10 0Z',shade)
    for(let i=0;i<8;i++){
      const a=i*PI/4-.14
      const span= i===3||i===4?122:106
      d.place(15,-230,span/112,()=>{
        d.path('M0 0Q38 -57 112 -14Q85 -20 72 -9L66 -15L64 -7L39 1L32 -5L31 3L0 4Z',i%3?shade:palm)
      },a,.85)
    }
    d.oval(4,-212,8,9,shade);d.oval(24,-210,8,9,shade)
  },lean)
}
function cactus(d,x,y,s){
  d.place(x,y,s,()=>{
    for(let j=0;j<6;j++)d.place(0,0,1,()=>d.path('M0 0Q-23 -46 3 -73 Q20 -40 0 0',j%2?palm:shade),-1.3+.47*j)
  })
}
function staticCoast(d){
  const {left:l,right:r,bottom:b}=d
  d.c.lineJoin='miter'
  field(d,d.wash(-280,300,paper,[.62,'#fff6d9'],'#ffe5a9'))
  d.oval(316,167,153,153,sulfur)
  d.clip(null,()=>{
    d.polygon([65,248,570,118,570,306,65,330],'#ffa033')
    d.path('M50 196L322 196L500 223L470 294H140Z',saffron)
  })
  for(const [x,y,w] of [[107,53,153],[456,92,232],[252,117,116],[761,141,194],[-5,185,118]]){
    d.path('M'+x+' '+y+'l'+w*.32+' -5h'+w*.52+'l'+w*.16+' 5Z',paper)
    d.line(paper,2,x-18,y+7,x+w*.63,y+7)
  }
  d.polygon([333,261,488,198,594,252,711,221,782,247,829,238,902,260,284,266],'#e58754')
  d.polygon([356,257,432,224,491,253,532,229,622,262],shade)
  d.box(l,256,r-l,b+75,d.wash(255,680,'#54bcb6',blue,'#086a70'))
  d.box(l,255,r-l,4,salt)
  d.path('M-1300 245L-58 137L71 188L183 159L332 228L501 246L542 268H-1300Z','#247c6c')
  d.path('M-1300 167L-14 178L138 230L281 243L373 272H-1300Z',palm)
  d.path('M772 250L872 198L971 205L1193 112L1500 230V285L960 286Z','#3d9d91')
  d.path('M862 281L1075 211L1524 254V327Z','#0d6f70')
  const rand=sequence(3355)
  for(let i=0;i<125;i++){
    let x=rand(331,r+80),y=rand(259,b+50)
    d.line(i%4?deck+'65':deck+'ab',rand(1,4),x,y,x+rand(12,95),y)
  }
  for(const [path,col] of beaches)d.path(path,col)
  d.path('M-2000 207L201 256L374 268L543 326L414 395L398 468L320 554L474 721H-2000Z',deck)
  d.path('M-2000 203L330 278L505 336L330 354L154 443L-2000 463Z','#f4cd7d')
  d.path('M-2000 482L45 391L297 389L449 430L276 533L135 568L-2000 665Z',sand)
  d.path('M-2000 515L255 341L515 368L472 392L232 363L-2000 630Z',salt)
  d.path('M-2000 665Q-15 421 347 470L416 491Q174 515 -168 772H-2000Z',salt)
  for(const [x,y,s,a] of [[412,288,.36,-.35],[91,298,.59,.24],[582,359,.28,.25]])palmTree(d,x,y,s,a)
  for(const [x,y,s,col] of [[260,292,.49,shade],[318,298,.56,citrus],[386,306,.56,coral],[96,352,.96,saffron],
       [222,345,.66,coral],[308,342,.69,palm],[396,347,.78,citrus],[179,412,.93,shade],
       [319,401,.84,saffron],[409,426,.93,coral],[212,471,1.1,citrus],[57,494,1.06,coral]]){
    house(d,x,y,s,col)
  }
  for(const lot of lots){
    const {x,y,s}=lot
    d.place(x,y,s,()=>{
      const shape='M-59 -4 L-59 -46L-68 -46L-12 -98L38 -98L76 -46L65 -46L65 0L-59 0Z'
      d.path(shape,'#fff4d1bb')
      dashed(d,[6,6],()=>d.path(shape,null,'#b86b47',2.5))
    })
  }
  palmTree(d,123,465,1.32,.15)
  d.path('M-2000 416L67 488L258 508L353 576L594 872L1387 1600H-2000Z','#125448')
  d.path('M-2000 536L101 463L196 511L290 536L660 1020L981 1600H-2000Z',shade)
  for(const [x,y,s] of [[266,510,.7],[171,486,1.2],[101,501,1.4],[313,563,.84],[228,554,1.2],[411,454,.37],[379,362,.29]])cactus(d,x,y,s)
}
function airplane(d,x,y,angle,s,hue){
  d.place(x,y,s,()=>{
    d.polygon([-70,-36,60,0,-59,38,-32,3],'#5d312222')
    d.polygon([-65,-42,67,0,-29,-6],hue)
    d.polygon([-29,-6,67,0,-18,32],shade)
    d.polygon([-27,5,67,0,-19,33],'#752229')
    d.polygon([-55,33,67,0,-26,3],hue)
    d.polygon([-65,-42,67,0,-26,-7],hue===shade?blue:'#fc9263')
    d.line(salt,1.6,-27,3,65,.5)
  },angle)
}
export const population={
  base:staticCoast,start:2.7,still:5.62,period:13.4,
  film(){
    return function paint(d,t,{lifted}={}){
      for(let i=0;i<9;i++){
        const x=760+(i%4)*58+42*cos(i+1.2*t), y=316+i*33+2*sin(t*1.4+i)
        const f=.51+.4*sin(i*1.3+1.9*t)
        d.fade(f,()=>d.path('M'+x+' '+y+'q18 -8 29 0q17 -7 29 0',null,salt,2.75))
      }
      const film=d.c.canvas
      film.departure=null
      for(const {x,y,s,hue,delay,via} of lots) {
        const age=cycle(t-delay,13.4)
        const stretch=1-windowAt(age,.16,1.14,8.6,2.1)
        d.fade(.15+.85*stretch,()=>house(d,x,y-(1-stretch)*3,s,hue))
        const u=travel(age,.58,7.83), head=u*u*(1.65-.65*u)
        if(!u||u>=1)continue
        const amt=windowAt(age,.58,.58,6.21,1.62)
        const p=cubic(via,head)
        d.fade(amt,()=>{
          curve(d,via,salt,6,0,head)
          dashed(d,[11,10],()=>curve(d,via,hue===shade?shade:coral,3.6,0,head),-t*17)
          const angle=bearing(via,head),scale=(.36+.8*ease(u,0,.7))*ease(u,0,.16)
          if(lifted!==via)airplane(d,...p,angle,scale,hue)
          if(!lifted&&amt>.5&&p[0]<960&&!film.departure){
            const m=d.c.getTransform()
            film.departure={x:(p[0]*m.a+m.e)/film.width,y:(p[1]*m.d+m.f)/film.height,
              angle,scale:scale*m.a/film.width,draw(){
                // Repaint the film without the departing plane. Its trail stays behind.
                d.c.save()
                d.c.resetTransform()
                d.c.clearRect(0,0,film.width,film.height)
                d.c.restore()
                paint(d,t,{lifted:via})
                const page=document.createElement('canvas')
                page.width=288
                page.height=192
                const ctx=page.getContext('2d')
                ctx.scale(2,2)
                airplane(new Press(ctx),72,48,0,1,hue)
                return page
              }}
          }
        })
      }
    }
  }
}
