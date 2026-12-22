import {useId,useState,type KeyboardEvent} from 'react';
import type {QualityStage} from './cinematicState';
import './fragrance-aura.css';

export function AuraBottleEffects(){
  return <><div className="aura-contact-shadow" aria-hidden="true"/><div className="aura-bottle-effects" aria-hidden="true"><div className="aura-glass-sweep"/><div className="aura-edge-light"/></div></>;
}

function MaskedTitle({lines}:{lines:string[]}){
  return <h2 className="aura-title" aria-label={lines.join(' ')}>{lines.map((line,index)=><span className="aura-title-line" key={index} aria-hidden="true">{Array.from(line).map((letter,i)=><span className="aura-letter-window" key={i}><span className="aura-letter">{letter===' '?'\u00a0':letter}</span></span>)}</span>)}</h2>;
}

export function FragranceAura({reduced}:{reduced:boolean}) {
  const id=useId().replace(/:/g,''),gold=`aura-gold-${id}`,silk=`aura-silk-${id}`,[readingQuality,setReadingQuality]=useState<QualityStage>(2);
  function readingKeys(event:KeyboardEvent<HTMLButtonElement>){
    const current=Number(event.currentTarget.dataset.tab) as QualityStage;
    const next=event.key==='ArrowRight'?(current===4?2:current+1):event.key==='ArrowLeft'?(current===2?4:current-1):event.key==='Home'?2:event.key==='End'?4:null;
    if(next===null)return;event.preventDefault();setReadingQuality(next as QualityStage);event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus();
  }
  return <div className="fragrance-aura" aria-label="Fragrance story" aria-hidden={reduced?false:undefined} data-reading-quality={reduced?readingQuality:undefined}>
    <div className="aura-reading-wash" aria-hidden="true"/>
    <div className="aura-glow" aria-hidden="true"/>
    <svg className="aura-ring" viewBox="0 0 360 560" fill="none" aria-hidden="true"><defs><linearGradient id={gold} x1="0" y1="0" x2="360" y2="560" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF6DC"/><stop offset=".3" stopColor="#D6B17C" stopOpacity=".2"/><stop offset=".7" stopColor="#D6B17C"/><stop offset="1" stopColor="#FFF6DC" stopOpacity=".2"/></linearGradient></defs><ellipse cx="180" cy="280" rx="142" ry="230" stroke={`url(#${gold})`} strokeWidth="1.5"/><ellipse cx="180" cy="280" rx="150" ry="239" stroke={`url(#${gold})`} strokeWidth=".65" opacity=".5"/></svg>
    <svg className="aura-ribbon" viewBox="0 0 500 500" fill="none" aria-hidden="true"><defs><linearGradient id={silk} x1="80" y1="330" x2="420" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#E8D6D3" stopOpacity=".05"/><stop offset=".45" stopColor="#CFA9A7" stopOpacity=".52"/><stop offset=".7" stopColor="#FFF2E9" stopOpacity=".75"/><stop offset="1" stopColor="#E8D6D3" stopOpacity=".1"/></linearGradient></defs><g className="aura-ribbon-flow"><path className="aura-ribbon-silk" d="M430 95C290 5 330 260 190 220S15 240 68 350C27 261 94 202 190 238S303 37 430 95Z" fill={`url(#${silk})`}/><path className="aura-ribbon-edge" d="M430 95C290 5 330 260 190 220S15 240 68 350" stroke="#D6B17C" strokeOpacity=".8" strokeWidth="1.2" pathLength="1"/><path className="aura-ribbon-edge" d="M430 95C303 37 286 274 190 238S27 261 68 350" stroke="#FFF1D9" strokeWidth="1.4" pathLength="1"/>
    {[{x:175,y:225,r:28},{x:100,y:235,r:-32},{x:55,y:300,r:48}].map((p,i)=><g className="aura-ribbon-petal" key={i}><image href="/assets/passage-petal.png" x={p.x} y={p.y} width={i===0?30:24} height={i===0?30:24} transform={`rotate(${p.r} ${p.x+10} ${p.y+10})`}/></g>)}</g></svg>
    {reduced&&<div className="aura-reading-tabs" role="tablist" aria-label="Fragrance qualities">{([2,3,4] as const).map(stage=><button key={stage} role="tab" id={`${id}-tab-${stage}`} data-tab={stage} aria-selected={readingQuality===stage} aria-controls={`${id}-quality-${stage}`} tabIndex={readingQuality===stage?0:-1} onClick={()=>setReadingQuality(stage)} onKeyDown={readingKeys}>{stage===2?'Longevity':stage===3?'Concentration':'Character'}</button>)}</div>}
    <div className="aura-editorial">
      <section id={`${id}-quality-2`} className="quality-scene aura-longevity" data-quality="2" role={reduced?'tabpanel':undefined} aria-labelledby={reduced?`${id}-tab-2`:undefined} aria-label={reduced?undefined:'Longevity'} hidden={reduced&&readingQuality!==2} aria-hidden={reduced?readingQuality!==2:true} inert={reduced?readingQuality!==2:true}>
        <div className="aura-mask"><p className="aura-category aura-reveal">ÉLOIRE BLOOM · LONGEVITY</p></div><div className="aura-rule" aria-hidden="true"/>
        <h2 className="aura-hours" aria-label="50 hours, a fictional concept"><span className="aura-mask"><span className="aura-counter aura-reveal" aria-hidden="true">{reduced?'50':'00'}</span></span><span className="aura-mask"><span className="aura-hour-letter aura-reveal" aria-hidden="true">H</span></span></h2>
        <div className="aura-mask"><p className="aura-description aura-support aura-reveal">A lasting impression.</p></div>
        <p className="aura-disclaimer">50H is a fictional portfolio concept, not a verified longevity claim.</p>
      </section>
      <section id={`${id}-quality-3`} className="quality-scene aura-concentration" data-quality="3" role={reduced?'tabpanel':undefined} aria-labelledby={reduced?`${id}-tab-3`:undefined} aria-label={reduced?undefined:'Concentration'} hidden={reduced&&readingQuality!==3} aria-hidden={reduced?readingQuality!==3:true} inert={reduced?readingQuality!==3:true}>
        <div className="aura-mask"><p className="aura-category aura-reveal">ÉLOIRE BLOOM · CONCENTRATION</p></div><div className="aura-rule" aria-hidden="true"/>
        <MaskedTitle lines={['EAU DE','PARFUM']}/>
        <div className="aura-mask"><p className="aura-description aura-support aura-reveal">Signature concentration.</p></div>
      </section>
      <section id={`${id}-quality-4`} className="quality-scene aura-character" data-quality="4" role={reduced?'tabpanel':undefined} aria-labelledby={reduced?`${id}-tab-4`:undefined} aria-label={reduced?undefined:'Fragrance character'} hidden={reduced&&readingQuality!==4} aria-hidden={reduced?readingQuality!==4:true} inert={reduced?readingQuality!==4:true}>
        <div className="aura-mask"><p className="aura-category aura-reveal">ÉLOIRE BLOOM · CHARACTER</p></div><div className="aura-rule" aria-hidden="true"/>
        <MaskedTitle lines={['FLORAL','& MUSK']}/>
        <div className="aura-mask"><p className="aura-description aura-support aura-reveal">Rose · Iris · Soft Woods.</p></div>
      </section>
    </div>
  </div>;
}
