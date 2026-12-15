import {field,PI,tau,cos,sin,mesh,sequence,travel,cycle,ease,windowAt,text,mix,cubic,curve} from './marks.js'

const carbon='#242320', riso='#bd3032', blue='#126870', orange='#db9730', white='#fffaf0', hi='#f5c442'
function wash(d){
  field(d,d.wash(d.top,d.bottom,'#fcfcfa',[.5,'#f8efe6'],'#fcfcfa'))
  d.place(680,299,1,()=>{
    d.oval(0,0,240,241,'#f5ded0')
    d.clip(null,()=>mesh(d,-246,-247,497,498,6.8,1.6,riso+'93',3.4))
  },-.26,1)
  d.path('M80 388L815 111L850 209L109 539Z','#eeb74636')
  d.fibers(804)
}
function paragraph(d,x,y,w,n,r,ink){
  for(let j=0;j<n;j++){
    const end=x+(j===n-1?r(.35,.9):1)*w
    for(let xx=x;xx<end-2;){
      const length=Math.min(end-xx,r(8,35))
      d.box(xx,y+j*7.1,length,r(2,3.9),ink)
      xx+=length+r(1,3)
    }
  }
}
function newspaper(d){
  const rnd=sequence(602)
  d.c.lineCap='butt'
  d.box(-149,-208,333,445,carbon+'29')
  d.box(-156,-216,333,445,'#db5749')
  d.box(-164,-222,331,441,white,carbon,1.5)
  mesh(d,-161,-220,323,436,6.4,.82,carbon+'26',3.2)
  d.box(-145,-204,292,4,carbon)
  d.box(-145,-196,292,1.4,carbon)
  text(d,'Policy',1,-112,99,riso+'98','center','serif',710,-1.95)
  text(d,'Policy',-1,-114,99,carbon,'center','serif',710,-1.95)
  d.box(-144,-83,292,5,carbon)
  d.box(-144,-74,292,1.5,carbon)
  d.box(-145,-57,83,98,blue)
  text(d,'§',-101,16,87,white,'center','serif',630)
  paragraph(d,-51,-56,196,5,rnd,carbon)
  paragraph(d,-51,-13,196,8,rnd,carbon+'eb')
  d.box(-145,55,293,1.7,carbon)
  for(let i=0;i<3;i++){
    const x=-145+i*101
    d.box(x,69,78,7,carbon)
    for(let j=0;j<2;j++)paragraph(d,x,84+j*56,91,7,rnd,carbon+'d6')
    if(i<2)d.line(carbon,1,x+95,69,x+95,191)
  }
  d.box(-144,197,292,2,carbon)
  for(let j=0;j<1148;j++)d.box(rnd(-160,163),rnd(-218,220),rnd(.5,3),rnd(.55,1.6),j%2?carbon+'1d':white+'7a')
}
const face='M-83 107 C-80 88 -49 84 -32 62 L-30 45 Q-49 50 -54 39 L-54 35 L-59 29 L-56 23 Q-65 19 -58 13 L-58 8 L-72 5 Q-74 3 -67 -6 L-53 -30 C-54 -69 -28 -92 10 -89 C54 -88 79 -58 68 -19 C64 9 40 19 42 56 C44 79 82 82 90 107Z'
function silhouette(d,col,j){
  const p=new Path2D(face)
  d.path(p,col)
  if(j===0){
    d.oval(57,-52,32,28,col)
    d.oval(-2,-80,42,19,col)
    d.path('M-51 -37 Q-56 -77 -26 -83 C24 -82 49 -67 68 -32L62 -66Q36 -106 -9 -98Q-57 -92 -51 -37Z',col)
  }else if(j===1) {
    d.path('M-51 -48 C-72 -82 -11 -116 26 -95 C71 -108 81 -63 72 -27 Q53 11 77 55 L42 65 L9 -33Z',col)
    for(let i=0;i<11;i++)d.oval(13+52*cos(.31*i),-44-44*sin(.31*i),14,19,col)
  }else{
    d.path('M-52 -44Q-54 -89 -20 -96 C32 -114 75 -86 70 -36L52 13L41 64L25 -12Q-37 -32 -52 -44Z',col)
    d.oval(66,-54,26,26,col)
  }
  d.c.save()
  d.c.clip(p)
  d.path('M-54 -28L71 -90V95L-80 111Z',carbon+'11')
  mesh(d,-74,-88,161,196,5,1.1,white+'53',2.5)
  d.c.restore()
  d.line(white+'bb',1.7,-52,-26,-42,-27,-40,-24)
}
function brief(d){
  d.box(-147,-68,307,149,'#29242133')
  d.box(-155,-74,308,147,white,carbon,1.9)
  d.box(-145,-67,287,5,riso)
  d.box(-132,-42,181,19,hi)
  d.box(-133,-43,102,20,'#f4bc3e')
  text(d,'What changes?',-133,-9,38,carbon,'left','serif',700,-.9)
  d.box(-128,8,251,4.5,blue)
  d.box(-128,22,210,4.5,blue)
  d.box(-128,36,97,4.5,blue)
  d.box(-128,52,251,1.7,riso)
}
const readers=[[545,421,1.02,riso],[700,398,1.11,blue],[838,412,.98,orange]]
export const information={
  start:1.35,still:7.55,period:12.5,base:wash,
  film(d){
    const page=d.sprite(369,472,-172,-229,newspaper)
    const card=d.sprite(340,177,-170,-88,brief)
    const screen=d.sprite(60,150,90,-71,q=>mesh(q,94,-68,49,142,6,1.27,white+'b6',3))
    const profiles=readers.map(([, , ,col],j)=>d.sprite(210,239,-97,-123,p=>silhouette(p,col,j)))
    return (p,t)=>{
      const a=cycle(t,12.5)
      const take=ease(a,.72,3.46),returning=ease(a,10.65,12.5)
      const present=take*(1-returning)
      const band=windowAt(a,0,.81,10.68,1.8)
      p.place(282,299,1,()=>{
        page(p,0,0)
        p.fade(band,()=>{
          p.c.globalCompositeOperation='multiply'
          p.box(-55,-19,206*ease(a,0,.7),23,hi)
          p.box(-55,5,159*ease(a,.41,1.15),21,hi)
          p.c.globalCompositeOperation='source-over'
        })
      },-.109)
      for(let j=0;j<3;j++){
        const [x,y]=readers[j]
        const hand=travel(a,2.55+.48*j,6.43+.48*j)
        const peel=windowAt(hand,0,.18,.76,.24)*(1-returning)
        const path=[565,229,559+108*j,211-52*j,x+22,274,x+9,y-37]
        p.fade(.36*present,()=>curve(p,path,carbon,1.9))
        p.fade(peel,()=>{
          const [u,v]=cubic(path,ease(hand))
          const scale=.66-.33*hand
          p.place(u,v,scale,()=>{
            p.box(-98,-47,205,102,white,carbon,2.6)
            p.box(-78,-28,138,11,hi)
            for(let i=0;i<3;i++)p.box(-78,-7+15*i,158-i*18,6,blue)
          },(.41*j-.32)*sin(hand*PI))
        })
      }
      // Move sideways before lifting so the masthead remains readable.
      // Set the question only once its paper has covered the source text.
      const lift=ease(present,.5,1), open=ease(present,0,.24)
      p.fade(windowAt(a,.72,.26,12.19,.31),()=>{
        const x=mix(332,591,ease(present,0,.86)), y=mix(295,191,lift)
        const angle=mix(-.109,.055,present)
        for(let i=2;i>=1;i--)p.place(x+14*i*lift,y-11*i*lift,.67+.33*present,()=>{
          p.box(-151,-70,298,148,i===2?riso:blue)
          screen(p,0,0)
        },angle+.13*i*lift, .27+.4*open+.33*present)
        p.place(x,y,.66+.34*present,()=>{
          p.box(-155,-74,308,147,white)
          p.fade(1-open,()=>{
            p.box(-145,-66,282,59,hi)
            p.box(-145,5,206,58,hi)
          })
          p.fade(ease(open,.23,1),()=>card(p,0,0))
        },angle,.29+.37*open+.34*present)
      })
      for(const [j,[x,y,scale]] of readers.entries()){
        const f=windowAt(a,4.72+j*.53,1.17,10.5,1.93)
        p.place(x,y,scale,()=>{
          profiles[j](p,0,0)
          p.c.save()
          p.c.clip(new Path2D(face))
          // Separate oscillations have no common numerical scale or endpoint.
          for(let i=0;i<4;i++){
            p.c.beginPath()
            for(let q=0;q<=104;q+=2){
              const theta=q/104
              const amp=(4+f*(11+6*j))*sin(PI*theta)**.92
              const yy=-26+(i-1.5)*4.4+amp*sin(theta*tau*(1.46+.25*j)+.41*i-t*1.4-f*1.5+j)
              p.c.lineTo(q-43,yy)
            }
            p.finish(null,white,i===1?2.35:1.2)
          }
          p.c.restore()
        })
      }
    }
  }
}
