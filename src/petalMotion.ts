export const PETAL_DURATION=1.7;
export const PETAL_TIMING={arrival:1.275,coverIn:1.17,coverOpaque:1.29,swap:1.31,swapEnd:1.375,pass:1.375,reveal:1.415,gone:1.67} as const;
type Point={x:number;y:number};
type Eases={travel:(t:number)=>number;camera:(t:number)=>number;exit:(t:number)=>number};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function cubic(a:Point,b:Point,c:Point,d:Point,t:number):Point {
  const u=1-t;
  return{x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y};
}

/** All dimensions are measured once before animation. PNG remains unstretched. */
export function petalGeometry(viewWidth:number,viewHeight:number,imageWidth:number) {
  const width=Math.max(1,imageWidth),height=width*373/669,originX=width*.52;
  const radius=Math.hypot(width,height)*.52;
  const center={x:viewWidth*.5-originX,y:viewHeight*.48-height*.5};
  const start={x:-radius-originX-24,y:viewHeight*.62-height*.5};
  const controlA={x:viewWidth*.08-originX,y:viewHeight*.30-height*.5};
  const controlB={x:viewWidth*.35-originX,y:viewHeight*.54-height*.5};
  // Conservative visible-alpha bounds; the matching opaque layer seals corners.
  const coverScale=Math.max(viewWidth/(width*.30),viewHeight/(height*.58));
  const maxScale=coverScale*1.24;
  const exit={x:viewWidth+radius*maxScale+32-originX,y:-viewHeight*.25-height*.5};
  return{width,height,originX,radius,start,controlA,controlB,center,exit,coverScale,maxScale,mobile:viewWidth<=600};
}
export type PetalGeometry=ReturnType<typeof petalGeometry>;

/** One continuous logarithmic zoom: no per-phase scale resets or velocity stops.
 * Spatial travel follows a cubic arc, then a tangent-softened lens fly-by. */
export function samplePetalPose(time:number,g:PetalGeometry,eases:Eases) {
  const t=Math.max(0,Math.min(PETAL_DURATION,time));
  const travel=eases.travel(clamp(t/PETAL_TIMING.arrival));
  const camera=eases.camera(clamp(t/PETAL_TIMING.gone));
  const position=cubic(g.start,g.controlA,g.controlB,g.center,travel);
  if(t>PETAL_TIMING.pass){
    const exit=eases.exit(clamp((t-PETAL_TIMING.pass)/(PETAL_TIMING.gone-PETAL_TIMING.pass)));
    position.x=mix(g.center.x,g.exit.x,exit);position.y=mix(g.center.y,g.exit.y,exit);
  }
  return{...position,scale:Math.exp(Math.log(g.maxScale)*camera),rotation:mix(-14,18,eases.travel(clamp(t/PETAL_TIMING.gone))),rotationX:g.mobile?0:7*(1-travel)};
}
