/** Only shipped scenes belong in navigation. The botanical journey keeps its
 * established 20–23 route IDs; unused draft IDs never enter gesture navigation. */
export const STORY_STOPS = [0, 1, 2, 3, 4, 10, 11, 20, 21, 22, 23] as const;
export type StoryStage = typeof STORY_STOPS[number];
export type QualityStage = 2 | 3 | 4;
export type Direction = 1 | -1;
export type TransitionState = 'idle' | 'transitioning' | 'free';

export function adjacentStage(stage: StoryStage, direction: Direction): StoryStage {
  if(stage===4)return direction===1?20:3;
  if(stage<4)return Math.max(0,stage+direction) as StoryStage;
  if(stage>=20)return direction===-1&&stage===20?4:direction===1&&stage===23?10:(stage+direction) as StoryStage;
  if(stage===10)return direction===1?11:23;
  return direction===1?0:10;
}
export const isQualityStage=(stage:StoryStage):stage is QualityStage=>stage>=2&&stage<=4;
export const isLegacyStage=(stage:StoryStage)=>stage>=20;
export const isEditorialStage=(stage:StoryStage)=>stage===10||stage===11;
export const isNavigableStage=(value:number):value is StoryStage=>(STORY_STOPS as readonly number[]).includes(value);

/** DOM deltaMode: pixels, lines and pages must have comparable intent units. */
export function normalizeWheelDelta(delta:number,mode=0,pageHeight=800){
  return Number.isFinite(delta)?delta*(mode===1?16:mode===2?pageHeight:1):0;
}

/** Wheel silence belongs to actual input, never to animation completion.
 * Small deltas accumulate; a consumed burst cannot queue a future transition.
 * Reversal or a sustained new acceleration distinguishes renewed intent from
 * a decaying same-direction trackpad tail, without an animation cooldown. */
export class GestureGate {
  private lastEvent = -Infinity;
  private used = false;
  private locked = false;
  private direction:Direction=1;
  private accumulated=0;
  private lastMagnitude=0;
  private risingEvents=0;
  private renewal=0;
  private reversal=0;
  private sustained=0;
  private sustainedEvents=0;
  private reason='idle';
  readonly quietMs = 160;
  readonly intentPx = 18;

  consume(delta: number, now: number): Direction | null {
    if (!Number.isFinite(delta)||!Number.isFinite(now)||Math.abs(delta)<.15)return null;
    const magnitude=Math.abs(delta),direction:Direction=delta>0?1:-1,gap=now-this.lastEvent;
    if(gap>=this.quietMs){this.used=false;this.accumulated=0;this.risingEvents=0;this.renewal=0;this.reversal=0;this.sustained=0;this.sustainedEvents=0;this.direction=direction;}
    this.lastEvent = now;
    if(this.locked){this.used=true;this.accumulated=0;this.risingEvents=0;this.renewal=0;this.reversal=0;this.sustained=0;this.sustainedEvents=0;this.lastMagnitude=magnitude;this.reason='animation-running';return null;}
    if(this.used){
      if(direction!==this.direction){this.reversal+=magnitude;}else this.reversal=0;
      if(direction===this.direction&&magnitude>=.5&&magnitude>this.lastMagnitude*1.35){this.risingEvents++;this.renewal+=magnitude;}else{this.risingEvents=0;this.renewal=0;}
      // Some trackpads emit almost uniform deltas for a new deliberate swipe.
      // A sustained, substantial run is intent; a short decaying tail is not.
      if(direction===this.direction&&magnitude>=6&&magnitude>=this.lastMagnitude*.85){this.sustained+=magnitude;this.sustainedEvents++;}
      else{this.sustained=0;this.sustainedEvents=0;}
      const reverse=this.reversal>=this.intentPx,accelerating=this.risingEvents>=3&&this.renewal>=this.intentPx;
      const sustained=this.sustainedEvents>=8&&this.sustained>=96;
      const coarseNotch=[48,100,120].some(unit=>Math.abs(magnitude/unit-Math.round(magnitude/unit))<.001);
      // A mouse-wheel notch is a separate physical action even if the prior
      // animation ended only a few milliseconds ago. Trackpad renewals still
      // need an input boundary or a clear rise in speed.
      const newPulse=direction===this.direction&&magnitude>=40&&(
        (coarseNotch&&magnitude>=this.lastMagnitude*.95&&gap>0)||
        (gap>=70&&magnitude>=this.lastMagnitude*2.5)
      );
      this.lastMagnitude=magnitude;
      if(!reverse&&!accelerating&&!newPulse&&!sustained){this.reason='consumed-burst';return null;}
      this.used=false;this.accumulated=reverse?this.reversal-magnitude:accelerating?this.renewal-magnitude:sustained?this.sustained-magnitude:0;this.direction=direction;this.reversal=0;this.risingEvents=0;this.renewal=0;this.sustained=0;this.sustainedEvents=0;
    }
    if(direction!==this.direction){this.direction=direction;this.accumulated=0;}
    this.lastMagnitude=magnitude;this.accumulated+=magnitude;
    if(this.accumulated<this.intentPx){this.reason='accumulating';return null;}
    this.used=true;this.accumulated=0;this.reason='recognized';return direction;
  }

  start(){this.locked=true;this.used=true;this.accumulated=0;this.risingEvents=0;this.renewal=0;this.reversal=0;this.sustained=0;this.sustainedEvents=0;}
  complete(_now?:number){
    this.locked=false;this.accumulated=0;this.risingEvents=0;this.renewal=0;this.reversal=0;this.sustained=0;this.sustainedEvents=0;
    // Do not synthesize a wheel event here. A fresh gesture can work immediately
    // if actual input already became idle while the animation was running.
  }
  reset(){this.locked=false;this.used=false;this.lastEvent=-Infinity;this.accumulated=0;this.lastMagnitude=0;this.risingEvents=0;this.renewal=0;this.reversal=0;this.sustained=0;this.sustainedEvents=0;this.reason='idle';}
  get snapshot(){return{locked:this.locked,consumed:this.used,accumulated:this.accumulated,lastEvent:this.lastEvent,reason:this.reason};}
}
