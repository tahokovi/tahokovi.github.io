import {Press,paper,ink,soft,rule,red,teal,gold,water,wall,roof,lit,tint,marine,steel,pale,straw,sequence,mix,tau,clamp} from './ink.js'

// Hairlines and shelves of bare paper leave room for type in the upper sky.
export function sky(d,y,xSun=680,ySun=160,radius=78,shade=lit){
  const {left:l,right:r,top:u}=d, rnd=sequence(820)
  d.box(l,u,r-l,y-u+1,d.wash(Math.min(0,u),y,paper,[.63,tint(shade,paper,.9)],tint(shade,paper,.55)))
  if(radius) {
    d.oval(xSun,ySun,radius,radius,d.wash(ySun-radius,ySun+radius,tint(shade,paper,.24),shade))
    d.clip(null,()=>{
      for(let j=0;j<radius*2;j+=3.8)
        d.line(paper+'94',.48+.87*j/(radius*2),xSun-radius,ySun-radius+j,xSun+radius,ySun-radius+j)
    })
  }
  for(let j=0;j<46;j++){
    const x=rnd(l,r), top=rnd(56,y-20), w=rnd(25,228)
    d.line(wall,.85,x,top,x+w,top)
    if(j%3)continue
    d.polygon([x,top,x+.13*w,top-4,x+w*.32,top-5,x+w*.49,top-10,x+w*.76,top-6,x+w,top],paper+'d9')
    for(let k=0;k<4;k++){
      const sx=rnd(x,x+w), sy=rnd(top,top+13)
      d.line(paper+'c0',rnd(.75,3),sx,sy,sx+rnd(12,100),sy)
    }
  }
}

function outline(r,points) {
  const out=[]
  function slice(ax,ay,bx,by) {
    if(bx-ax<6) {out.push([ax,ay]);return}
    const dx=(bx-ax)*.5
    const my=(ay+by)/2+Math.pow(dx,.62)*r(-1.3,1.3)
    slice(ax,ay,ax+dx,my)
    slice(ax+dx,my,bx,by)
  }
  for(let j=1;j<points.length;j++)slice(...points[j-1],...points[j])
  return out
}

// A sawtooth horizon has hundreds of vertices. Clipping every hatch to that
// path is slow at Retina sizes. Cut the whole shaded strip in one pass.
function shadeRidge(d,outline,top,bottom,paint){
  if(typeof OffscreenCanvas==='undefined'){
    d.clip(null,()=>paint(d))
    return
  }
  const dest=d.c, m=dest.getTransform()
  const y=Math.floor(top*m.d+m.f)-2
  const h=Math.ceil(bottom*m.d+m.f)-y+3
  const strip=new OffscreenCanvas(dest.canvas.width,h)
  const ctx=strip.getContext('2d',{willReadFrequently:true})
  ctx.setTransform(m.a,0,0,m.d,m.e,m.f-y)
  const relief=new Press(ctx,{left:d.left,right:d.right,top,bottom,format:d.format})
  paint(relief)
  ctx.globalCompositeOperation='destination-in'
  relief.polygon(outline,ink)
  dest.save()
  dest.resetTransform()
  dest.drawImage(strip,0,y)
  dest.restore()
}

// Slopes form spurs with a dark face and a narrow reserve of uncut paper.
export function ridges(d,base,amplitude=1,offset=0,muted=false) {
  const r=sequence(59021)
  const ranges = [
    [[-120,82],[17,126],[116,172],[196,135],[290,157],[384,82],[515,136],[582,198],[625,175],[712,209],[754,177],[927,240],[1020,175],[1120,106]],
    [[-120,134],[13,103],[98,116],[192,82],[267,95],[352,68],[534,121],[622,85],[665,102],[724,82],[890,156],[970,167],[1140,106]],
    [[-120,58],[50,64],[138,89],[260,41],[391,49],[540,65],[688,45],[772,74],[850,66],[1040,98],[1140,79]]
  ]
  for(const [k,range] of ranges.entries()){
    const p = range.map(([x,y])=>[x+offset,base-y*amplitude])
    if(p[0][0]>d.left)p.unshift([d.left-4,base-r(56,116)*amplitude])
    if(p.at(-1)[0]<d.right)p.push([d.right+10,base-r(60,123)*amplitude])
    const spine=outline(r,p), shade=tint(paper,marine,(muted?.46:1)*[.23,.4,.68][k])
    const edge=[...spine.flat(),p.at(-1)[0]+12,p.at(-1)[1],p.at(-1)[0]+12,base+2,p[0][0],base+2]
    d.polygon(edge,shade,shade,1)
    shadeRidge(d,edge,Math.min(...spine.map(pt=>pt[1])),base+2,d=>{
      for(let j=1;j<spine.length;j++){
        const [x,y]=spine[j], h=(base-y)*r(.53,1.2)
        const dx=(Math.sin(x*.028)*.55-.34)*h
        const shadow=spine[j-1][1]<y
        const tone=shadow?marine+(muted?'12':'42'):paper+(muted?'55':'53')
        const w=r(6,28)
        const f=r(.24,.62),ax=x+dx*f+r(-16,14), ay=y+h*f
        d.polygon([x,y,x+w*.3,y+2,ax+w*.5,ay,x+dx+w,y+h,ax-.25*w,ay],tone)
        for(let m=0;m<4;m++) {
          d.line(tone,.85,x+3*m,y+2*m,ax+2*m,ay,x+dx+2.3*m,y+h)
        }
      }
      for(let m=0;m<34;m++){
        const x=r(d.left,d.right), y=base-r(12,82)
        d.line(paper+'47',.8,x,y,x+r(25,113),y)
      }
    })
  }
}

export function sea(d,y,sunX=672){
  const {left:l,right:x,bottom:b}=d, r=sequence(27)
  const stop=Math.max(y+235,b)
  d.box(l,y,x-l,stop-y+1,d.wash(y,stop,tint(water,paper,.48),water,tint(water,marine,.13)))
  const length=x-l
  d.box(l,y,length,1.7,marine+'99')
  for(let j=0;j<Math.min(3100,length*(stop-y)/180);j++) {
    const s=j%3===1, px=r(l,x), h=r(0,1)**1.42
    const py=y+h*(stop-y), len=r(1.3,12+38*h)
    const color=s?paper+'cb':teal+(j%4?'4c':'86')
    d.polygon([px,py,px+len*.31,py+.45+h*1.6,px+len,py,px+len*.5,py-.28-h*.65],color)
  }
  for(let j=0;j<270;j++){
    const h=r(0,1), px=sunX+r(-99,98)*(.43+h), py=mix(y,stop,h)
    d.line(j%3?paper+'c9':straw+'c5',r(.4,2),px,py,px+r(5,42),py)
  }
}
export function ripples(d,y,t) {
  const r=sequence(9041), {left:l,right:x,bottom:b}=d
  const total = d.format==='plate'?48:136
  for(let j=0;j<total;j++){
    const u=r(),f=t*r(.52,1.38)+r(0,8), a=(.5+.5*Math.cos(f))
    const xx=r(l,x)+12*Math.sin(f*.76)
    const yy=y+6+(b-y)*u+Math.sin(f)*1.7
    d.fade(.08+.85*a,()=> d.line(j%4?paper:teal,1.1+u*1.95,xx,yy,xx+r(5,47)*(.34+.75*a),yy))
  }
}

// Palm leaflets share a bent rib. Their weight turns the outer tips downward.
export function palm(d,x,y,s,k=0,c=marine,lean=0){
  const r=sequence(74+k)
  d.place(x,y,s,()=>{
    d.path('M-8 3 Q9 -91 -11 -196 L-7 -196 Q16 -80 9 3Z',c)
    for(let j=0;j<34;j++){
      const u=j/34, px=-3+(1-u)*u*32-8*u
      d.line(wall+'7b',1.2,px-3,-192*u,px+6*(1-u),-192*u-3)
    }
    d.place(-9,-195,1,()=>{
      for(let i=0;i<12;i++){
        const a=i*tau/12+.25, dx=Math.cos(a)*r(65,116), dy=Math.sin(a)*63+r(17,32), lift=r(32,78)
        const frond=f=>[dx*f,dy*f-4*f*(1-f)*lift]
        const color=i%4===0?tint(c,ink,.48):c
        d.path('M0 0 Q'+dx*.5+' '+(dy*.5-2*lift)+' '+dx+' '+dy,null,color,2)
        for(let n=1;n<29;n++){
          const t=n/29, [x,y]=frond(t), width=Math.sin(Math.PI*t)*r(8,26)
          d.polygon([...frond(t-.052),x,y,x+dx*.109,y+width],color)
          if(n%5)d.polygon([...frond(t-.037),x,y,x-dx*.048,y+width*.91],color)
        }
      }
      for(let i=0;i<6;i++)d.oval(r(-10,10),r(-6,12),4.5,6,ink)
    })
  },lean)
}

export function grove(d,x,y,w,h,seed=418,color=steel){
  const r=sequence(seed)
  const n=Math.ceil(w/(h*.22))
  for(let i=0;i<n;i++){
    const cx=x+i*w/n, cy=y-r(.2,.75)*h, radius=r(.15,.33)*h
    const dark=tint(color,ink,r(.01,.41))
    d.oval(cx,cy,radius*1.25,radius,dark)
    d.box(cx-2,cy,4,y-cy+2,marine)
    for(let j=0;j<13;j++) {
      const u=r(0,tau), dist=r(.68,1.13)*radius
      const kx=cx+dist*Math.cos(u), ky=cy+dist*Math.sin(u)
      d.oval(kx,ky,radius*r(.23,.51),radius*.35,j%3?dark:color)
      d.line(water+'85',.94,kx-4,ky,kx+3,ky-2)
    }
  }
}

// Wall panels share windows, cornices and a shaded return. Awnings mark shopfronts.
export function windowPane(d,x,y,w,h,light=false,shade=marine) {
  d.box(x-1.7,y-1.2,w+3.4,h+2.6,wall,soft,1)
  d.box(x,y,w,h,light?lit:shade)
  d.line(pale,1.1,x+w*.5,y,x+w*.5,y+h)
  d.line(pale,1.1,x,y+h*.46,x+w,y+h*.46)
  d.box(x-3,y+h+1,w+6,1.6,soft)
}
export function shop(d,x,y,w,h,i=0,litRoom=false){
  const face=[wall,pale,straw,roof,tint(paper,red,.14)][i%5]
  const tiles=[steel,tint(red,soft,.55),soft,tint(roof,ink,.42)][i%4]
  const depth=w*.21, height=h*.77
  d.place(x,y,1,()=>{
    d.polygon([w,-height,w+depth,-height-h*.06,w+depth,-6,w,0],tint(face,ink,.27),soft,1.5)
    d.box(0,-height,w,height,face,soft,1.35)
    for(let j=0;j<height/4;j++)d.line(soft+'55',.76,0,-4*j,w,-4*j)
    if(i%3!==1){
      d.polygon([-5,-height,9,-h,w+depth-11,-h,w+4,-height],tiles,ink,1.6)
      d.hatch(-10,-h-3,w+depth+10,h*.26,paper+'71',4.2,-.58,1.15)
      d.polygon([w+4,-height,w+depth-11,-h,w+depth+4,-height-h*.06],marine,ink,1)
    }else{
      d.polygon([0,-height,w*.5,-h,w+depth*.96,-h,w+depth+4,-height-3,w,-height],tiles,ink,1.4)
      d.polygon([-4,-height,w*.5,-h,w+4,-height],face,ink,2)
      d.box(w*.42,-height-h*.105,w*.16,h*.085,tiles)
    }
    d.box(-4,-height-1,w+9,3,ink)
    d.box(-2,-height+3,w+4,2,paper)
    if(h>=55) {
      const n= w>84?4:3, dw=w/n
      for(let j=0;j<n;j++)windowPane(d,(j+.28)*dw,-height*.84,dw*.42,height*.24,litRoom&&j===1)
      d.box(5,-height*.45,w-10,height*.45,marine)
      d.box(8,-height*.34,w*.21,height*.24,litRoom?lit:roof)
      d.box(w*.71,-height*.34,w*.19,height*.24,litRoom?straw:steel)
      d.box(w*.4,-height*.36,w*.23,height*.36,soft)
      for(let j=0;j<4;j++)d.box(3+j*(w-9)/3,-height*.49,3,height*.49,pale)
      const cloth=i%4===1?red:tiles
      for(let j=0;j<10;j++){
        const ax=(w+10)*j/10-4
        d.polygon([ax,-height*.51,ax+w*.11+1,-height*.51,ax+w*.11-2,-height*.37,ax-3,-height*.37],j%2?pale:cloth)
      }
      d.line(soft,1.4,-7,-height*.37,w+3,-height*.37)
    }else{
      d.box(w*.38,-height*.68,w*.26,height*.68,soft)
      for(let j of [.12,.73])d.box(j*w,-height*.73,w*.16,height*.38,litRoom?lit:marine)
    }
    d.box(-1,-2,w+2,3,ink)
  })
}
export function town(d,y,start,end,size,seed=1) {
  const r=sequence(seed)
  let x=start, i=seed
  while(x<end){
    const w=r(39,99)*size
    shop(d,x,y+r(-1,2),w,r(51,92)*size,i++,i%7===0)
    x+=w*r(1.01,1.18)
  }
}
export function birds(d,t,x,y,w,n=4) {
  for(let j=0;j<n;j++){
    const f=t*.125+Math.cos(j*4)*2
    const dx=x+Math.sin(f)*w*.54+j*39, dy=y+15*Math.sin(j*2+f*3)
    const wing=Math.sin(4.5*t+j*4.2)
    d.place(dx,dy,.82+.2*Math.cos(3*j),()=>{
      d.c.beginPath()
      d.c.moveTo(-13,wing*4-3); d.c.quadraticCurveTo(-5,-5,0,2)
      d.c.quadraticCurveTo(4,-6,12,wing*4-5)
      d.finish(null,marine,1.8)
    },Math.sin(f)*.13)
  }
}
