import {paper,ink,soft,rule,red,darkRed,teal,gold,water,wall,roof,lit,tint,marine,steel,pale,straw,sequence,mix,tau,clamp,record,ease,windowAt} from './ink.js'
import {sky,sea,ripples,ridges,birds,town,shop,palm,grove} from './land.js'

// The steeples, siding and verandas take their cues from the essay’s Bertram
// photographs. This is a composed harbor view, not an insurance-map projection.
function church(d,x,y,s){
  d.place(x,y,s,()=>{
    d.polygon([-140,0,-140,-82,-90,-136,63,-136,63,0],wall,ink,2)
    d.polygon([-100,-137,52,-137,86,-83,-149,-83],marine,ink,2)
    d.hatch(-150,-138,252,57,paper+'6b',4,-.83,1.05)
    d.polygon([-30,-85,10,-125,60,-85,60,0,-30,0],roof,soft,1.6)
    for(let j=0;j<21;j++) d.line(soft+'80',.85,-139,-3-j*3.7,43,-3-j*3.7)
    for(let j=-124;j<-59;j+=22) {
      d.place(j,0,1,()=>{
        d.path('M0 -21V-59Q0 -68 6 -72Q12 -68 12 -59V-21Z',marine,soft,1)
        d.line(pale,1.5,6,-71,6,-21)
      })
    }
    for(let k=0;k<2;k++){
      d.place(-52+78*k,0,1,()=>{
        d.box(2,-140,18,140,steel,ink,1.3)
        d.box(-26,-140,30,140,pale,ink,1.6)
        d.box(-30,-143,54,6,ink)
        d.polygon([-29,-143,-17,-165,-6,-265,4,-165,23,-143],marine,ink,1.7)
        d.polygon([-29,-143,-16,-164,-6,-266,-3,-162,4,-143],steel)
        d.line(pale,1,-16,-164,-7,-250,-5,-165)
        d.line(ink,1.9,-6,-254,-6,-275)
        d.line(ink,1.6,-9.5,-271,-2.5,-271)
        d.line(paper,1.4,-28,-139,16,-139)
        d.box(-28,-135,50,4,soft)
        d.box(-27,-68,50,4,ink)
        for(let n=0;n<2;n++){
          d.place(-22+12*n,-87,.85,()=>{
            d.path('M0 0V-24 Q0 -31 6 -38 Q12 -31 12 -24V0Z',marine,soft,1.5)
            for(let k=0;k<8;k++)d.line(roof,1.05,2,-2-k*3.3,10,-2-k*3.3)
          })
        }
        d.box(9,-116,6,35,ink)
        d.line(wall,1,11,-116,11,-83)
        d.line(soft,1.2,-18,-160,-11,-168,-5,-159)
      },0,k?1:.95)
    }
    d.oval(-4,-87,12,12,marine,soft,3)
    for(let j=0;j<10;j++) d.line(pale,1.2,-4,-87,-4+Math.sin(j*tau/10)*11,-87+Math.cos(j*tau/10)*11)
  })
}

function wharf(d,x,y,w,h){
  d.box(x,y,w,h,marine)
  for(let j=0;j<w;j+=15) {
    d.box(x+j,y,6,h+2,soft)
    d.line(wall,1.2,x+j+1,y+1,x+j+1,y+h)
    d.line(ink,2,x+j+3,y,x+j+15,y+h)
  }
  d.box(x-1,y-4,w+2,5,ink)
  d.line(straw,1,x,y-3,x+w,y-3)
  for(let j=7;j<w;j+=42)d.box(x+j,y-11,5,9,ink)
}

function staysail(d,pts,shade,flip=false){
  d.polygon(pts,shade,soft,1.2)
  d.clip(null,()=>{
    const [x,y,u,v]=pts
    for(let k=1;k<18;k++)d.line(soft+'53',.95,x+(flip?-1:1)*11*k,y,u+(flip?-1:1)*11*k,v)
  })
}

// Mast heights, spars and sheets all move about one waterline on a slight roll.
function schooner(d){
  d.polygon([-201,-45,-124,-39,76,-35,166,-44,141,-9,98,-2,-129,-2,-172,-14],ink,ink,2)
  d.polygon([-183,-34,-24,-25,153,-31,125,-16,-126,-17,-178,-24],marine)
  d.polygon([-183,-40,4,-31,160,-39,158,-35,14,-27,-181,-36],straw)
  d.line(darkRed,4,-145,-8,123,-8)
  d.box(42,-53,83,14,wall,soft,2)
  d.box(38,-57,89,5,ink)
  d.box(-128,-52,45,14,roof,ink,2)
  for(let j=0;j<6;j++)d.box(48+12*j,-50,7,7,marine)
  for(let j=0;j<23;j++)d.oval(-153+13*j,-25+3*Math.sin(j/23*Math.PI),1.8,1.9,pale)
  d.line(ink,4,-180,-40,-243,-85)
  d.line(ink,2.1,-238,-84,-92,-242,-12,-302,86,-202,162,-52)
  for(const [j,m] of [[0,[-92,247,89]],[1,[-12,303,111]],[2,[86,213,82]]]) {
    const [x,h,w]=m
    d.line(ink,3.7,x,-30,x,-h)
    d.line(paper,1,x-1,-49,x-1,-h)
    d.line(ink,4.7,x-7,-h*.71,x+7,-h*.71)
    for(let k=-1;k<2;k+=2){
      d.line(ink,1,x,-h*.8,x+w*.41*k,-41)
      d.line(ink,1,x,-h*.9,x+w*.3*k,-41)
      d.line(ink,1.25,x,-h*.68,x+w*.51*k,-52)
    }
    // Square sails belly away from their yards. Leave the mizzen clear of the quarterdeck.
    const n=j===2?2:3
    for(let k=0;k<n;k++) {
      const f=k/(n-1), a=w*(.24+f*.21), top=-h*(.86-k*.193), drop=h*.157
      const cloth = j===2&&k===1?tint(red,paper,.26):j===0?wall:pale
      const sail=new Path2D()
      sail.moveTo(x-a,top); sail.lineTo(x+a,top-4)
      sail.quadraticCurveTo(x+a+10,top+11,x+a+5,top+drop)
      sail.quadraticCurveTo(x+4,top+drop-9,x-a-12,top+drop+7)
      sail.quadraticCurveTo(x-a-6,top+11,x-a,top)
      d.path(sail,cloth,soft,1.1)
      d.clip(sail,()=>{
        for(let m=-a-12;m<a+10;m+=9) {
          d.line(soft+'62',.85,x+m,top-5,x+m-4,top+drop*.48,x+m-9,top+drop+9)
        }
        d.polygon([x+a-19,top-5,x+a+7,top+12,x+a+12,top+drop,x+a-3,top+drop],soft+'37')
      })
      d.line(ink,2.8,x-a-7,top,x+a+7,top-4)
      d.line(soft,1.4,x-a-5,top,x,-h*(.95-k*.193),x+a+4,top-4)
    }
  }
  staysail(d,[-103,-212,-215,-83,-145,-97],pale)
  staysail(d,[-88,-132,-130,-63,-87,-67],straw)
  staysail(d,[94,-153,102,-70,157,-86],pale,true)
  for(let j=0;j<18;j++){
    const xx=-171+18*j
    d.line(soft,1.3,xx,-45,xx,-53)
  }
  d.line(ink,1.6,-190,-52,143,-52)
  d.line(ink,1.3,-217,-65,-127,-78,-12,-63,86,-90,152,-63)
  d.line(ink,1.6,-184,-50,-137,-158,-92,-198,-50,-150,-12,-241,82,-105,152,-52)
}

function pennant(d,x,y,t,color=red) {
  // The pennants stream in the same direction as the embers above town.
  d.place(x,y,-1,()=>{
    const f=3.6*Math.sin(2*t+x)
    d.path('M0 0 Q13 -4 24 '+f+'L46 '+(f-2)+' L29 '+(f+4)+' L46 '+(f+8)+' Q22 '+(f+15)+' 0 10Z',color)
  },0,1)
}
function cutter(d,x,y,s,t) {
  d.place(x,y,s,()=>{
    d.polygon([-81,-15,72,-9,52,1,-57,1],marine)
    d.line(ink,2,3,-4,3,-134)
    staysail(d,[6,-129,9,-26,64,-29],paper,true)
    staysail(d,[-1,-107,-64,-21,-2,-28],pale)
    pennant(d,3,-130,t)
  },Math.sin(t*1.4)*.018)
}

// Each ember lifts out of the first roof before the higher flame appears.
// Broad washes and small curling strokes share the same downwind path.
function fire(d,t,age) {
  const r=sequence(715)
  const high=ease(age,1.78,2.92)
  function smoke(x0,y0,spread,intensity){
    for(let j=0;j<62;j++) {
      const u=(t/5.6+j/62)%1
      const progress=ease(age,u*2.35,u*2.35+.65)
      const wind=15*Math.cos(11*u-t*1.41)
      const x=x0-290*spread*u**1.46 + wind + r(-1,1)*(13+u*51)
      const y=y0-289*u+r(-14,14)+12*Math.sin(19*u-t*2.2)
      const roll=u*8.2+r(-.6,.5)-t*.6
      const v=(13+u*41)*r(.62,1.16)*spread
      const alpha=intensity*progress*windowAt(u,0,.13,.54,.46)
      const color=j%4===1?soft:j%4===0?roof:ink
      d.fade(alpha,()=>{
        d.oval(x,y,v,v*.79,color+'30',null,1,roll)
        d.oval(x+v*.51*Math.cos(roll),y+v*.57*Math.sin(roll),v*.73,v*.59,color+'19')
        if(j%3===0){
          d.place(x,y,v/22,()=>{
            d.path('M-21 7C-29 -16 5 -26 18 -8C22 -2 15 6 10 4',null,paper+'5a',.86)
          },roll)
        }
      })
    }
  }
  smoke(737,275,1,1)
  if(high)smoke(591,210,.69,high*.61)
  for(let i=0;i<32;i++){
    const u=(t/1.63+i/32)%1
    const x=735-146*u+r(-20,23), y=276-66*u-(42+r(-11,18))*Math.sin(u*Math.PI)
    d.fade(windowAt(u,0,.15,.68,.32)*ease(age,u*1.4,u*1.4+.38),()=>{
      d.line(i%3?lit:red,2,x,y,x+3,y+4*Math.cos(u*3.14)+1)
    })
  }
  function burn(x,y,s,seed){
    d.place(x,y,s,()=>{
      for(let j=0;j<18;j++){
        const layer=Math.floor(j/6)
        const xx=(j%6-2.5)*12+Math.sin(t*3+j)*3
        const h=(1+.16*Math.cos(t*6+j*3))*(50+20*Math.sin(j*5.65+seed)+24*Math.cos(xx*.05))*(1-.27*layer)
        const bend=13+10*Math.sin(t*4.1+j)
        const a=new Path2D()
        a.moveTo(xx-16,0)
        a.bezierCurveTo(xx-23,-h*.48,xx+7-bend,-h*.62,xx-bend,-h)
        a.bezierCurveTo(xx-4,-h*.55,xx+17,-h*.45,xx+13,0)
        d.path(a,layer===0?red+'d8':layer===1?lit+'e8':straw)
      }
    })
  }
  burn(742,317,.94*ease(age,-.2,.86),1)
  d.fade(high,()=>burn(594,218,.44*high,3))
}

function linkage(d,t,strength){
  const a=clamp(strength)
  if(!a)return
  const ty=Math.sin(t*.62)*3
  d.fade(a,()=>{
    d.oval(750,345,17,17,null,red,2)
    d.oval(750,345,12,12,lit+'97',red,1.4)
    d.thread([750,328],[710,194],[866,255],[829,118+ty],red,t%5/5,3)
    record(d,789,55+ty,125,89,.085,2,teal)
    record(d,766,74+ty,137,103,-.071,2,red)
    d.thread([834,170+ty],[880,182],[917,75],[891,54],darkRed,((t+2)%6)/6,2.3)
  })
}

export function harbor(d) {
  const {left:l,right:r}=d
  sky(d,376,364,157,74)
  ridges(d,327,.88)
  town(d,342,l-30,r+30,.54,71)
  grove(d,349,408,419,57)
  church(d,576,350,.91)
  town(d,363,l-20,r+25,.83,22)
  for(const [i,x] of [197,225,486,814,890,923].entries())palm(d,x,373,[.39,.31,.42,.49,.38,.54][i],i,marine,(i-2)*.048)
  sea(d,389,370)
  town(d,384,l-20,185,1.05,10)
  town(d,382,383,r+28,1.06,2)
  shop(d,700,383,86,77,1,true)
  wharf(d,361,386,r-346,16)
  wharf(d,l-16,386,216-l,12)
  // Hull and piles break up their own reflections.
  const random=sequence(392)
  for(let i=0;i<314;i++){
    const x=random(340,r+22), h=random(0,1)**1.7
    const y=403+h*92
    d.fade(.52*(1-h),()=>d.line(i%4?marine:soft,random(1,3),x,y,x+random(4,28),y))
  }
  for(let i=0;i<8;i++) {
    const x=438+76*i
    d.line(marine,3,x,401,x,417)
    d.line(marine+'80',2,x-2,420,x+3,420)
  }
}
export function harborMotion(d){
  const {format}=d
  // Cache hundreds of rigging lines once. The entire assembly rolls about the waterline.
  const boat=d.sprite(444,326,-253,-313,schooner)
  // The foreground facade occludes only the base of the flames, and is
  // identical to the shop in the port view.
  const facade=d.sprite(118,87,-9,-84,p=>shop(p,0,0,86,77,1,true))
  return (p,t,state)=>{
    const {flame,age,accent}=state
    ripples(p,408,t)
    if(format!=='plate')birds(p,t,430,86,200,3)
    if(flame>0){
      p.fade(flame,()=>{
        fire(p,t,age)
        facade(p,700,383)
      })
    }
    if(format==='wide')cutter(p,-161+38*Math.sin(t*.14),548,.63,t)
    const cx=807-66*Math.sin(t*.13),cy=449+Math.sin(t*1.7)
    // An essay can carry this exact layer away without redrawing the harbor.
    cutter(p.cutterLayer?.(cx,cy,.48) ?? p,cx,cy,.48,t)
    if(state.schooner!==false){
      const x=285-36*Math.sin(t*.16), y=505+2.1*Math.sin(t*1.21)
      const wave=.006*Math.sin(t*1.47)
      p.place(x,y,.92,()=>{
        boat(p,0,0,1)
        pennant(p,-12,-302,t)
        pennant(p,-92,-246,t+1,teal)
      },wave)
      const rr=sequence(154)
      for(let j=0;j<90;j++){
        const u=j/90, xx=x+rr(-138,103)+9*Math.sin(j+t)
        const yy=y+2+u*52
        p.line(j%3?marine+'a3':paper+'cd',1.8-1.4*u,xx,yy,xx+rr(3,34),yy)
      }
    }
    if(format!=='feature')linkage(p,t,accent)
  }
}
