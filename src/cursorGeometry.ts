export type Point = {x:number;y:number};
export type PointerSample = Point & {time:number};
export const cursorEligible=(disabled:boolean,mediaEligible:boolean,pointerType='mouse')=>!disabled&&mediaEligible&&pointerType==='mouse';
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const number=(n:number)=>Number(n.toFixed(2));

/** Timestamp interpolation makes the trail independent of mouse polling rate. */
export function sampleHistory(history:PointerSample[],time:number):Point {
  if(!history.length)return{x:0,y:0};
  if(time<=history[0].time)return history[0];
  for(let i=history.length-1;i>0;i--){
    const a=history[i-1],b=history[i];
    if(time>=a.time){const t=Math.min(1,(time-a.time)/Math.max(1,b.time-a.time));return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)};}
  }
  return history[history.length-1];
}

/** Catmull–Rom control points expressed as cubic SVG Béziers. */
export function bezierPath(points:Point[],move=true):string {
  if(!points.length)return '';
  let d=move?`M${number(points[0].x)},${number(points[0].y)}`:'';
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
    d+=` C${number(b.x+(c.x-a.x)/6)},${number(b.y+(c.y-a.y)/6)} ${number(c.x-(e.x-b.x)/6)},${number(c.y-(e.y-b.y)/6)} ${number(c.x)},${number(c.y)}`;
  }
  return d;
}

export function limitLength(points:Point[],maxLength=340):Point[] {
  if(points.length<2)return points;
  const result=[points[0]];let length=0;
  for(let i=1;i<points.length;i++){
    const previous=result[result.length-1],p=points[i],distance=Math.hypot(p.x-previous.x,p.y-previous.y);
    if(length+distance>maxLength){const t=(maxLength-length)/distance;result.push({x:lerp(previous.x,p.x,t),y:lerp(previous.y,p.y,t)});break;}
    result.push(p);length+=distance;
  }
  return result;
}

/** Equal arc-length samples retain a silk fold even after a very fast sweep
 * leaves only two distant history positions inside the length budget. */
function resample(points:Point[],count=22):Point[] {
  if(!points.length)return Array.from({length:count},()=>({x:0,y:0}));
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
  const total=lengths[lengths.length-1];let index=1;
  return Array.from({length:count},(_,i)=>{
    const distance=total*i/(count-1);
    while(index<points.length-1&&lengths[index]<distance)index++;
    if(points.length===1||total<.01)return{...points[0]};
    const a=points[index-1],b=points[index],t=(distance-lengths[index-1])/Math.max(.001,lengths[index]-lengths[index-1]);
    return{x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)};
  });
}

/** Two translucent sheets share a spine but fold on opposite sides of it. */
export function ribbonShape(points:Point[],layer:0|1,phase:number) {
  points=resample(points);
  let length=0;for(let i=1;i<points.length;i++)length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
  const presence=Math.min(1,length/65),upper:Point[]=[],lower:Point[]=[];
  points.forEach((p,i)=>{
    const t=i/Math.max(1,points.length-1),a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const distance=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/distance,ny=(b.x-a.x)/distance;
    const envelope=Math.sin(Math.PI*t)**.8;
    const fold=Math.sin(t*Math.PI*2+phase+layer*Math.PI)*envelope*(layer?5.6:4)*presence;
    const width=(layer?4:6.4)*envelope*presence+.16;
    upper.push({x:p.x+nx*(fold+width),y:p.y+ny*(fold+width)});
    lower.push({x:p.x+nx*(fold-width),y:p.y+ny*(fold-width)});
  });
  const bottom=[...lower].reverse();
  return{surface:`${bezierPath(upper)} L${number(bottom[0]?.x||0)},${number(bottom[0]?.y||0)}${bezierPath(bottom,false)} Z`,edge:bezierPath(upper),hem:bezierPath(lower),length};
}

export function trailOpacity(idleMs:number) {
  return Math.max(0,1-Math.max(0,idleMs-70)/780)**1.5;
}
