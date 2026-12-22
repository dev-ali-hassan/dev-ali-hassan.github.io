import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';

// Observed in the supplied 8 s / 1920 × 1080 clip. Closed through 3.90 s;
// cap clears the frame by 4.20 s. Stop well before the later imperfect spray.
export const FLOW = { start: 3.82, end: 4.25, rate: .34 };
export interface FlowBottleHandle {
  cap: (direction: 1 | -1) => Promise<void>;
  hold: (open: boolean) => void;
  cancel: () => void;
}

export const FlowBottle = forwardRef<FlowBottleHandle>(function FlowBottle(_, forwardedRef) {
  const video = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const tween = useRef<gsap.core.Tween | null>(null);
  const heldOpen = useRef(false);
  const cancel = () => {generation.current++;tween.current?.kill();video.current?.pause();};
  const hold = (open:boolean) => {
    heldOpen.current=open;
    const v=video.current;if(!v)return;
    v.pause();if(v.readyState>=1)v.currentTime=open?FLOW.end:FLOW.start;
    // The capless source photograph is an indefinite, motionless hold. The
    // video decoder cannot drift into its later spray while waiting for input.
    root.current?.setAttribute('data-video-state',open?'held':'video');
    root.current?.setAttribute('data-cap',open?'open':'closed');
  };
  useEffect(()=>{const v=video.current;if(!v)return;const ready=()=>hold(heldOpen.current);v.addEventListener('loadedmetadata',ready);return()=>{v.removeEventListener('loadedmetadata',ready);cancel();};},[]);

  useImperativeHandle(forwardedRef,()=>({hold,cancel,cap:async(direction)=>{
    cancel();const run=generation.current;const v=video.current;
    if(!v)return;
    root.current?.setAttribute('data-cap','playing');
    const fallback=async()=>{
      root.current?.setAttribute('data-video-state','fallback');
      const cap=root.current?.querySelector('.flow-fallback-cap');
      if(!cap)return;
      await new Promise<void>(resolve=>{tween.current=gsap.fromTo(cap,{yPercent:direction===1?0:-900},{yPercent:direction===1?-900:0,duration:1.3,ease:'power2.inOut',onComplete:resolve,onInterrupt:resolve});});
    };
    if(v.readyState<2){await Promise.race([new Promise<void>(resolve=>v.addEventListener('canplay',()=>resolve(),{once:true})),new Promise<void>(resolve=>setTimeout(resolve,1100))]);}
    if(run!==generation.current)return;
    if(v.readyState<2||v.error){await fallback();}
    else {
      root.current?.setAttribute('data-video-state','video');
      // Seek only through the cap interval, in either direction. Never call
      // play(): even a throttled tab cannot play onward into the source spray.
      v.pause();const clock={time:direction===1?FLOW.start:FLOW.end};
      v.currentTime=clock.time;
      await new Promise<void>(resolve=>{tween.current=gsap.to(clock,{time:direction===1?FLOW.end:FLOW.start,duration:(FLOW.end-FLOW.start)/FLOW.rate,ease:'power2.inOut',onUpdate:()=>{if(!v.seeking)v.currentTime=Math.max(FLOW.start,Math.min(FLOW.end,clock.time));},onComplete:resolve,onInterrupt:resolve});});
    }
    if(run===generation.current)hold(direction===1);
  }}));
  return <div ref={root} className="photographic-stage" data-video-state="video" data-cap="closed">
    <img className="static-product" src="/assets/bloom-photo.webp" width="422" height="1200" alt="ÉLOIRE Bloom: blush perfume in tall crystal glass with a faceted transparent cap" fetchPriority="high"/>
    <div className="flow-portrait" aria-hidden="true">
      <video ref={video} className="flow-video" src="/assets/bloom-flow.mp4" poster="/assets/flow-closed.webp" preload="auto" muted playsInline disablePictureInPicture tabIndex={-1}/>
      <img className="flow-fallback-body" src="/assets/flow-open.webp" width="1920" height="1080" alt=""/>
      <img className="flow-fallback-cap" src="/assets/flow-cap.webp" width="270" height="150" alt=""/>
    </div>
  </div>;
});
