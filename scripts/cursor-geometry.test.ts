import test from 'node:test';
import assert from 'node:assert/strict';
import {bezierPath,cursorEligible,limitLength,ribbonShape,sampleHistory,trailOpacity} from '../src/cursorGeometry.ts';

test('cursor requires mouse, fine/hover media, and normal motion',()=>{
  assert.equal(cursorEligible(false,true,'mouse'),true);
  for(const pointer of ['touch','pen',''])assert.equal(cursorEligible(false,true,pointer),false);
  assert.equal(cursorEligible(true,true),false);assert.equal(cursorEligible(false,false),false);
});

test('history interpolates polling rates and safely clamps empty/boundary samples',()=>{
  assert.deepEqual(sampleHistory([],0),{x:0,y:0});
  const history=[{x:10,y:20,time:100},{x:110,y:60,time:200}];
  assert.deepEqual(sampleHistory(history,150),{x:60,y:40});
  assert.equal(sampleHistory(history,0).x,10);assert.equal(sampleHistory(history,1000).x,110);
});
test('rapid motion remains bounded and anchored exactly at the pointer',()=>{
  const p=[{x:1000,y:700},{x:500,y:500},{x:0,y:0}];
  const limited=limitLength(p,340);
  assert.deepEqual(limited[0],p[0]);
  assert.ok(Math.abs(Math.hypot(limited[1].x-p[0].x,limited[1].y-p[0].y)-340)<.001);
  assert.ok((ribbonShape(limited,0,0).surface.match(/ C/g)||[]).length>=40);
});
test('both overlapping ribbons produce finite, closed cubic Bézier surfaces',()=>{
  const p=Array.from({length:22},(_,i)=>({x:500-i*10,y:300+Math.sin(i*.2)*30}));
  const a=ribbonShape(p,0,1),b=ribbonShape(p,1,1);
  assert.match(a.surface,/ C/);assert.match(a.surface,/ Z$/);assert.match(b.surface,/ Z$/);
  assert.notEqual(a.surface,b.surface);assert.ok(!/NaN|Infinity/.test(a.surface+b.surface));
  assert.equal(bezierPath([]),'');
});
test('stationary/identical points cannot create invalid geometry or persistent trails',()=>{
  const p=Array.from({length:22},()=>({x:200,y:200}));
  assert.ok(!/NaN|Infinity/.test(ribbonShape(p,0,0).surface));
  assert.equal(trailOpacity(0),1);assert.ok(trailOpacity(400)>0&&trailOpacity(400)<1);
  assert.equal(trailOpacity(850),0);assert.equal(trailOpacity(10000),0);
});
