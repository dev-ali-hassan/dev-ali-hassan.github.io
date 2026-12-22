import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AURA_DURATION,AURA_TIMING,QUALITY_DURATIONS,formatAuraCounter} from '../src/auraTiming.ts';
import {adjacentStage,GestureGate} from '../src/cinematicState.ts';
import {activeNavigation} from '../src/siteNavigation.ts';

test('longevity is a complete 2.3-second scene with a real counter and a separate H',()=>{
  assert.equal(AURA_DURATION,2.3);
  assert.equal(AURA_TIMING.awakened,.5);
  assert.equal(AURA_TIMING.counter,.65);assert.equal(AURA_TIMING.counterDuration,.85);
  assert.deepEqual(QUALITY_DURATIONS,{2:2.3,3:2.2,4:2.4});
  assert.ok(AURA_TIMING.settle<AURA_DURATION);
});
test('one strong second-scroll burst commits only aura and reverse returns to sanctuary',()=>{
  const gate=new GestureGate();assert.equal(gate.consume(15000,0),1);gate.start();
  for(let t=16;t<1500;t+=16)assert.equal(gate.consume(15000,t),null);
  gate.complete(1500);assert.equal(gate.consume(1,1501),null);
  assert.equal(adjacentStage(1,1),2);assert.equal(adjacentStage(2,1),3);assert.equal(adjacentStage(2,-1),1);
});
test('aura timeline does not animate camera, cap, video or mist, or distort the bottle',()=>{
  const source=readFileSync(new URL('../src/qualityScenesMotion.ts',import.meta.url),'utf8');
  assert.doesNotMatch(source,/\.cap\(|\.play\(|\.camera['"]|\.mist-|scaleX:.*hero-product/);
  const wiring=readFileSync(new URL('../src/useCinematicSteps.ts',import.meta.url),'utf8');
  assert.doesNotMatch(wiring,/flow\.current\?\.cap\(/);
  assert.doesNotMatch(wiring,/flow\.current\?\.hold\(true\)/);
});
test('counter formats a restrained two-digit 00 to 50 range',()=>{
  assert.equal(formatAuraCounter(0),'00');assert.equal(formatAuraCounter(24.6),'25');assert.equal(formatAuraCounter(50),'50');assert.equal(formatAuraCounter(500),'50');assert.equal(formatAuraCounter(-10),'00');
});
test('the fictional 50H claim is visible, not represented as verified performance',()=>{
  const source=readFileSync(new URL('../src/FragranceAura.tsx',import.meta.url),'utf8');
  assert.match(source,/50H is a fictional portfolio concept, not a verified longevity claim/);
});
test('editorial navigation preserves the existing destinations and active states',()=>{
  assert.equal(activeNavigation(0),undefined);assert.equal(activeNavigation(2),undefined);
  assert.equal(activeNavigation(4),undefined);assert.equal(activeNavigation(20),'#story');assert.equal(activeNavigation(23),'#story');assert.equal(activeNavigation(10),'#collection');
  const source=readFileSync(new URL('../src/SiteHeader.tsx',import.meta.url),'utf8');
  assert.match(source,/showModal\(\)/);assert.match(source,/aria-expanded/);assert.match(source,/media.removeEventListener/);
});
test('quality transitions explicitly hide outgoing copy before revealing incoming copy',()=>{
  const source=readFileSync(new URL('../src/qualityScenesMotion.ts',import.meta.url),'utf8');
  assert.match(source,/outgoing\.inert=true/);assert.match(source,/duration:\.28/);assert.match(source,/\.set\(scene,\{autoAlpha:1\},\.4\)/);
  assert.match(source,/destination===3/);assert.match(source,/destination===4/);assert.match(source,/strokeDashoffset/);assert.doesNotMatch(source,/repeat:\s*-1/);
});
