import {field,mesh,cos,sin,PI,ease,cycle,clamp,curve,cubic,travel,text,dashed,windowAt} from './marks.js'
const navy='#192c38', scarlet='#b42c29', penny='#edba53', form='#fff8e9', slate='#466371'
const rows=[
  'AK .. .. .. .. .. .. .. .. .. .. ME',
  '.. .. .. .. .. .. .. .. .. VT NH ..',
  'WA ID MT ND MN WI .. MI NY MA RI ..',
  'OR NV WY SD IA IL IN OH PA NJ CT ..',
  'CA UT CO NE MO KY WV VA MD DE .. ..',
  '.. AZ NM KS AR TN .. NC SC .. .. ..',
  '.. .. .. OK LA MS AL GA .. .. .. ..',
  'HI .. .. TX .. .. .. .. FL .. .. ..'
]
const tiles=rows.flatMap((row,j)=>row.split(' ').flatMap((name,i)=>name==='..'?[]:[
  {name,x:122+37*i,y:214+37*j,j,i}
]))
function star(d,x,y,r,c) {
  const coords=[]
  for(let i=0;i<10;i++){
    const a=PI*.2*i-PI/2,v=i%2?r*.44:r
    coords.push(x+v*cos(a),y+v*sin(a))
  }
  d.polygon(coords,c)
}
function ledger(d){
  field(d,'#faf6ee')
  d.c.lineCap='butt'
  for(let i=-30;i<=30;i++)d.line('#c5bda95d',.95,d.left,24+i*24,d.right,24+i*24)
  for(let j=-8;j<=8;j++)d.line('#c5bda967',1.5,400+j*164,d.top,400+j*164,d.bottom)
  d.line(scarlet+'41',1.1,100,d.top,100,d.bottom)
  d.line(scarlet+'41',1.1,105,d.top,105,d.bottom)
  d.oval(780,303,249,249,'#f4e1c1')
  d.clip(null,()=>mesh(d,520,40,534,548,7,1.76,scarlet+'aa',3.5))
  d.path('M521 520L1124 405L1462 430V504L812 564Z','#dbcaa750')
  for(let i=0;i<10;i++)d.line(navy+'3d',.91,85,521+i*4,892,521+i*4)
  for(const {x,y} of tiles){
    d.box(x+2,y+3,32,32,'#b2322338')
    d.box(x,y,32,32,slate)
    d.box(x+2,y+2,28,28,navy)
    mesh(d,x+3,y+3,27,27,5.2,1.24,form+'75',2.6)
  }
  // A relief warrant with a serrated edge, printed in two passes.
  d.place(294,132,1,()=>{
    d.box(-154,-51,327,109,navy+'23')
    d.box(-162,-57,326,110,form,navy,2.45)
    d.box(-155,-50,312,96,null,navy,1)
    for(let j=0;j<8;j++){
      d.oval(108,-40+j*11.4,2,2,navy)
      d.oval(166,-43+j*11.5,4,4,'#faf6ee')
    }
    d.box(-150,-45,69,86,'#f2d298')
    mesh(d,-147,-43,62,81,4.8,1.2,scarlet+'92',2.4)
    d.oval(-115,-1,26,26,scarlet,form,2.1)
    d.line(navy,3,-69,-34,91,-34)
    d.line(navy,1.4,-69,22,93,22)
    d.line(navy,2,-69,30,-20,30)
    d.line(scarlet,3,-12,30,93,30)
    for(let i=0;i<3;i++)star(d,133,-27+26*i,9,navy)
  },-.127)
  d.fibers(882)
}
function boxBehind(d){
  d.polygon([614,289,685,249,918,249,845,289],navy)
  d.polygon([631,284,691,254,901,254,839,284],form)
  d.polygon([667,272,677,264,871,264,860,272],navy)
}
function boxFront(d) {
  d.polygon([822,496,1051,482,1097,492,927,524,610,516],navy+'29')
  d.box(620,304,218,205,form,navy,4)
  d.polygon([838,304,909,265,909,472,838,509],navy,navy,3)
  d.clip(null,()=>{
    for(let i=0;i<46;i++)d.line(form+'9f',1.9,817,287+i*6,930,228+i*6)
  })
  d.box(629,315,198,184,null,navy,1.75)
  d.box(632,321,191,12,scarlet)
  for(let i=0;i<4;i++)d.box(633,472+i*6,190,3,navy)
  star(d,655,402,12,navy)
  star(d,798,402,12,navy)
  // The envelope is occluded by the front edge once it enters the slot.
  d.polygon([610,290,650,269,883,269,917,251,917,274,844,314,610,314],navy)
  d.polygon([620,288,652,272,879,272,841,288],form)
  d.box(615,295,223,13,navy)
  d.line(form,2.5,620,305,834,305)
  d.line(form,1.5,849,299,910,267)
}
function ballot(d){
  d.box(-78,-143,156,151,navy+'28')
  d.box(-77,-151,154,154,form,navy,3)
  d.box(-64,-138,128,8,navy)
  d.line(navy,2,-64,-125,64,-125)
  for(let i=0;i<3;i++){
    const y=-110+i*35
    d.box(-60,y,21,21,null,navy,2.3)
    d.line(navy,4,-28,y+5,54,y+5)
    d.line(slate,2.3,-28,y+14,39,y+14)
  }
  d.line(scarlet,7,-58,-68,-48,-58,-27,-87)
}
export const elections={
  start:.5, still:3.73,period:8.8,base:ledger,
  film(d){
    const first=d.sprite(340,71,598,237,boxBehind)
    const front=d.sprite(512,288,603,242,boxFront)
    const slip=d.sprite(168,165,-83,-154,ballot)
    return (p,t)=>{
      p.place(294,132,1,()=>{
        text(p,'$',-115,11,38,form,'center','serif',700)
        text(p,'RELIEF',13,12,39,navy,'center','sans',850,1.7)
      },-.127)
      const a=cycle(t,8.8)
      // One sweep, identical for each state. The pulse carries no state values.
      for(const {x,y,i,j} of tiles){
        const step=a-.055*i-.06*j
        const strength=windowAt(step,.28,.58,3.92,.7)
        p.fade(.47*strength,()=>p.box(x,y,32,32,slate))
        p.fade(.94*strength,()=>star(p,x+16,y+16,9,penny))
      }
      for(let j=0;j<3;j++){
        let path=[496,309+37*j,570,309+37*j,548,362+27*j,645,362+27*j]
        dashed(p,[6,8],()=>curve(p,path,navy+'b8',2))
        const u=travel(a,1.4+j*.54,4.6+j*.54)
        p.fade(sin(PI*u),()=>{
          curve(p,path,scarlet,4.3,clamp(u-.35),u)
          p.oval(...cubic(path,u),6,6,scarlet)
        })
      }
      first(p,0,0)
      const down=ease(a,4.26,6.89)
      const lift=ease(a,.36,2.1)
      p.fade(lift,()=>{
        p.place(761-38*(1-lift),238+190*down-73*(1-lift),1,()=>{
          slip(p,0,0,1)
        },.114*(1-down)+.17*(1-lift))
      })
      front(p,0,0)
      const q=ease(a,2.05,4.97)*(1-ease(a,7.38,8.72))
      p.place(728,408,1+.082*q,()=>{
        text(p,'?',2,-1+56,163,navy+'43','center','serif',700)
        text(p,'?',-2,51,163,scarlet,'center','serif',700)
      })
    }
  }
}
