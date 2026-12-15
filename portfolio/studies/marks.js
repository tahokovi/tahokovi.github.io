// Drawings use a 1000 by 600 field with an open margin on all four sides.
// Each scene decides where to run off the page and how to occupy the sky.
export * from './ink.js'
import {clamp,tau,ink,paper} from './ink.js'
export const PI=Math.PI, {sin,cos,atan2}=Math
export const cycle=(t,n=1)=>(t%n+n)%n
export const travel=(t,a,b)=>clamp((t-a)/(b-a))
export const cubic=(p,t)=>{
  const u=1-t
  return [0,1].map(i=>p[i]*u*u*u+3*p[i+2]*u*u*t+3*p[i+4]*u*t*t+p[i+6]*t*t*t)
}
export function bearing(p,t) {
  const a=cubic(p,t-.0001), b=cubic(p,t+.0001)
  return atan2(b[1]-a[1],b[0]-a[0])
}
export function curve(d,p,color,width,from=0,to=1) {
  if(to-from<.0001)return
  const c=d.c
  c.beginPath()
  if(from===0&&to===1) {
    c.moveTo(p[0],p[1]); c.bezierCurveTo(...p.slice(2))
  } else {
    // The derivative at each endpoint determines the handles of the trimmed curve.
    const tangent=t=>[0,1].map(j=>(to-from)*((1-t)**2*(p[j+2]-p[j])+
      2*(1-t)*t*(p[j+4]-p[j+2])+t*t*(p[j+6]-p[j+4])))
    const [x,y]=cubic(p,from), [u,v]=cubic(p,to)
    const [a,b]=tangent(from),[e,f]=tangent(to)
    c.moveTo(x,y);c.bezierCurveTo(x+a,y+b,u-e,v-f,u,v)
  }
  d.finish(null,color,width)
}
export function contour(d,pts,color,width,closed=false,fill) {
  const p=new Path2D()
  for(const [x,y] of pts)p.lineTo(x,y)
  if(closed)p.closePath()
  d.path(p,fill,color,width)
}
export function dashed(d,pattern,paint,offset=0) {
  d.c.save()
  d.c.setLineDash(pattern);d.c.lineDashOffset=offset
  paint()
  d.c.restore()
}
export function arc(d,x,y,r,start,end,color,w=1){
  if(end<=start||r<=0)return
  d.c.beginPath()
  d.c.arc(x,y,r,start,end)
  d.finish(null,color,w)
}
export function text(d,label,x,y,size,color=ink,align='center',face='sans',weight=600,spacing=0){
  const c=d.c
  c.save()
  c.font=weight+' '+size+'px '+(face==='sans'?'"Source Sans 3",Arial,sans-serif':'"Source Sans 3",Palatino,Georgia,serif')
  c.textAlign=align
  if(spacing)c.letterSpacing=spacing+'px'
  c.fillStyle=color
  c.fillText(label,x,y)
  c.restore()
}
export function field(d,color=paper){
  d.box(d.left-5,d.top-5,d.right-d.left+10,d.bottom-d.top+10,color)
}
export function mesh(d,x,y,dx,dy,step,r,color,skew=0) {
  const c=d.c
  // A two-row screen gives the same dot spacing at each scale. Rotating
  // thousands of separate circles stalled the first frame of the newspaper.
  if(dx*dy>500*step*step&&typeof OffscreenCanvas==='function'){
    const unit=32, swatch=new OffscreenCanvas(unit,unit*2)
    const brush=swatch.getContext('2d')
    brush.scale(unit/step,unit/step)
    brush.fillStyle=color
    for(let j=0;j<2;j++){
      for(const u of [-1,0,1]){
        brush.beginPath()
        brush.arc(step*(u+.5)+skew*j,step*(j+.5),r,0,tau)
        brush.fill()
      }
    }
    const tone=c.createPattern(swatch,'repeat')
    if(tone){
      c.save()
      c.translate(x-step/2,y-step/2)
      c.scale(step/unit,step/unit)
      c.fillStyle=tone
      c.fillRect(0,0,Math.ceil(dx/step)*unit,Math.ceil(dy/step)*unit)
      c.restore()
      return
    }
  }
  c.beginPath()
  for(let j=0;j*step<dy;j++) {
    const yy=y+j*step
    for(let i=0;i*step<dx;i++) {
      const xx=x+i*step+(j%2)*skew
      c.moveTo(xx+r,yy); c.arc(xx,yy,r,0,tau)
    }
  }
  c.fillStyle=color;c.fill()
}
export function cross(d,x,y,r,col,w=1) {
  d.line(col,w,x-r,y,x+r,y)
  d.line(col,w,x,y-r,x,y+r)
}
export function clockAt(d,origin,r,from,to,step,major,majorLen,minorLen,color) {
  for(let i=from;i<=to;i++){
    const a=i*step, rr=r-(i%major===0?majorLen:minorLen)
    d.line(color,i%major===0?1.45:.85,origin[0]+r*cos(a),origin[1]+r*sin(a),
      origin[0]+rr*cos(a),origin[1]+rr*sin(a))
  }
}
export function washAcross(d,color,x,y,r) {
  const grad=d.c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color)
  grad.addColorStop(1,color.slice(0,7)+'00')
  field(d,grad)
}
