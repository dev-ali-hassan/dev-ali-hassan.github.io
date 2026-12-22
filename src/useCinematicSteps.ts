import {useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {flushSync} from 'react-dom';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrollToPlugin} from 'gsap/ScrollToPlugin';
import {adjacentStage,GestureGate,normalizeWheelDelta,isEditorialStage,isLegacyStage,isNavigableStage,type StoryStage,type TransitionState} from './cinematicState';
import type {FlowBottleHandle} from './FlowBottle';
import {addHeroUnveiling,PETAL_DURATION,PETAL_TIMING,preloadHeroPassage,setHeroUnveiling} from './heroUnveiling';
import {addQualityTransition,setFragranceAura} from './qualityScenesMotion';
import {createScrollDiagnostics} from './scrollDiagnostics';
import {createOwnedAnimation} from './ownedAnimation';
import {addGardenTransition,setGardenState,setPanorama,prepareGardenPortal,clearGardenTweens} from './gardenJourneyMotion';
import {isGardenStage} from './gardenGeometry';
import {addCompositionCollectionHandoff,resetCollectionHandoff} from './collectionHandoff';

gsap.registerPlugin(ScrollTrigger,ScrollToPlugin);
export const CHAPTERS:Record<StoryStage,string>={0:'The unveiling',1:'The sanctuary',2:'Longevity',3:'Concentration',4:'Floral & Musk',10:'The collection',11:'The maison',20:'The rose garden',21:'The soul of iris',22:'Sandalwood',23:'Nature, composed'};
export const NEXT:Record<StoryStage,string>={0:'Follow the petal',1:'Discover longevity',2:'Eau de Parfum',3:'Floral & Musk',4:'Enter the garden',10:'The art of Éloire',11:'Return to the beginning',20:'Discover iris',21:'Discover sandalwood',22:'Compose the fragrance',23:'Meet the collection'};
export const visualStage=(stage:StoryStage)=>stage===3||stage===4?2:stage;

export function useCinematicSteps(root:RefObject<HTMLDivElement|null>,flow:RefObject<FlowBottleHandle|null>,reduced:boolean){
  const [view,setView]=useState<{stage:StoryStage;status:TransitionState}>(()=>({stage:location.hash==='#collection'?10:location.hash==='#closing'?11:location.hash==='#story'?20:0,status:'idle'}));
  const {stage,status}=view,stageRef=useRef<StoryStage>(stage);
  const request=useRef<(stage:StoryStage,force?:boolean)=>void>(()=>{});
  const step=(direction:1|-1)=>request.current(adjacentStage(stageRef.current,direction));
  useLayoutEffect(()=>{
    const node=root.current;if(!node)return;const host=node;
    const debug=createScrollDiagnostics(host);debug('listeners:mount');
    const $=(s:string)=>host.querySelector<HTMLElement>(s)!,$$=(s:string)=>gsap.utils.toArray<HTMLElement>(s,host);
    if(reduced){
      resetCollectionHandoff(host);
      setGardenState(host,20);
      gsap.set($$('.composition-copy,.composition-product'),{autoAlpha:1});
      $$('.garden-note').forEach(note=>{note.inert=false;note.removeAttribute('aria-hidden');gsap.set(note,{autoAlpha:1});});
      setHeroUnveiling(host,false);setView(previous=>({...previous,status:'free'}));
      $('.fragrance-aura').setAttribute('aria-hidden','false');
      $$('.quality-scene').forEach(node=>{const shown=node.dataset.quality===($('.fragrance-aura').dataset.readingQuality||'2');node.inert=!shown;node.setAttribute('aria-hidden',String(!shown));});
      $('.ingredient-scene').inert=false;$('.ingredient-scene').removeAttribute('aria-hidden');
      request.current=target=>document.getElementById(target===11?'closing':target===10?'collection':isLegacyStage(target)?'story':'top')?.scrollIntoView();
      return()=>{request.current=()=>{};};
    }
    const gate=new GestureGate();let busy=false,disposed=false,token=0,returnScene:StoryStage=23;
    const passageReady=preloadHeroPassage(host).then(()=>true,()=>{host.dataset.petalLoadError='true';return false;});
    let active:ReturnType<typeof createOwnedAnimation>|null=null,scrollTween:ReturnType<typeof createOwnedAnimation>|null=null,targetStage=stageRef.current;
    // The only active-stage writer. The ref is its synchronous mirror for input;
    // React labels, CSS framing and the DOM all receive the same committed value.
    const sync=(value:StoryStage)=>{
      const changed=stageRef.current!==value;stageRef.current=value;
      // GSAP callbacks run outside React. Commit labels and CSS framing in the
      // same handoff before measuring or exposing the incoming scene.
      if(changed)flushSync(()=>setView(previous=>({...previous,stage:value})));
      host.dataset.stage=String(value);host.dataset.visualStage=String(visualStage(value));document.documentElement.classList.toggle('cinema-locked',!isEditorialStage(value));
    };
    const running=(value:boolean)=>{busy=value;flushSync(()=>setView(previous=>({...previous,status:value?'transitioning':isEditorialStage(stageRef.current)?'free':'idle'})));host.dataset.transition=value?'running':'idle';value?gate.start():gate.complete();debug(value?'lock:start':'lock:release',{requested:targetStage,gesture:gate.snapshot});};
    const snapshot=(current:StoryStage,keepCover=false)=>{
      if(!keepCover)resetCollectionHandoff(host);
      const sanctuary=current<=4;
      setHeroUnveiling(host,current!==0);gsap.set($('.hero-environment'),{autoAlpha:sanctuary?1:0});
      gsap.set($('.hero-copy'),{autoAlpha:current<=1?1:0,y:0});gsap.set($('.hero-product'),{autoAlpha:sanctuary?1:0});
      gsap.set($('.static-product'),{autoAlpha:sanctuary?1:0});gsap.set($('.flow-portrait'),{autoAlpha:0});
      setFragranceAura(host,current);
      if(sanctuary)gsap.set($('.camera'),{scale:1.015,xPercent:0});
      gsap.set($('.scroll-cue'),{autoAlpha:current===0?1:0});gsap.set($('.botanical-wash'),{autoAlpha:0});
      setGardenState(host,current);
      if(!keepCover)gsap.set($$('.mist-source,.mist-stream,.mist-cover,.garden-portal'),{autoAlpha:0,scale:1,x:0,y:0});
      flow.current?.hold(false);
    };
    const commitScene=(value:StoryStage,keepCover=false)=>{sync(value);snapshot(value,keepCover);};
    const runAnimation=async(build:(tl:gsap.core.Timeline)=>void,scrolling=false)=>{
      const owned=createOwnedAnimation(build,{event:debug,hidden:()=>document.hidden,visibilityTarget:document});
      if(scrolling)scrollTween=owned;else active=owned;
      try{const result=await owned.finished;if(result.status!=='completed')throw result.error??new Error('Animation interrupted');}
      finally{if(scrolling&&scrollTween===owned)scrollTween=null;if(!scrolling&&active===owned)active=null;debug('animation:cleanup',{requested:targetStage});}
    };
    const timeline=(build:(tl:gsap.core.Timeline)=>void)=>runAnimation(build);
    const scrollTo=(id:string,duration=1.1)=>runAnimation(tl=>{tl.to(window,{scrollTo:{y:document.getElementById(id)!,offsetY:0,autoKill:false},duration,ease:'power2.inOut'});},true);
    const transition=async(destination:StoryStage,force=false)=>{
      if(!isNavigableStage(destination)||disposed||(busy&&!force)||(!busy&&destination===stageRef.current))return;
      if(busy&&host.dataset.transitionPhase==='petal'&&destination===targetStage)return;
      if(force){
        token++;active?.cancel();scrollTween?.cancel();flow.current?.cancel();gate.reset();
        // A new timeline always starts from a complete committed scene, never a
        // mixture of the old exit and the cancelled destination's entrance.
        clearGardenTweens(host);commitScene(stageRef.current);
        if(destination===stageRef.current){targetStage=destination;host.dataset.transitionPhase='idle';running(false);debug('transition:restored-current',{requested:destination});return;}
      }
      const run=++token,from=stageRef.current;let settledByPetal=false;targetStage=destination;running(true);
      debug('transition:start',{from,requested:destination,run});
      try{
        if((from===23&&destination===10)||(from===10&&destination===23)){
          returnScene=23;host.dataset.transitionPhase='collection';prepareGardenPortal(host,23);
          await timeline(tl=>addCompositionCollectionHandoff(tl,host,destination===10,()=>{if(run===token&&!disposed)commitScene(destination,true);}));
        }else if(isEditorialStage(destination)){
          if(!isEditorialStage(from)){returnScene=from;prepareGardenPortal(host,from);await timeline(tl=>tl.to($('.garden-portal'),{autoAlpha:1,duration:.5,ease:'sine.inOut'}).call(()=>commitScene(destination,true),[],.5));}
          if(run!==token||disposed)return;
          sync(destination);await scrollTo(destination===11?'closing':'collection');
          if(run!==token||disposed)return;
          await timeline(tl=>tl.to($('.garden-portal'),{autoAlpha:0,duration:.7,ease:'sine.inOut'}));
        }else if(isEditorialStage(from)){
          prepareGardenPortal(host,destination);await timeline(tl=>tl.to($('.garden-portal'),{autoAlpha:1,duration:.45,ease:'sine.inOut'}));
          if(run!==token||disposed)return;
          commitScene(destination,true);await scrollTo('top');
          if(run!==token||disposed)return;
          sync(destination);await timeline(tl=>tl.to($('.garden-portal'),{autoAlpha:0,duration:.65,ease:'sine.inOut'}));
        }else if((from===0&&destination===1)||(from===1&&destination===0)){
          const open=destination===1;host.dataset.transitionPhase='petal';
          if(!await passageReady||run!==token||disposed)return;
          host.dataset.petalPhase=open?'entering-left':'returning';
          await timeline(tl=>{
            addHeroUnveiling(tl,host,open);
            // Stage layout and panorama framing must settle under the opaque
            // petal. Reapplying the full scene after reveal causes a visible jump.
            tl.call(()=>{if(run===token&&!disposed){sync(destination);setPanorama(host,destination);}},[],open?PETAL_TIMING.swap:PETAL_DURATION-PETAL_TIMING.swap);
            tl.to($('.scroll-cue'),{autoAlpha:open?0:1,duration:.3},open?0:PETAL_DURATION-.3);
          });
          settledByPetal=true;
        }else if(from>=1&&from<=4&&destination>=1&&destination<=4&&Math.abs(destination-from)===1){
          host.dataset.transitionPhase='quality';await timeline(tl=>addQualityTransition(tl,host,from,destination));
        }else if(isGardenStage(destination)||(isGardenStage(from)&&destination===4)){
          host.dataset.transitionPhase='garden';
          await timeline(tl=>{
            addGardenTransition(tl,host,from,destination,()=>{if(run===token&&!disposed){sync(destination);debug('scene:handoff',{from,requested:destination,run});}});
            if(destination===4)tl.call(()=>setFragranceAura(host,4),[],1.3)
              .fromTo($('.hero-product'),{autoAlpha:0},{autoAlpha:1,duration:.7,ease:'sine.inOut',immediateRender:false},1.3)
              .fromTo($('.fragrance-aura'),{autoAlpha:0},{autoAlpha:1,duration:.7,ease:'sine.inOut',immediateRender:false},1.3);
          });
        }else{
          // Explicit navigation shortcuts crossfade, never fake a camera journey or spray.
          await timeline(tl=>tl.to($('.mist-cover'),{autoAlpha:1,duration:.2}).call(()=>commitScene(destination,true),[],.2).to($('.mist-cover'),{autoAlpha:0,duration:.25},.2));
        }
        if(run!==token||disposed)return;
        if(!settledByPetal)commitScene(destination);
        debug('transition:complete',{requested:destination,run});
      }catch(error){
        debug('transition:recovery',{requested:destination,run,error:error instanceof Error?error.message:String(error)});
        if(run===token&&!disposed){
          try{clearGardenTweens(host);commitScene(destination);window.scrollTo(0,isEditorialStage(destination)?document.getElementById(destination===11?'closing':'collection')!.offsetTop:0);}
          catch(recoveryError){debug('transition:recovery-failed',{error:String(recoveryError)});try{commitScene(from);}catch{/* Unlock even if a removed DOM node prevents recovery. */}}
        }
      }finally{if(run===token&&!disposed){host.dataset.transitionPhase='idle';try{gsap.set($$('.mist-source,.mist-stream,.mist-cover,.garden-portal'),{autoAlpha:0});}finally{running(false);debug('transition:cleanup',{requested:destination,run});}}}
    };
    request.current=(destination,force=false)=>void transition(destination,force);
    commitScene(stageRef.current);host.dataset.transition='idle';
    const initialStage=stageRef.current;let initialAnchorPending=isEditorialStage(initialStage),initialPositioned=false;
    const restoreInitialAnchor=()=>{if(!disposed&&token===0&&stageRef.current===initialStage)window.scrollTo(0,isEditorialStage(initialStage)?document.getElementById(initialStage===11?'closing':'collection')!.offsetTop:0);};
    // A restored native scroll position must not let editorial triggers relabel a
    // cinematic snapshot when reloading #story or leaving static reading mode.
    if(!isEditorialStage(initialStage))restoreInitialAnchor();
    const initialFrame=requestAnimationFrame(restoreInitialAnchor);
    const initialLoaded=()=>{
      if(!isEditorialStage(initialStage)||initialPositioned||disposed||token!==0)return;
      initialPositioned=true;const initialRun=token;running(true);void scrollTo(initialStage===11?'closing':'collection',.3).catch(error=>debug('initial-scroll:interrupted',{error:String(error)})).finally(()=>{if(!disposed){initialAnchorPending=false;if(token===initialRun)running(false);}});
    };
    window.addEventListener('load',initialLoaded,{once:true});
    const withinCinema=()=>window.scrollY<Math.max(12,$('.journey').getBoundingClientRect().height-30);
    function wheel(e:WheelEvent){
      if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.querySelector('dialog[open]'))return;
      const inside=withinCinema()&&!isEditorialStage(stageRef.current),returning=isEditorialStage(stageRef.current)&&e.deltaY<0&&scrollY<=document.getElementById('collection')!.offsetTop+4;
      if(!inside&&!returning&&!busy)return;
      if(e.cancelable)e.preventDefault();const delta=normalizeWheelDelta(e.deltaY,e.deltaMode,innerHeight),direction=gate.consume(delta,performance.now());
      debug('wheel',{delta:e.deltaY,mode:e.deltaMode,normalized:delta,recognized:direction,requested:direction?adjacentStage(stageRef.current,direction):null,gesture:gate.snapshot});
      if(direction&&!busy)void transition(returning?returnScene:adjacentStage(stageRef.current,direction));
    }
    function keyboard(e:KeyboardEvent){
      const element=e.target as HTMLElement;if(element.closest('input,textarea,select,dialog')||e.altKey||e.ctrlKey||e.metaKey)return;
      if(!withinCinema()||isEditorialStage(stageRef.current))return;
      if(element.closest('a,button')&&(e.key===' '||e.key==='Enter'))return;
      const direction=e.key==='ArrowDown'||e.key==='PageDown'||(e.key===' '&&!e.shiftKey)?1:e.key==='ArrowUp'||e.key==='PageUp'||(e.key===' '&&e.shiftKey)?-1:0;
      if(direction){e.preventDefault();if(!e.repeat&&!busy)void transition(adjacentStage(stageRef.current,direction));}
      if(e.key==='Escape'){e.preventDefault();void transition(10,true);}
    }
    let touchY=0,touchX=0,touchActive=false;
    function touchStart(e:TouchEvent){touchActive=false;if(e.touches.length!==1)return;touchY=e.touches[0].clientY;touchX=e.touches[0].clientX;touchActive=!busy&&withinCinema()&&!isEditorialStage(stageRef.current)&&!document.querySelector('dialog[open]');if(touchActive)gate.reset();}
    function touchMove(e:TouchEvent){if(e.touches.length!==1){touchActive=false;return;}if(touchActive&&Math.abs(e.touches[0].clientY-touchY)>8&&Math.abs(e.touches[0].clientY-touchY)>Math.abs(e.touches[0].clientX-touchX))e.preventDefault();}
    function touchEnd(e:TouchEvent){if(!touchActive||!e.changedTouches.length)return;touchActive=false;const d=touchY-e.changedTouches[0].clientY,dx=touchX-e.changedTouches[0].clientX;if(Math.abs(d)>35&&Math.abs(d)>Math.abs(dx)&&!busy&&gate.consume(d,performance.now()))void transition(adjacentStage(stageRef.current,d>0?1:-1));}
    const touchCancel=()=>{touchActive=false;};
    let resizeTimer:ReturnType<typeof setTimeout>;
    let viewport={width:innerWidth,height:innerHeight};
    function resize(){
      if(viewport.width===innerWidth&&viewport.height===innerHeight){debug('resize:ignored');return;}
      viewport={width:innerWidth,height:innerHeight};clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>{const settle=busy?targetStage:stageRef.current;token++;active?.cancel();scrollTween?.cancel();flow.current?.cancel();try{clearGardenTweens(host);commitScene(settle);window.scrollTo(0,isEditorialStage(settle)?document.getElementById(settle===11?'closing':'collection')!.offsetTop:0);debug('resize:settled',{requested:settle});}finally{host.dataset.transitionPhase='idle';running(false);}},180);
    }
    // Restored scroll offsets may still describe the previous viewport until
    // the initial anchor has settled; do not relabel that in-flight position.
    const syncEditorial=(value:10|11)=>{if(!initialAnchorPending&&!busy&&isEditorialStage(stageRef.current))sync(value);};
    const collectionTrigger=ScrollTrigger.create({trigger:'#collection',start:'top 45%',end:'bottom top',onEnter:()=>syncEditorial(10),onEnterBack:()=>syncEditorial(10)});
    const closingTrigger=ScrollTrigger.create({trigger:'#closing',start:'top 50%',onEnter:()=>syncEditorial(11),onLeaveBack:()=>syncEditorial(10)});
    const scroll=()=>{if(initialAnchorPending)return;if(!isEditorialStage(stageRef.current)&&!scrollTween&&scrollY>0){window.scrollTo(0,0);return;}if(!busy&&scrollY<8&&isEditorialStage(stageRef.current)){commitScene(returnScene);}};
    window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',keyboard);window.addEventListener('touchstart',touchStart,{passive:true});window.addEventListener('touchmove',touchMove,{passive:false});window.addEventListener('touchend',touchEnd,{passive:true});window.addEventListener('touchcancel',touchCancel);window.addEventListener('resize',resize);window.addEventListener('scroll',scroll,{passive:true});
    document.fonts.ready.then(()=>{if(!disposed){ScrollTrigger.refresh();restoreInitialAnchor();if(document.readyState==='complete')initialLoaded();}});
    return()=>{disposed=true;token++;debug('listeners:cleanup');cancelAnimationFrame(initialFrame);window.removeEventListener('load',initialLoaded);active?.cancel();scrollTween?.cancel();flow.current?.cancel();clearTimeout(resizeTimer);collectionTrigger.kill();closingTrigger.kill();document.documentElement.classList.remove('cinema-locked');window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',keyboard);window.removeEventListener('touchstart',touchStart);window.removeEventListener('touchmove',touchMove);window.removeEventListener('touchend',touchEnd);window.removeEventListener('touchcancel',touchCancel);window.removeEventListener('resize',resize);window.removeEventListener('scroll',scroll);gate.reset();request.current=()=>{};};
  },[root,flow,reduced]);
  return{stage,status,step,goTo:(stage:StoryStage)=>request.current(stage,true)};
}
