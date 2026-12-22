import test from 'node:test';
import assert from 'node:assert/strict';
import {createOwnedAnimation} from '../src/ownedAnimation.ts';
import gsap from 'gsap';

test('normal completion resolves once and clears its ownership',async()=>{
  const events:string[]=[];const state={value:0};const owned=createOwnedAnimation(tl=>{tl.to(state,{value:1,duration:.03});},{event:name=>events.push(name)});
  assert.equal((await owned.finished).status,'completed');assert.equal(state.value,1);assert.equal(events.filter(name=>name==='animation:completed').length,1);owned.cancel();assert.equal(events.filter(name=>name==='animation:interrupted').length,0);
});
test('external GSAP interruption resolves rather than leaving a pending transition',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.5});});owned.timeline.kill();assert.equal((await owned.finished).status,'interrupted');
});
test('explicit cancellation is safe before the first frame and idempotent',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.5});});owned.cancel();owned.cancel();assert.equal((await owned.finished).status,'interrupted');
});
test('a failed builder always resolves through the failure path',async()=>{
  const owned=createOwnedAnimation(()=>{throw new Error('Builder fault');});const result=await owned.finished;assert.equal(result.status,'failed');assert.match(String(result.error),/Builder fault/);
});
test('a throwing GSAP call callback cannot strand the lock',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.06});tl.call(()=>{throw new Error('Callback fault');},[],.02);});const result=await owned.finished;assert.equal(result.status,'failed');assert.match(String(result.error),/Callback fault/);
});
test('a throwing child onUpdate is caught and cleaned up',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.06,onUpdate:()=>{throw new Error('Update fault');}});});assert.equal((await owned.finished).status,'failed');
});
test('a stalled timeline has a progress-based fallback instead of a permanent lock',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.02});},{watchdogGraceMs:20});owned.timeline.pause();const result=await owned.finished;assert.equal(result.status,'failed');assert.match(String(result.error),/stopped making progress/);
});
test('a starved GSAP ticker catches up and releases the timeline lock',async()=>{
  const state={value:0};const owned=createOwnedAnimation(tl=>{tl.to(state,{value:1,duration:.08});},{watchdogGraceMs:20});
  gsap.ticker.sleep();
  try{assert.equal((await owned.finished).status,'completed');assert.equal(state.value,1);}
  finally{gsap.ticker.wake();}
});
test('errors in optional diagnostics cannot prevent lifecycle completion',async()=>{
  const owned=createOwnedAnimation(tl=>{tl.to({value:0},{value:1,duration:.02});},{event:()=>{throw new Error('Diagnostic fault');}});assert.equal((await owned.finished).status,'completed');
});
