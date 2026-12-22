import test from 'node:test';
import assert from 'node:assert/strict';
import {GestureGate,adjacentStage,isNavigableStage,normalizeWheelDelta} from '../src/cinematicState.ts';
import {STORY_PLAN} from '../src/storyPlan.ts';

test('normalizes pixels, line-mode wheels and page-mode wheels',()=>{
  assert.equal(normalizeWheelDelta(3,1),48);assert.equal(normalizeWheelDelta(1,2,844),844);assert.equal(normalizeWheelDelta(120,0),120);assert.equal(normalizeWheelDelta(NaN),0);
});
test('tiny noise does not trigger; intentional trackpad distance accumulates once',()=>{
  const gate=new GestureGate();for(let t=0;t<100;t+=10)assert.equal(gate.consume(.1,t),null);
  let count=0;for(let t=100;t<800;t+=10)if(gate.consume(.5,t))count++;assert.equal(count,1);
});
test('large wheel deltas request one stage rather than several',()=>{
  for(const delta of [18,48,120,15000]){const gate=new GestureGate();assert.equal(gate.consume(delta,0),1);gate.start();for(let t=16;t<1000;t+=16)assert.equal(gate.consume(delta,t),null);}
});
test('completion without wheel input does not invent a 220ms dead period',()=>{
  const gate=new GestureGate();gate.start();gate.complete(2300);assert.equal(gate.consume(120,2345),1);
});
test('input already idle during animation can advance immediately after completion',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(120,0),1);gate.start();gate.complete(2300);assert.equal(gate.consume(120,2301),1);
});
test('a decaying momentum tail received during animation never queues another scene',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(120,0),1);gate.start();
  for(let t=16;t<2300;t+=16)assert.equal(gate.consume(Math.max(.2,12*Math.exp(-t/400)),t),null);
  gate.complete(2300);for(let t=2304;t<2700;t+=16)assert.equal(gate.consume(.2,t),null);
  assert.equal(gate.consume(120,2900),1);
});
test('continuous equal small wheel events cannot skip scenes on completion',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(120,0),1);gate.start();
  for(let t=16;t<2200;t+=16)gate.consume(4,t);gate.complete(2200);
  for(let t=2208;t<2600;t+=16)assert.equal(gate.consume(4,t),null);
});
test('a fresh steady trackpad swipe after a busy tail can advance without waiting for silence',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(120,0),1);gate.start();
  gate.consume(8,2000);gate.complete(2008);
  let advances=0;for(let t=2020;t<2240;t+=16)if(gate.consume(12,t))advances++;
  assert.equal(advances,1);
});
test('renewed coarse mouse notch works even shortly after the previous notch',()=>{
  const gate=new GestureGate();gate.consume(120,0);gate.start();gate.consume(120,2200);gate.complete(2250);assert.equal(gate.consume(120,2300),1);
});
test('a new mouse notch immediately after completion is not swallowed',()=>{
  const gate=new GestureGate();gate.consume(120,0);gate.start();gate.consume(120,2200);gate.complete(2250);
  assert.equal(gate.consume(120,2258),1);
});
test('sustained fresh trackpad acceleration distinguishes intent from a tiny tail',()=>{
  const gate=new GestureGate();gate.consume(120,0);gate.start();gate.consume(.3,2132);gate.complete(2140);
  assert.equal(gate.consume(2,2150),null);assert.equal(gate.consume(5,2166),null);assert.equal(gate.consume(12,2182),1);
});
test('an intentional direction reversal can work immediately without waiting out momentum',()=>{
  const gate=new GestureGate();gate.consume(120,0);gate.start();gate.consume(2,2200);gate.complete(2201);assert.equal(gate.consume(-120,2202),-1);
});
test('idle boundary resets partial accumulation, noise and alternating jitter',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(10,0),null);assert.equal(gate.consume(10,200),null);assert.equal(gate.consume(-10,210),null);assert.equal(gate.consume(10,220),null);assert.equal(gate.consume(8,230),1);
});
test('reset unlocks and clears discarded intent after cancellation',()=>{
  const gate=new GestureGate();gate.start();gate.consume(1000,10);gate.reset();assert.equal(gate.consume(-120,11),-1);
});
test('forward and reverse navigation cover existing qualities, notes, composition and collection',()=>{
  const route=[0,1,2,3,4,20,21,22,23,10,11] as const;
  for(let i=0;i<route.length-1;i++)assert.equal(adjacentStage(route[i],1),route[i+1]);
  for(let i=route.length-1;i>0;i--)assert.equal(adjacentStage(route[i],-1),route[i-1]);
  assert.equal(adjacentStage(0,-1),0);assert.equal(adjacentStage(11,1),0);
});
test('planned cinematic garden stages stay excluded; existing notes are separate routes',()=>{
  assert.deepEqual(STORY_PLAN.filter(scene=>scene.status==='planned').map(scene=>scene.id),[5,6,7,8,9]);
  for(const planned of [5,6,7,8,9])assert.equal(isNavigableStage(planned),false);
});
