import gsap from 'gsap';
import {panoramaGeometry,isGardenStage} from './gardenGeometry';

const OPEN='inset(0% 0% 0% 0%)',CLOSED='inset(100% 0% 0% 0%)',BOTTLE_OPEN='inset(-2% -40% -15% -40%)';
export const COMPOSITION_MEET=1.05;
const query=(host:HTMLElement)=>(selector:string)=>host.querySelector<HTMLElement>(selector)!;
/** Only called after the current owned timeline has been cancelled. */
export function clearGardenTweens(host:HTMLElement){
  gsap.killTweensOf(host.querySelectorAll('.camera .sanctuary,.ingredient-scene,.ingredient-heading,.garden-note,.garden-note *,.garden-trail,.garden-trail path,.composition-copy,.composition-product,.composition-product *,.composition-essences,.composition-essences path,.essence-focus'));
}
function geometry(host:HTMLElement,stage:number){const camera=host.querySelector<HTMLElement>('.camera')!;return panoramaGeometry(camera.clientWidth,camera.clientHeight,stage);}
export function setPanorama(host:HTMLElement,stage:number){
  const $=query(host),pose=geometry(host,stage);
  gsap.set($('.camera'),{scale:1.015,xPercent:0});
  if(stage!==0)gsap.set($('.camera .sanctuary'),{width:pose.width,height:pose.width/(2171/724),x:pose.x});
  else gsap.set($('.camera .sanctuary'),{clearProps:'width,height,transform'});
  host.dataset.gardenPan=String(isGardenStage(stage)?pose.x:0);
}
function composePaths(host:HTMLElement){
  const svg=host.querySelector<SVGSVGElement>('.composition-essences')!,product=host.querySelector('.composition-product')!.getBoundingClientRect(),box=svg.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const x=(product.x+product.width*.5-box.x)/box.width*1000,top=(product.y-box.y)/box.height*600,h=product.height/box.height*600,w=product.width/box.width*1000,y=top+h,focusY=top+h*.5;
  const set=(s:string,d:string)=>svg.querySelector(s)!.setAttribute('d',d);
  set('.essence-rose',`M280 390C420 240 ${x-120} ${focusY-65} ${x} ${focusY}`);
  set('.essence-iris',`M390 460C550 360 ${x-95} ${focusY+65} ${x} ${focusY}`);
  set('.essence-wood',`M510 430C660 460 ${x+110} ${focusY-55} ${x} ${focusY}`);
  set('.essence-merged',`M${x-110} ${focusY+30}C${x+80} ${focusY-80} ${x+90} ${focusY+80} ${x-55} ${focusY+8}S${x+30} ${focusY-25} ${x} ${focusY}`);
  const focus=svg.querySelector('.essence-focus')!;focus.setAttribute('cx',String(x));focus.setAttribute('cy',String(focusY));
  gsap.set(svg.querySelector('.essence-merged'),{svgOrigin:`${x} ${focusY}`,scale:1});
  set('.essence-bottle-contour',`M${x} ${y}H${x-w*.42}Q${x-w*.5} ${y} ${x-w*.5} ${y-h*.06}V${top+h*.31}Q${x-w*.5} ${top+h*.27} ${x-w*.23} ${top+h*.24}V${top+h*.17}L${x-w*.4} ${top+h*.12}V${top+h*.03}Q${x} ${top-h*.015} ${x+w*.4} ${top+h*.03}V${top+h*.12}L${x+w*.23} ${top+h*.17}V${top+h*.24}Q${x+w*.5} ${top+h*.27} ${x+w*.5} ${top+h*.31}V${y-h*.06}Q${x+w*.5} ${y} ${x+w*.42} ${y}Z`);
}
/** One authoritative settled state for navigation, interruption, and resize. */
export function setGardenState(host:HTMLElement,stage:number){
  const $=query(host),active=isGardenStage(stage);host.dataset.gardenActive=String(active);
  setPanorama(host,stage);
  const ingredient=stage>=20&&stage<=22,scene=$('.ingredient-scene');
  scene.inert=!ingredient;scene.setAttribute('aria-hidden',String(!ingredient));
  gsap.set(scene,{autoAlpha:ingredient?1:0,x:0,y:0,scale:1,clipPath:OPEN});
  gsap.set($('.ingredient-heading'),{autoAlpha:ingredient?1:0,x:0,y:0,scale:1,clearProps:'clipPath'});
  gsap.set($('.composition-copy'),{autoAlpha:stage===23?1:0,x:0,y:0,scale:1,clearProps:'clipPath'});
  gsap.set($('.composition-product'),{autoAlpha:stage===23?1:0,x:0,y:0,scale:1,rotation:0,clipPath:stage===23?BOTTLE_OPEN:CLOSED});
  if(active){gsap.set($('.scene-shade'),{opacity:0});gsap.set($('.botanical-wash'),{autoAlpha:0});}
  host.querySelectorAll<HTMLElement>('.garden-note').forEach(note=>{
    const shown=Number(note.dataset.gardenNote)===stage;
    note.inert=!shown;note.setAttribute('aria-hidden',String(!shown));
    gsap.set(note,{autoAlpha:shown?1:0,x:0,y:0,scale:1,rotation:0,clipPath:OPEN});
    gsap.set(note.querySelector('.garden-grounding'),{autoAlpha:1,x:0,y:0,scale:1,rotation:0,rotationY:0,clipPath:OPEN});
    gsap.set(note.querySelector('.garden-copy'),{autoAlpha:1,x:0,y:0,scale:1,clearProps:'clipPath'});
    gsap.set(note.querySelectorAll('.garden-note-labels li'),{autoAlpha:1,y:0});
    const crown=note.querySelector('.garden-crown');
    if(crown)gsap.set(crown,{scale:1,rotation:0,rotationY:0,clipPath:OPEN,transformOrigin:'50% 60%'});
  });
  gsap.set(host.querySelectorAll('.garden-petal,.wood-sunlight'),{autoAlpha:0,x:0,y:0,rotation:0});
  gsap.set($('.garden-trail'),{autoAlpha:0,scaleX:1});
  gsap.set(host.querySelectorAll('.fragrance-current,.fragrance-current-edge,.wood-scent path'),{strokeDasharray:1,strokeDashoffset:1});
  gsap.set($('.composition-product'),{clipPath:stage===23?BOTTLE_OPEN:CLOSED});
  gsap.set($('.composition-essences'),{autoAlpha:0,scale:1,rotation:0});
  gsap.set($('.essence-focus'),{autoAlpha:0});
  gsap.set($('.composition-highlight>i'),{autoAlpha:0,xPercent:-65});
  gsap.set(host.querySelectorAll('.composition-essences path'),{strokeDasharray:1,strokeDashoffset:1,opacity:1});
  composePaths(host);
}
function trail(tl:gsap.core.Timeline,host:HTMLElement,direction:number){
  const $=query(host),paths=host.querySelectorAll('.fragrance-current,.fragrance-current-edge');
  tl.set($('.garden-trail'),{autoAlpha:.5,scaleX:direction},.12)
    .fromTo(paths,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.05,stagger:.05,ease:'sine.inOut',immediateRender:false},.12)
    .to($('.garden-trail'),{autoAlpha:0,duration:.4},1.15);
}
function revealNote(tl:gsap.core.Timeline,host:HTMLElement,stage:number,direction:number,at:number){
  const note=host.querySelector<HTMLElement>(`[data-garden-note="${stage}"]`)!;
  const $=(s:string)=>note.querySelector<HTMLElement>(s)!;
  tl.set($('.garden-copy'),{autoAlpha:0,y:8},0)
    .set(note.querySelectorAll('.garden-note-labels li'),{autoAlpha:0,y:4},0)
    .set(note,{autoAlpha:1},at)
    .call(()=>{note.inert=false;note.setAttribute('aria-hidden','false');},[],at)
    .fromTo($('.garden-grounding'),{autoAlpha:1,x:direction*6,y:5,clipPath:CLOSED},{autoAlpha:1,x:0,y:0,clipPath:OPEN,duration:.6,ease:'power3.out',immediateRender:false},at)
    .fromTo($('.garden-copy'),{autoAlpha:0,y:8},{autoAlpha:1,y:0,duration:.45,ease:'power3.out',immediateRender:false},at)
    .fromTo(note.querySelectorAll('.garden-note-labels li'),{autoAlpha:0,y:4},{autoAlpha:1,y:0,duration:.3,stagger:.06,ease:'power3.out',immediateRender:false},at+.75);
  if(stage===20){
    tl.fromTo($('.garden-crown'),{scale:.99,rotation:-.4,clipPath:CLOSED},{scale:1,rotation:0,clipPath:OPEN,duration:.8,ease:'sine.inOut',transformOrigin:'50% 60%',immediateRender:false},at+.14);
    note.querySelectorAll('.garden-petal').forEach((petal,i)=>{
      tl.fromTo(petal,{autoAlpha:0,x:0,y:0,rotation:-10+i*7},{autoAlpha:.6,duration:.15,immediateRender:false},at+.65+i*.08)
        .to(petal,{x:direction*(20+i*14),y:18+i*8,rotation:16+i*8,duration:.6,ease:'sine.inOut'},at+.65+i*.08)
        .to(petal,{autoAlpha:0,duration:.15},at+1.1+i*.08);
    });
  }
  if(stage===21)tl.fromTo($('.garden-crown'),{scale:.995,rotation:-.5,rotationY:3,clipPath:'inset(0% 0% 85% 0%)'},{scale:1,rotation:0,rotationY:0,clipPath:OPEN,duration:.95,ease:'sine.inOut',transformOrigin:'50% 60%',immediateRender:false},at+.14);
  if(stage===22){
    tl.fromTo($('.wood-sunlight'),{autoAlpha:0,xPercent:-85},{autoAlpha:.4,xPercent:0,duration:.35,ease:'sine.inOut',immediateRender:false},at+.35)
      .to($('.wood-sunlight'),{autoAlpha:0,xPercent:85,duration:.4,ease:'sine.inOut'},at+.7)
      .fromTo(note.querySelectorAll('.wood-scent path'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.55,stagger:.04,ease:'sine.inOut',immediateRender:false},at+.8)
      .to(note.querySelector('.wood-scent'),{opacity:0,duration:.2},at+1.2);
    tl.set(note.querySelector('.wood-scent'),{opacity:.4},at+.75);
  }
}
/** Adds choreography to the existing owned timeline. Never owns input or locks. */
export function addGardenTransition(tl:gsap.core.Timeline,host:HTMLElement,from:number,to:number,onHandoff:()=>void=()=>{}){
  const $=query(host),direction=to>from?1:-1;
  host.dataset.gardenActive='true';
  const start=geometry(host,from),end=geometry(host,to);
  // Cover the new camera frame before the timeline's first painted frame.
  gsap.set($('.camera .sanctuary'),{width:start.width,height:start.width/(2171/724),x:start.x});
  tl.to($('.camera .sanctuary'),{x:end.x,duration:1.8,ease:'sine.inOut'},0)
    .to($('.scene-shade'),{opacity:0,duration:.5},0)
    .set($('.botanical-wash'),{autoAlpha:0},0);
  const old=host.querySelector<HTMLElement>(`[data-garden-note="${from}"]`);
  if(old){
    tl.to(old.querySelector('.garden-copy'),{autoAlpha:0,y:-4,duration:.32,ease:'sine.inOut'},0)
      .to(old.querySelector('.garden-grounding'),{y:3,x:-direction*6,autoAlpha:0,clipPath:'inset(0% 0% 100% 0%)',duration:.32,ease:'sine.inOut'},0)
      .set(old,{autoAlpha:0},.32)
      .call(()=>{old.inert=true;old.setAttribute('aria-hidden','true');},[],.32);
  }
  if(!isGardenStage(from)){
    tl.to(host.querySelectorAll('.fragrance-aura,.hero-copy,.hero-product'),{autoAlpha:0,duration:.4},0)
      .set($('.hero-environment'),{autoAlpha:0},.4)
      .set($('.ingredient-scene'),{autoAlpha:1,attr:{'aria-hidden':'false'}},.4)
      .call(()=>{$('.ingredient-scene').inert=false;},[],.4)
      .fromTo($('.ingredient-heading'),{autoAlpha:0,y:6},{autoAlpha:1,y:0,duration:.6,immediateRender:false},.65);
  }
  trail(tl,host,direction);
  if(from===23){
    composePaths(host);
    tl.set($('.composition-essences'),{autoAlpha:.7},0)
      .fromTo(host.querySelectorAll('.essence-source,.essence-merged,.essence-bottle-contour'),{strokeDashoffset:0},{strokeDashoffset:1,duration:1,ease:'sine.inOut',immediateRender:false},0)
      .to($('.composition-product'),{clipPath:CLOSED,duration:.6,ease:'sine.inOut'},0)
      .to($('.composition-copy'),{autoAlpha:0,y:-6,duration:.3},0)
      .to($('.composition-essences'),{autoAlpha:0,duration:.25},.55)
      .set($('.ingredient-scene'),{autoAlpha:1,attr:{'aria-hidden':'false'}},.6)
      .call(()=>{$('.ingredient-scene').inert=false;},[],.6)
      .to($('.ingredient-heading'),{autoAlpha:1,duration:.4},.6);
  }
  if(to>=20&&to<=22){const handoff=from===23?.6:!isGardenStage(from)?.42:.32;tl.call(onHandoff,[],handoff);revealNote(tl,host,to,direction,handoff);}
  if(to===4)tl.call(onHandoff,[],1.3);
  if(to===23){
    composePaths(host);
    tl.to($('.ingredient-heading'),{autoAlpha:0,duration:.35},0)
      .set($('.composition-essences'),{autoAlpha:.85},.18)
      .call(onHandoff,[],.32)
      .fromTo(host.querySelectorAll('.essence-source'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.65,stagger:.06,ease:'sine.inOut',immediateRender:false},.18)
      .fromTo($('.essence-merged'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.5,ease:'sine.inOut',immediateRender:false},.55)
      .to(host.querySelectorAll('.essence-source'),{opacity:0,duration:.2},COMPOSITION_MEET)
      .to($('.essence-merged'),{scale:.12,duration:.23,ease:'sine.inOut'},COMPOSITION_MEET-.23)
      .to($('.essence-focus'),{autoAlpha:.6,duration:.1},COMPOSITION_MEET-.1)
      .fromTo($('.essence-bottle-contour'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.4,ease:'sine.inOut',immediateRender:false},COMPOSITION_MEET)
      .set($('.composition-product'),{autoAlpha:1,clipPath:CLOSED,y:0,scale:1},COMPOSITION_MEET)
      .to($('.composition-product'),{clipPath:BOTTLE_OPEN,duration:.65,ease:'sine.inOut'},COMPOSITION_MEET)
      .to($('.essence-focus'),{autoAlpha:0,duration:.2},COMPOSITION_MEET+.1)
      .fromTo($('.composition-copy'),{autoAlpha:0,y:8},{autoAlpha:1,y:0,duration:.45,ease:'power3.out',immediateRender:false},.32)
      .fromTo($('.composition-highlight>i'),{autoAlpha:0,xPercent:-65},{autoAlpha:.35,xPercent:0,duration:.25,ease:'sine.inOut',immediateRender:false},1.45)
      .to($('.composition-highlight>i'),{autoAlpha:0,xPercent:65,duration:.25,ease:'sine.inOut'},1.7)
      .to($('.composition-essences'),{autoAlpha:0,duration:.25},1.7);
  }
  return tl;
}
export function prepareGardenPortal(host:HTMLElement,stage:number){
  const $=query(host),rect=$('.garden-portal').getBoundingClientRect(),frame=$('.stage'),bar=parseFloat(getComputedStyle(host).getPropertyValue('--hero-bar'))||44;
  const height=isGardenStage(stage)?Math.max(frame.clientHeight*.92,frame.clientHeight-bar):rect.height,pose=panoramaGeometry(rect.width,height,isGardenStage(stage)?stage:23);
  gsap.set($('.garden-portal-background>img'),{width:pose.width,height:pose.width/(2171/724),x:pose.x});
}
