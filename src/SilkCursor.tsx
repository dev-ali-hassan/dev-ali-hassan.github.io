import { useEffect, useId, useRef } from 'react';
import { cursorEligible, limitLength, ribbonShape, sampleHistory, trailOpacity, type Point, type PointerSample } from './cursorGeometry';
import './silk-cursor.css';

const POOL=10;
type Particle={x:number;y:number;vx:number;vy:number;born:number;life:number;size:number;angle:number};

/** Decorative only: never participates in scroll/gesture state or orb motion. */
export function SilkCursor({disabled}:{disabled:boolean}) {
  const root=useRef<HTMLDivElement>(null),head=useRef<HTMLImageElement>(null),ribbons=useRef<SVGGElement>(null);
  const id=useId().replace(/:/g,'');
  useEffect(()=>{
    const media=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const layer=root.current!,pearl=head.current!,silk=ribbons.current!;
    const surfaces=Array.from(layer.querySelectorAll<SVGPathElement>('[data-surface]'));
    const edges=Array.from(layer.querySelectorAll<SVGPathElement>('[data-edge]'));
    const hems=Array.from(layer.querySelectorAll<SVGPathElement>('[data-hem]'));
    const glows=Array.from(layer.querySelectorAll<SVGPathElement>('[data-glow]'));
    const particleNodes=Array.from(layer.querySelectorAll<SVGGElement>('[data-floral]'));
    const gradients=Array.from(layer.querySelectorAll<SVGLinearGradientElement>('[data-direction]'));
    let raf=0,visible=false,loaded=pearl.complete&&pearl.naturalWidth>0,lastFrame=0,lastMove=0,lastEmit=0,distanceSinceEmit=0;
    let pointer:Point={x:0,y:0},history:PointerSample[]=[],spine:Point[]=[],particles:(Particle|null)[]=Array(POOL).fill(null),sequence=0;
    const enabled=()=>cursorEligible(disabled,media.matches);
    const hide=()=>{
      cancelAnimationFrame(raf);raf=0;visible=false;history=[];spine=[];particles.fill(null);
      layer.style.opacity='0';silk.style.opacity='0';layer.dataset.active='false';layer.dataset.animating='false';
      document.documentElement.classList.remove('silk-cursor-active');
      particleNodes.forEach(node=>node.style.opacity='0');
    };
    const frame=(now:number)=>{
      raf=0;if(!visible||!enabled())return;
      const dt=Math.min(40,now-lastFrame||16.67);lastFrame=now;
      history.push({...pointer,time:now});
      history=history.filter(p=>now-p.time<600).slice(-100);
      if(!spine.length)spine=Array.from({length:22},()=>({...pointer}));
      const smoothing=1-Math.exp(-dt/42);
      spine=spine.map((p,i)=>{const target=sampleHistory(history,now-360*(i/21)**1.15);return i?{x:p.x+(target.x-p.x)*smoothing,y:p.y+(target.y-p.y)*smoothing}:{...pointer};});
      const points=limitLength(spine,340),opacity=trailOpacity(now-lastMove);
      for(const index of [0,1] as const){
        const shape=ribbonShape(points,index,now*.0013);
        surfaces[index].setAttribute('d',shape.surface);edges[index].setAttribute('d',shape.edge);
        hems[index].setAttribute('d',shape.hem);glows[index].setAttribute('d',shape.edge);
      }
      const end=points[points.length-1]||pointer;
      gradients.forEach(g=>{g.setAttribute('x1',String(pointer.x));g.setAttribute('y1',String(pointer.y));g.setAttribute('x2',String(end.x+.01));g.setAttribute('y2',String(end.y+.01));});
      silk.style.opacity=String(opacity);let alive=false;
      particles.forEach((p,i)=>{
        const node=particleNodes[i];if(!p){node.style.opacity='0';return;}
        const age=(now-p.born)/p.life;if(age>=1){particles[i]=null;node.style.opacity='0';return;}
        alive=true;const seconds=(now-p.born)/1000;
        node.setAttribute('transform',`translate(${p.x+p.vx*seconds} ${p.y+p.vy*seconds-seconds*seconds*4}) rotate(${p.angle+seconds*14}) scale(${p.size})`);
        node.style.opacity=String(Math.min(1,age*8)*(1-age)*.55);
      });
      // Once settled, keep the exact-position pearl but stop requesting frames.
      if(opacity>.002||alive){raf=requestAnimationFrame(frame);layer.dataset.animating='true';}
      else{silk.style.opacity='0';layer.dataset.animating='false';}
    };
    const wake=()=>{if(!raf)raf=requestAnimationFrame(frame);};
    const move=(e:PointerEvent)=>{
      if(!cursorEligible(disabled,media.matches,e.pointerType)||!loaded){hide();return;}
      const editable=(e.target as Element).closest('input,textarea,select,[contenteditable="true"],iframe');
      if(editable){hide();return;}
      const now=performance.now(),next={x:e.clientX,y:e.clientY};
      if(!visible){pointer=next;history=[{...next,time:now}];spine=[];lastEmit=now;distanceSinceEmit=0;lastFrame=now;}
      distanceSinceEmit+=Math.hypot(next.x-pointer.x,next.y-pointer.y);pointer=next;lastMove=now;visible=true;
      // No easing here: the supplied pearl remains precisely on the mouse.
      pearl.style.transform=`translate3d(${pointer.x}px,${pointer.y}px,0) translate(-50%,-50%)`;
      layer.style.opacity='1';layer.dataset.active='true';
      layer.dataset.interactive=String(!!(e.target as Element).closest('a,button,[role="button"],[data-cursor]'));
      document.documentElement.classList.add('silk-cursor-active');
      if(distanceSinceEmit>55&&now-lastEmit>105){
        const slot=particles.findIndex(p=>!p);
        if(slot>=0){sequence++;const side=sequence%2?1:-1;particles[slot]={...pointer,vx:side*(5+sequence%4),vy:-10-sequence%7,born:now,life:750+sequence%4*70,size:.7+sequence%3*.18,angle:sequence*47};}
        lastEmit=now;distanceSinceEmit=0;
      }
      wake();
    };
    const leave=(e:PointerEvent)=>{if(!e.relatedTarget)hide();};
    const key=()=>hide();
    const ready=()=>{loaded=true;};
    const error=()=>{loaded=false;hide();};
    const visibility=()=>{if(document.hidden)hide();};
    pearl.addEventListener('load',ready);pearl.addEventListener('error',error);
    document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerout',leave,{passive:true});
    document.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
    window.addEventListener('blur',hide);window.addEventListener('resize',hide);media.addEventListener('change',hide);
    hide();
    return()=>{
      hide();pearl.removeEventListener('load',ready);pearl.removeEventListener('error',error);
      document.removeEventListener('pointermove',move);document.removeEventListener('pointerout',leave);document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('blur',hide);window.removeEventListener('resize',hide);media.removeEventListener('change',hide);
    };
  },[disabled]);
  return <div ref={root} className="silk-cursor" aria-hidden="true" data-active="false">
    <svg className="silk-cursor-canvas" width="100%" height="100%" focusable="false">
      <defs>
        <linearGradient id={`${id}-silk`} data-direction gradientUnits="userSpaceOnUse"><stop stopColor="#E8D6D3" stopOpacity=".12"/><stop offset=".28" stopColor="#E8D6D3" stopOpacity=".64"/><stop offset=".62" stopColor="#CFA9A7" stopOpacity=".36"/><stop offset="1" stopColor="#E8D6D3" stopOpacity="0"/></linearGradient>
        <linearGradient id={`${id}-gold`} data-direction gradientUnits="userSpaceOnUse"><stop stopColor="#D6B17C" stopOpacity=".14"/><stop offset=".24" stopColor="#D6B17C" stopOpacity=".7"/><stop offset=".7" stopColor="#E8D6D3" stopOpacity=".55"/><stop offset="1" stopColor="#D6B17C" stopOpacity="0"/></linearGradient>
        <filter id={`${id}-glow`} x="-15%" y="-40%" width="130%" height="180%"><feGaussianBlur stdDeviation="1.8"/></filter>
        <radialGradient id={`${id}-petal`}><stop stopColor="#E8D6D3"/><stop offset="1" stopColor="#CFA9A7" stopOpacity=".3"/></radialGradient>
        <g id={`${id}-flower`}>{[0,72,144,216,288].map(angle=><ellipse key={angle} cx="0" cy="-2" rx="1.45" ry="2.25" transform={`rotate(${angle})`} fill={`url(#${id}-petal)`}/>)}<circle r=".65" fill="#D6B17C"/></g>
        <path id={`${id}-sparkle`} d="M0-2.5Q.3-.3 2.5 0Q.3.3 0 2.5Q-.3.3-2.5 0Q-.3-.3 0-2.5" fill="#D6B17C"/>
      </defs>
      <g ref={ribbons} className="silk-cursor-ribbons">{[0,1].map(index=><g key={index} opacity={index?.65:1}>
        <path data-glow fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3" filter={`url(#${id}-glow)`}/>
        <path data-surface fill={`url(#${id}-silk)`}/>
        <path data-edge fill="none" stroke={`url(#${id}-gold)`} strokeWidth=".85"/>
        <path data-hem fill="none" stroke="#E8D6D3" strokeOpacity=".45" strokeWidth=".55"/>
      </g>)}</g>
      {Array.from({length:POOL},(_,i)=><g key={i} data-floral opacity="0"><use href={`#${id}-${i%3===0?'sparkle':'flower'}`}/></g>)}
    </svg>
    <img ref={head} className="silk-cursor-pearl" src="/assets/cursor-pearl.png" alt="" width="2752" height="1536" decoding="async"/>
  </div>;
}
