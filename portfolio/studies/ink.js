// Drawing coordinates are points in a 1000 by 600 plate. Panoramas keep drawing
// beyond the trim, including into the quiet margin behind the register.
export const paper = '#fcfcfa', ink = '#1b1a17', soft = '#555049', rule = '#dedad0',
  red = '#a41a1a', darkRed = '#8c1515', teal = '#1f6f78', gold = '#b5831a',
  water = '#c5d8de', wall = '#edebe5', roof = '#cdc8be', lit = '#dcb357'
export const tau = Math.PI * 2
export const clamp = n => Math.max(0, Math.min(1, n))
export const mix = (a,b,t) => a + (b-a) * t
export function ease(n,a=0,b=1) {
  const f = clamp((n-a)/(b-a))
  return f*f*(3-2*f)
}
export function sequence(seed=101) {
  return (min=0,max=1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return mix(min,max,seed/4294967296)
  }
}
export const tint = (a,b,t) => {
  let color = '#'
  for(const pos of [1,3,5])
    color += Math.round(mix(parseInt(a.slice(pos,pos+2),16),parseInt(b.slice(pos,pos+2),16),t)).toString(16).padStart(2,'0')
  return color
}
export const marine = tint(ink,teal,.59), steel = tint(soft,teal,.38)
export const pale = tint(paper,rule,.42), straw = tint(lit,paper,.62)
export class Press {
  constructor(ctx, trim) {
    this.c = ctx
    Object.assign(this, trim)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }
  finish(fill,stroke,w=1) {
    const c = this.c
    if(fill) { c.fillStyle = fill; c.fill() }
    if(stroke) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke() }
  }
  polygon(points,fill,stroke,w) {
    const c=this.c
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    if(fill)c.closePath()
    this.finish(fill,stroke,w)
  }
  line(color,width,...points) { this.polygon(points,null,color,width) }
  path(path,fill,stroke,w=1) {
    const c=this.c
    const p=typeof path==='string'?new Path2D(path):path
    if(fill){ c.fillStyle=fill; c.fill(p) }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p) }
  }
  box(x,y,w,h,color,stroke,pen=1) {
    const c=this.c
    if(color) { c.fillStyle=color; c.fillRect(x,y,w,h) }
    if(stroke) { c.strokeStyle=stroke; c.lineWidth=pen; c.strokeRect(x,y,w,h) }
  }
  oval(x,y,rx,ry,fill,stroke,w=1,tilt=0) {
    const c=this.c
    c.beginPath()
    c.ellipse(x,y,rx,ry,tilt,0,tau)
    this.finish(fill,stroke,w)
  }
  place(x,y,s,draw,angle=0,sy=s) {
    const c=this.c
    c.save()
    c.translate(x,y)
    if(angle)c.rotate(angle)
    c.scale(s,sy)
    draw()
    c.restore()
  }
  clip(path,draw) {
    const c=this.c
    c.save()
    if(!path)c.clip()
    else c.clip(typeof path==='string'?new Path2D(path):path)
    draw()
    c.restore()
  }
  fade(amount,draw) {
    if(amount<=.001)return
    const c=this.c, old=c.globalAlpha
    c.globalAlpha=old*clamp(amount)
    draw()
    c.globalAlpha=old
  }
  wash(y1,y2,...stops) {
    const g=this.c.createLinearGradient(0,y1,0,y2)
    stops.forEach((s,i)=> Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s))
    return g
  }
  // Hatch the most recent closed shape. The clipping edge is also the engraved outline.
  hatch(x,y,w,h,color=ink,spacing=5,slope=.4,weight=.8) {
    const c=this.c
    this.clip(null,()=>{
      c.beginPath()
      for(let i=-Math.abs(slope)*h;i<w+Math.abs(slope)*h;i+=spacing) {
        c.moveTo(i+x,y)
        c.lineTo(i+x+h*slope,y+h)
      }
      c.strokeStyle=color; c.lineWidth=weight; c.stroke()
    })
  }
  type(t,x,y,size,color=ink,face='serif',align='center') {
    const c=this.c
    c.font = face==='serif' ? size+'px "Source Sans 3",Palatino,Georgia,serif' : '650 '+size+'px "Source Sans 3",sans-serif'
    c.textAlign=align
    c.fillStyle=color
    c.fillText(t,x,y)
  }
  // Stable flecks belong to the static drawing. Never regenerate them on a moving frame.
  fibers(seed) {
    const r=sequence(seed)
    const {left,top,right,bottom}=this, w=right-left, h=bottom-top
    const n=Math.min(13000,w*h*(this.format==='plate'?.003:.009))
    for(let j=0;j<n;j++){
      const x=r(left,right),y=r(top,bottom)
      this.box(x,y,r(.5,2.6),r(.3,1.8),j%2?ink+'12':paper+'3d')
    }
  }
  // A short moving stroke on a permanent fine line keeps both endpoints legible at rest.
  thread(a,b,c,e,color,progress,width=2,opacity=1) {
    const point=t=>{
      const u=1-t
      return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*e[i])
    }
    const ctx=this.c
    this.fade(opacity,()=>{
      ctx.beginPath()
      ctx.moveTo(...a); ctx.bezierCurveTo(...b,...c,...e)
      this.finish(null,color+'7c',width*.64)
      if(progress===null) return
      const start=clamp(progress*1.32-.32), end=clamp(progress*1.32)
      ctx.beginPath()
      for(let i=0;i<=16;i++)ctx.lineTo(...point(mix(start,end,i/16)))
      this.finish(null,color,width)
      this.fade(Math.sin(Math.PI*progress),()=>this.oval(...point(end),width*1.5,width*1.5,color))
    })
  }
}

// The little rules below represent an unspecified entry, never a transcription.
export function record(d,x,y,w,h,angle=0,highlight=2,col=red){
  const r=sequence(Math.ceil(x+1000))
  d.place(x,y,1,()=>{
    d.box(4,6,w,h,ink+'1b')
    d.box(0,0,w,h,d.wash(0,h,paper,pale),soft,1.6)
    d.box(5,5,w-10,h-10,null,roof,1)
    d.line(col,1.6,10,h*.22,w-10,h*.22)
    d.line(roof,.9,w*.28,h*.22,w*.28,h-9)
    const rw=(h*.78-10)/5
    for(let j=0;j<5;j++){
      let yt=h*.22+rw*j
      if(j===highlight)d.box(9,yt+2,w-18,rw-4,col+'28')
      d.line(j===highlight?col:roof,1,10,yt+rw,w-10,yt+rw)
      for(let k=0;k<4;k++){
        const xx=(.09+k*.214)*w
        d.line(j===highlight?col:soft+'9c',j===highlight?2.3:1.2,xx,yt+rw*.55,xx+w*r(.06,.145),yt+rw*.55)
      }
    }
    d.box(w*.25,h*.1,w*.5,2.5,soft)
    d.line(soft,.9,w*.4,h*.15,w*.6,h*.15)
  },angle)
}

// A measured animation envelope with separate approach, hold and departure.
export const windowAt = (t,start,inTime,hold,outTime) =>
  ease(t,start,start+inTime)*(1-ease(t,hold,hold+outTime))
