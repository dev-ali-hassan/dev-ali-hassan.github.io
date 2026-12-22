import gsap from 'gsap';

export type AnimationOutcome={status:'completed'|'interrupted'|'failed';error?:unknown};
type Hooks={event?:(event:string,details?:Record<string,unknown>)=>void;hidden?:()=>boolean;visibilityTarget?:EventTarget;watchdogGraceMs?:number};

/** A single owner, a single settlement. Child .call/onUpdate failures, external
 * kill(), build errors and a stalled ticker all resolve the same lifecycle.
 * The watchdog observes progress; it is not a post-animation scroll cooldown. */
export function createOwnedAnimation(build:(timeline:gsap.core.Timeline)=>void,hooks:Hooks={}){
  let resolve!:(outcome:AnimationOutcome)=>void,settled=false,timer:ReturnType<typeof setTimeout>|undefined,heartbeat:ReturnType<typeof setInterval>|undefined;
  let visibleElapsed=0,lastWall=performance.now();
  const finished=new Promise<AnimationOutcome>(done=>{resolve=done;});
  const timeline=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  const emit=(event:string,details:Record<string,unknown>={})=>{try{hooks.event?.(event,details);}catch{/* Diagnostics must never own animation liveness. */}};
  const finish=(status:AnimationOutcome['status'],error?:unknown)=>{
    if(settled)return;settled=true;clearTimeout(timer);clearInterval(heartbeat);hooks.visibilityTarget?.removeEventListener('visibilitychange',visibility);
    emit(`animation:${status}`,{time:timeline.totalTime(),duration:timeline.totalDuration(),error:error instanceof Error?error.message:error});
    resolve({status,error});
  };
  const fail=(error:unknown)=>{finish('failed',error);timeline.kill();};
  const arm=()=>{
    clearTimeout(timer);if(settled||hooks.hidden?.())return;
    const before=timeline.totalTime(),remaining=Math.max(0,timeline.totalDuration()-before)/Math.max(.01,Math.abs(timeline.timeScale()));
    timer=setTimeout(()=>{if(settled)return;if(hooks.hidden?.())return;if(timeline.totalTime()>before+.001)arm();else fail(new Error('Animation stopped making progress'));},remaining*1000+(hooks.watchdogGraceMs??750));
  };
  function visibility(){lastWall=performance.now();if(hooks.hidden?.())clearTimeout(timer);else arm();}
  hooks.visibilityTarget?.addEventListener('visibilitychange',visibility);
  try{
    build(timeline);
    const callbackNames=['onStart','onUpdate','onComplete','onRepeat','onReverseComplete'] as const;
    // .call() uses a child tween's onComplete; preserve its callback scope/args.
    for(const animation of timeline.getChildren(true,true,true))for(const name of callbackNames){
      const callback=animation.eventCallback(name);
      if(callback)animation.eventCallback(name,function(this:unknown,...args:unknown[]){try{return callback.apply(this,args);}catch(error){fail(error);}});
    }
    const completed=timeline.eventCallback('onComplete');
    timeline.eventCallback('onComplete',()=>{try{completed?.();finish('completed');}catch(error){fail(error);}});
    timeline.eventCallback('onInterrupt',()=>finish('interrupted'));
    emit('animation:start',{duration:timeline.totalDuration()});
    timeline.play(0);
    if(timeline.totalDuration()===0)finish('completed');
    else{
      lastWall=performance.now();
      // GSAP can crawl when a visible browser tab's ticker is throttled. Keep
      // this timeline tied to elapsed visible time so a tiny amount of ticker
      // progress cannot extend the animation lock indefinitely.
      heartbeat=setInterval(()=>{
        if(settled)return;
        const now=performance.now(),elapsed=now-lastWall;lastWall=now;
        if(hooks.hidden?.()||timeline.paused())return;
        visibleElapsed+=elapsed;
        const scale=Math.max(.01,Math.abs(timeline.timeScale()));
        const expected=Math.min(timeline.totalDuration(),visibleElapsed/1000*scale);
        const allowedLag=Math.min(.1,timeline.totalDuration()*.1);
        if(expected>timeline.totalTime()+allowedLag){
          emit('animation:ticker-catchup',{actual:timeline.totalTime(),expected});
          try{timeline.totalTime(expected);}catch(error){fail(error);}
        }
      },80);
      arm();
    }
  }catch(error){fail(error);}
  return{timeline,finished,cancel:()=>{finish('interrupted');timeline.kill();}};
}
