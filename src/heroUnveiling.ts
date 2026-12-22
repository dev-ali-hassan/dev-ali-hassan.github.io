import gsap from 'gsap';
import {PETAL_DURATION,PETAL_TIMING,petalGeometry,samplePetalPose} from './petalMotion';

export {PETAL_DURATION,PETAL_TIMING} from './petalMotion';
const one = (host:HTMLElement,selector:string)=>host.querySelector<HTMLElement>(selector)!;
const enclosure = (host:HTMLElement)=>host.querySelectorAll<HTMLElement>('.hero-architecture,.chamber-floor,.silk-drape');

/** Decode before the first gesture exposes the sanctuary, with no extra listeners. */
export function preloadHeroPassage(host:HTMLElement) {
  const images=Array.from(host.querySelectorAll<HTMLImageElement>('.sanctuary,.petal-passage-image,.hero-product img,.silk-drape img'));
  return Promise.all([document.fonts.ready,...images.map(img=>img.decode())]);
}

function geometry(host:HTMLElement) {
  // CSS vw excludes a reserved classic-scrollbar gutter in some browsers.
  // Size this full-screen lens layer to the actual viewport, including corners.
  gsap.set(one(host,'.petal-passage'),{width:innerWidth,height:innerHeight});
  return petalGeometry(innerWidth,innerHeight,one(host,'.petal-passage-image').offsetWidth);
}
const eases={travel:gsap.parseEase('sine.inOut'),camera:gsap.parseEase('power2.inOut'),exit:gsap.parseEase('power2.in')};
const transform=(pose:ReturnType<typeof samplePetalPose>)=>`translate3d(${pose.x}px,${pose.y}px,0) rotate(${pose.rotation}deg) rotateX(${pose.rotationX}deg) scale(${pose.scale})`;

/** Also used for navigation/resize snapshots: never leave a half-open chamber. */
export function setHeroUnveiling(host:HTMLElement,open:boolean) {
  host.classList.toggle('sanctuary-zoom-out',open);
  gsap.set(enclosure(host),{autoAlpha:open?0:1});
  gsap.set(one(host,'.hero-architecture'),{'--silk-reveal':'-40%'});
  gsap.set(host.querySelectorAll('.silk-drape'),{xPercent:0,yPercent:0,rotation:0});
  gsap.set(host.querySelectorAll('.silk-sunlight,.chamber-reveal-light'),{autoAlpha:0});
  gsap.set(one(host,'.botanical-shadow'),{autoAlpha:open?0:.12});
  const g=geometry(host);
  gsap.set(one(host,'.petal-passage-image'),{transform:transform(samplePetalPose(open?PETAL_DURATION:0,g,eases)),autoAlpha:open?0:1,transformOrigin:'52% 50%'});
  gsap.set(one(host,'.petal-passage-shadow'),{autoAlpha:0});
  gsap.set(one(host,'.petal-passage-cover'),{autoAlpha:0});
  host.dataset.silkPhase=open?'revealed':'sealed';
  host.dataset.petalPhase=open?'revealed':'waiting-left';
}

/** One 1.7-second timeline. Reverse mirrors the same path and concealed swap.
 * No cap, video, spray, or next-stage callbacks live in this transition. */
export function addHeroUnveiling(tl:gsap.core.Timeline,host:HTMLElement,open:boolean) {
  const petal=one(host,'.petal-passage-image'),cover=one(host,'.petal-passage-cover');
  const g=geometry(host),clock={time:open?0:PETAL_DURATION};
  // A full composite matrix is written directly to style. Targeting the element
  // here would invoke CSSPlugin's individual-transform cache and retain old x/y.
  const setTransform=gsap.quickSetter(petal.style,'transform');
  // A single clock avoids chained phase eases repeatedly braking the petal.
  // No layout reads, filters, or geometric remeasurement during playback.
  tl.fromTo(clock,{time:open?0:PETAL_DURATION},{time:open?PETAL_DURATION:0,duration:PETAL_DURATION,ease:'none',immediateRender:false,onUpdate:()=>setTransform(transform(samplePetalPose(clock.time,g,eases)))},0);
  const segment=(target:gsap.TweenTarget,from:gsap.TweenVars,to:gsap.TweenVars,at:number,duration:number)=>{
    tl.fromTo(target,open?from:to,{...(open?to:from),duration,ease:'power2.inOut',immediateRender:false},open?at:PETAL_DURATION-at-duration);
  };
  segment(cover,{autoAlpha:0},{autoAlpha:1},PETAL_TIMING.coverIn,PETAL_TIMING.coverOpaque-PETAL_TIMING.coverIn);
  // Change only background framing beneath the existing fully opaque petal veil.
  tl.call(()=>host.classList.toggle('sanctuary-zoom-out',open),[],open?PETAL_TIMING.swap:PETAL_DURATION-PETAL_TIMING.swap);
  // Soften the lens close-up with the veil above the PNG. Conceal its exit
  // while fully covered, so oversized pixels never reappear during the reveal.
  segment(petal,{autoAlpha:1},{autoAlpha:0},PETAL_TIMING.coverOpaque,PETAL_TIMING.reveal-PETAL_TIMING.coverOpaque);
  segment(enclosure(host),{autoAlpha:1},{autoAlpha:0},PETAL_TIMING.swap,PETAL_TIMING.swapEnd-PETAL_TIMING.swap);
  segment(one(host,'.botanical-shadow'),{autoAlpha:.12},{autoAlpha:0},PETAL_TIMING.swap,PETAL_TIMING.swapEnd-PETAL_TIMING.swap);
  segment(cover,{autoAlpha:1},{autoAlpha:0},PETAL_TIMING.reveal,PETAL_TIMING.gone-PETAL_TIMING.reveal);
  tl.call(()=>{host.dataset.petalPhase=open?'revealed':'waiting-left';host.dataset.silkPhase=open?'revealed':'sealed';},[],PETAL_DURATION);
  return tl;
}

export function revealHeroReduced(host:HTMLElement) {
  // Preserve normal-flow reading mode: a short fade, no petal travel or tilt.
  gsap.to(host.querySelectorAll('.hero-architecture,.chamber-floor,.silk-drape,.botanical-shadow'),{autoAlpha:0,duration:.18,ease:'power2.out'});
  host.dataset.silkPhase='revealed';
  host.dataset.petalPhase='revealed';
}
