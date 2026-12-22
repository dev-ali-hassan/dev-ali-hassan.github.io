import gsap from 'gsap';
import {AURA_TIMING,QUALITY_DURATIONS,formatAuraCounter} from './auraTiming';
import {isQualityStage,type StoryStage,type QualityStage} from './cinematicState';

const mobileOffset=()=>innerWidth<=600?`${innerWidth*.12}px 0px`:'0px 0px';
const maskOpen='inset(0% 0% 0% 0%)',maskClosed='inset(0% 0% 100% 0%)';

/** Idempotent complete states, shared by navigation, resize and recovery. */
export function setFragranceAura(host:HTMLElement,stage:StoryStage){
  const active=isQualityStage(stage),$=(s:string)=>host.querySelector<HTMLElement>(s)!;
  gsap.set($('.fragrance-aura'),{autoAlpha:active?1:0,attr:{'aria-hidden':String(!active)}});
  host.querySelectorAll<HTMLElement>('.quality-scene').forEach(scene=>{
    const shown=active&&Number(scene.dataset.quality)===stage;
    scene.inert=!shown;scene.setAttribute('aria-hidden',String(!shown));
    gsap.set(scene,{autoAlpha:shown?1:0,y:0,clipPath:maskOpen});
    gsap.set(scene.querySelectorAll('.aura-reveal,.aura-letter'),{y:0,yPercent:shown?0:115});
    gsap.set(scene.querySelector('.aura-rule'),{scaleX:shown?1:0,transformOrigin:'left'});
  });
  $('.aura-counter').textContent=stage===2?'50':'00';
  gsap.set($('.aura-disclaimer'),{autoAlpha:stage===2?1:0});
  gsap.set($('.aura-reading-wash'),{autoAlpha:active?1:0});
  gsap.set($('.aura-glow'),{autoAlpha:active?.1:0});
  gsap.set($('.hero-copy'),{clipPath:active?maskClosed:maskOpen});
  gsap.set($('.scene-shade'),{opacity:active?.25:1});
  $('.hero-product').style.translate=active?mobileOffset():'0px 0px';
  gsap.set($('.aura-contact-shadow'),{opacity:active?.85:0});
  gsap.set(host.querySelectorAll('.aura-glass-sweep,.aura-edge-light'),{opacity:0});
  gsap.set($('.aura-ring'),{autoAlpha:stage===3?.62:0,scale:1,rotation:-16,transformOrigin:'center'});
  gsap.set($('.aura-ribbon'),{autoAlpha:stage===4?1:0,x:0,y:0,clipPath:maskOpen});
  gsap.set(host.querySelectorAll('.aura-ribbon-edge'),{strokeDasharray:1,strokeDashoffset:stage===4?0:1});
  gsap.set(host.querySelectorAll('.aura-ribbon-petal'),{autoAlpha:stage===4?.8:0,x:0,y:0,rotation:0});
  host.dataset.qualityPhase=active?'held':'inactive';
}

/** Each scene owns an entrance. Old copy is gone before new copy is revealed.
 * No ambient loops, camera movement, cap playback, or queued input callbacks. */
export function addQualityTransition(tl:gsap.core.Timeline,host:HTMLElement,from:StoryStage,to:StoryStage){
  const $=(s:string)=>host.querySelector<HTMLElement>(s)!;
  const outgoing=isQualityStage(from)?$(`[data-quality="${from}"]`):null;
  tl.call(()=>{host.dataset.qualityPhase=`${from}-to-${to}`;},[],0);
  if(outgoing){
    tl.to(outgoing,{autoAlpha:0,y:-6,duration:.28,ease:'power2.out'},0)
      .call(()=>{outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');},[],.28);
  }
  if(from===3)tl.to($('.aura-ring'),{autoAlpha:0,scale:1.025,duration:.3,ease:'power2.out'},0);
  if(from===4)tl.to($('.aura-ribbon'),{autoAlpha:0,x:-12,duration:.3,ease:'power2.out'},0);
  if(to===1){
    tl.to($('.aura-reading-wash'),{autoAlpha:0,duration:.5},.15)
      .to($('.aura-glow'),{autoAlpha:0,duration:.5},0)
      .to($('.scene-shade'),{opacity:1,duration:.5},.3)
      .to($('.hero-product').style,{translate:'0px 0px',duration:.5,ease:'power2.inOut'},.3)
      .to($('.aura-contact-shadow'),{opacity:0,duration:.5},.3)
      .fromTo($('.hero-copy'),{autoAlpha:1,y:-12,clipPath:maskClosed},{autoAlpha:1,y:0,clipPath:maskOpen,duration:.5,ease:'power2.out',immediateRender:false},.3);
    return tl.call(()=>setFragranceAura(host,1),[],.8);
  }
  const destination=to as QualityStage,scene=$(`[data-quality="${destination}"]`),duration=QUALITY_DURATIONS[destination];
  const reveal=(selector:string,at:number,time=.35)=>tl.fromTo(scene.querySelectorAll(selector),{y:0,yPercent:115},{y:0,yPercent:0,duration:time,ease:'power2.out',immediateRender:false},at);
  tl.set($('.fragrance-aura'),{autoAlpha:1,attr:{'aria-hidden':'false'}},0)
    .set(scene,{autoAlpha:0,y:0,clipPath:maskOpen},0)
    .set(scene.querySelectorAll('.aura-reveal,.aura-letter'),{y:0,yPercent:115},0)
    .set(scene.querySelector('.aura-rule'),{scaleX:0,transformOrigin:'left'},0)
    .set(scene,{autoAlpha:1},.4)
    .call(()=>{scene.inert=false;scene.setAttribute('aria-hidden','false');},[],.4);
  if(from===1){
    tl.fromTo($('.hero-copy'),{autoAlpha:1,y:0,clipPath:maskOpen},{autoAlpha:1,y:-12,clipPath:maskClosed,duration:.5,ease:'power2.out',immediateRender:false},0)
      .to($('.aura-reading-wash'),{autoAlpha:1,duration:.5},0)
      .to($('.scene-shade'),{opacity:.25,duration:.5},0)
      .to($('.hero-product').style,{translate:mobileOffset(),duration:.5,ease:'power2.inOut'},0)
      .to($('.aura-contact-shadow'),{opacity:.85,duration:.5},0)
      .fromTo($('.aura-glass-sweep'),{xPercent:-125,opacity:0},{xPercent:0,opacity:.5,duration:.22,immediateRender:false},0)
      .to($('.aura-glass-sweep'),{xPercent:125,opacity:0,duration:.28},.22);
  }
  reveal('.aura-category',.45,.35);
  tl.to(scene.querySelector('.aura-rule'),{scaleX:1,duration:.4,ease:'power2.out'},.55);
  if(destination===2){
    const count={value:0};
    tl.set($('.aura-disclaimer'),{autoAlpha:0},0)
      .fromTo(count,{value:0},{value:50,duration:AURA_TIMING.counterDuration,ease:'power1.inOut',immediateRender:false,onUpdate:()=>{$('.aura-counter').textContent=formatAuraCounter(count.value);}},AURA_TIMING.counter);
    reveal('.aura-counter',.65,.7);reveal('.aura-hour-letter',1.4,.3);reveal('.aura-support',1.65,.35);
    tl.to($('.aura-disclaimer'),{autoAlpha:1,duration:.3},1.9);
  }else{
    tl.fromTo(scene.querySelectorAll('.aura-letter'),{y:0,yPercent:115},{y:0,yPercent:0,duration:.65,stagger:.035,ease:'power2.out',immediateRender:false},.65);
    reveal('.aura-support',1.65,.35);
  }
  if(destination===3){
    tl.fromTo($('.aura-ring'),{autoAlpha:0,scale:.94,rotation:-20},{autoAlpha:.9,scale:1.045,rotation:-16,duration:1,ease:'sine.inOut',immediateRender:false},.35)
      .to($('.aura-ring'),{autoAlpha:.62,scale:1,duration:.85,ease:'sine.inOut'},1.35);
  }
  if(destination===4){
    tl.fromTo($('.aura-ribbon'),{autoAlpha:0,x:14,y:-4,clipPath:'inset(0% 0% 0% 100%)'},{autoAlpha:1,x:0,y:0,clipPath:maskOpen,duration:1.3,ease:'sine.inOut',immediateRender:false},.4)
      .fromTo(host.querySelectorAll('.aura-ribbon-edge'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.2,stagger:.07,ease:'sine.inOut',immediateRender:false},.45)
      .fromTo(host.querySelectorAll('.aura-ribbon-petal'),{autoAlpha:0,x:16,y:-12,rotation:-8},{autoAlpha:.8,x:0,y:0,rotation:0,duration:1.1,stagger:.14,ease:'sine.inOut',immediateRender:false},.9);
  }
  tl.to($('.aura-glow'),{autoAlpha:.5,duration:.55},.1)
    .to($('.aura-glow'),{autoAlpha:.1,duration:.5},duration-.5)
    .fromTo($('.aura-edge-light'),{opacity:0},{opacity:.4,duration:.18,immediateRender:false},duration-.5)
    .to($('.aura-edge-light'),{opacity:0,duration:.32},duration-.32)
    .call(()=>{host.dataset.qualityPhase='held';},[],duration);
  return tl;
}
