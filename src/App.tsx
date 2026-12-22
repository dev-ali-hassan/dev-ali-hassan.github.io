import { useEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { Bottle, Emblem } from './Bottle';
import {BotanicalJourney,GardenPortal} from './BotanicalJourney';
import {gardenChapterIndex} from './gardenGeometry';
import { FlowBottle, type FlowBottleHandle } from './FlowBottle';
import { useCinematicSteps, CHAPTERS, NEXT, visualStage } from './useCinematicSteps';
import { isEditorialStage, isNavigableStage } from './cinematicState';
import Collection from './Collection';
import { HeroEnclosure, HeroPetals } from './HeroEnclosure';
import { revealHeroReduced } from './heroUnveiling';
import { PetalPassage } from './PetalPassage';
import { SilkCursor } from './SilkCursor';
import { FragranceAura, AuraBottleEffects } from './FragranceAura';
import { SiteHeader } from './SiteHeader';



function IndependentPearl({disabled}:{disabled:boolean}){
  const pearl=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    if(disabled)return;
    const edge=()=>document.documentElement.clientWidth;
    const ctx=gsap.context(()=>{
      gsap.set(pearl.current,{x:edge()-46,y:innerHeight*.3,xPercent:-50,yPercent:-50,autoAlpha:.72,scale:.92});
      const drift=gsap.timeline({repeat:-1,repeatRefresh:true,defaults:{ease:'sine.inOut'}})
        .to(pearl.current,{x:()=>edge()-67,y:()=>innerHeight*.43,scale:1.04,opacity:.84,duration:8})
        .to(pearl.current,{x:()=>edge()-40,y:()=>innerHeight*.57,scale:.94,opacity:.64,duration:7},'+=1.1')
        .to(pearl.current,{x:()=>edge()-60,y:()=>innerHeight*.69,scale:1,opacity:.8,duration:8})
        .to(pearl.current,{x:()=>edge()-46,y:()=>innerHeight*.3,scale:.92,opacity:.72,duration:10},'+=.9');
      const visibility=()=>document.hidden?drift.pause():drift.resume();
      const resize=()=>{drift.pause();gsap.set(pearl.current,{x:edge()-46,y:innerHeight*.3});drift.invalidate().restart();};
      document.addEventListener('visibilitychange',visibility);
      window.addEventListener('resize',resize);
      return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);};
    });
    return()=>ctx.revert();
  },[disabled]);
  return <img ref={pearl} className="traveling-orb independent-pearl" width="256" height="256" src="/assets/fragrance-orb.webp" alt="" aria-hidden="true"/>;
}

function Mist(){
  return <div className="mist-effects" aria-hidden="true"><div className="mist-source"/><div className="mist-stream"/><div className="mist-cover"><div className="cloud-texture"/></div></div>;
}

function HeroControlArrow({back=false}:{back?:boolean}){
  return <svg className="hero-control-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={back?'M19 12H5M10 7L5 12L10 17':'M5 12H19M14 7L19 12L14 17'} stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function App(){
  const [userReduced,setUserReduced]=useState(()=>{try{return localStorage.getItem('eloire-motion')==='reduced';}catch{return false;}});
  const [systemReduced,setSystemReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const reduced=userReduced||systemReduced;
  const [reducedUnveiled,setReducedUnveiled]=useState(false);
  const root=useRef<HTMLDivElement>(null),flow=useRef<FlowBottleHandle>(null);
  const {stage,status,step,goTo}=useCinematicSteps(root,flow,reduced);
  useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setSystemReduced(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  useEffect(()=>{const header=root.current?.querySelector('header');const update=()=>header?.classList.toggle('has-scrolled',scrollY>30);update();window.addEventListener('scroll',update,{passive:true});return()=>window.removeEventListener('scroll',update);},[]);
  function toggleMotion(){const next=!userReduced;setUserReduced(next);try{localStorage.setItem('eloire-motion',next?'reduced':'full');}catch{}}
  function navigate(e:MouseEvent<HTMLDivElement>){
    const anchor=(e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');if(!anchor||reduced||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const href=anchor.getAttribute('href');const destination=anchor.dataset.step?Number(anchor.dataset.step):href==='#top'?0:href==='#story'?20:href==='#collection'?10:href==='#closing'?11:null;
    if(destination!==null&&isNavigableStage(destination)){e.preventDefault();history.replaceState(null,'',href||'#top');goTo(destination);}
  }
  return <div ref={root} className={reduced?'hero-redesign reduced-motion':'hero-redesign'} data-stage={stage} data-visual-stage={visualStage(stage)} data-transition={status==='transitioning'?'running':'idle'} onClickCapture={navigate}>
    <a className="skip-link" href="#collection">Skip to fragrances</a>
    <SiteHeader stage={stage}/>
    <main>
      <section className="journey" id="top" aria-label="The fragrance journey"><div className="stage" aria-label="Cinematic fragrance story">
        <div className="camera extended-panorama"><img className="sanctuary" src="/assets/sanctuary-extended.webp" width="2171" height="724" alt="Éloire's extended panorama, framed on the right sanctuary with marble, clouds, mountains and the distant angel" fetchPriority="high"/></div>
        <div className="scene-shade"/>
        <HeroEnclosure/>
        <div className="hero-copy"><p className="eyebrow">ÉLOIRE BLOOM · EAU DE PARFUM</p><h1>A fragrance<br/><em>awakens.</em></h1><p className="hero-intro">A quiet encounter with nature.<br/>An impression that stays.</p><a className="scroll-cue" href="#story" data-step="1"><span className="scroll-line"/><span>SCROLL TO UNVEIL</span></a></div>
        <div className="hero-product"><div className="hero-contact-shadow" aria-hidden="true"/><FlowBottle ref={flow}/><AuraBottleEffects/><div className="hero-reflection" aria-hidden="true"><img src="/assets/bloom-photo.webp" width="422" height="1200" alt=""/></div><HeroPetals/><div className="product-light" aria-hidden="true"/></div>
        <FragranceAura reduced={reduced}/>
        {reduced&&<button className="reduced-unveil" disabled={reducedUnveiled} onClick={()=>{if(root.current)revealHeroReduced(root.current);setReducedUnveiled(true);}}>{reducedUnveiled?'Sanctuary revealed':'Reveal the sanctuary'} <span aria-hidden="true">↗</span></button>}
        <div className="botanical-wash"/>
        <BotanicalJourney/>
        <div className="composition-copy story-scene"><p className="eyebrow">L’ART DU PARFUM</p><h2>Nature,<br/><em>composed.</em></h2><p>From the first petal to the final note.<br/>A world of feeling, held in glass.</p></div>
        <div className="composition-product story-scene"><div className="composition-contact" aria-hidden="true"/><Bottle/><div className="composition-highlight" aria-hidden="true"><i/></div><div className="composition-reflection" aria-hidden="true"><img src="/assets/bloom-photo.webp" width="422" height="1200" alt=""/></div></div>
        <div className="cinema-controls"><div className="chapter-readout"><span className="chapter-index">{gardenChapterIndex(stage)}</span><span className="chapter-name" aria-live="polite">{CHAPTERS[stage]}</span></div><p className="gesture-hint">ONE GESTURE. ONE DISCOVERY.</p><div className="stage-buttons"><button onClick={()=>step(-1)} disabled={stage===0||status==='transitioning'} aria-label="Previous story stage">{stage===0?<HeroControlArrow back/>:'←'}</button><button className="next-stage" onClick={()=>step(1)} disabled={status==='transitioning'} aria-label={`Next: ${NEXT[stage]}`}><span>{NEXT[stage]}</span>{stage===0?<HeroControlArrow/>:' →'}</button></div></div>
      </div></section>
      <div className="editorial-ending" inert={!reduced&&!isEditorialStage(stage)}>
      <Collection/>
      <section className="closing" id="closing" aria-labelledby="closing-heading"><img src="/assets/sanctuary.webp" width="2048" height="672" loading="lazy" alt="The familiar Éloire sanctuary in golden morning light"/><div className="closing-shade"/><div className="closing-content"><Emblem className="closing-emblem"/><p className="closing-wordmark">ÉLOIRE</p><p className="eyebrow">MAISON DE PARFUM</p><h2 id="closing-heading">Where nature<br/>becomes <em>fragrance.</em></h2><a className="text-button" href="#collection">Discover your fragrance <span>↗</span></a></div><footer><span>© ÉLOIRE 2026</span><span>A FICTIONAL MAISON · A PORTFOLIO CONCEPT</span><button className="motion-toggle" onClick={toggleMotion} disabled={systemReduced} aria-pressed={reduced}>{systemReduced?'Reduced motion (system)':reduced?'Enable motion':'Reduce motion'}</button><a href="#top">Back to the beginning ↑</a></footer></section>
      </div>
    </main><GardenPortal/><PetalPassage/><Mist/><IndependentPearl disabled={reduced}/><SilkCursor disabled={reduced}/>
  </div>;
}
