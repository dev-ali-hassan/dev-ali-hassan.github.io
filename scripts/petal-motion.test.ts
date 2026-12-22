import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {PETAL_DURATION,PETAL_TIMING,petalGeometry,samplePetalPose} from '../src/petalMotion.ts';
const gsap=createRequire(import.meta.url)('gsap').gsap;
const eases={travel:gsap.parseEase('sine.inOut'),camera:gsap.parseEase('power2.inOut'),exit:gsap.parseEase('power2.in')};

test('the complete passage fits the requested 1.6–1.8 seconds with a concealed soft close-up',()=>{
  assert.ok(PETAL_DURATION>=1.6&&PETAL_DURATION<=1.8);
  assert.ok(PETAL_TIMING.coverIn<PETAL_TIMING.coverOpaque);
  assert.ok(PETAL_TIMING.coverOpaque<PETAL_TIMING.swap);
  assert.ok(PETAL_TIMING.swapEnd<PETAL_TIMING.reveal);
  assert.ok(PETAL_TIMING.reveal<PETAL_TIMING.gone);
  assert.ok(PETAL_TIMING.gone<=PETAL_DURATION);
});

for(const [w,h,imageWidth] of [[1920,1080,270],[1366,768,246],[390,844,180]]){
  test(`${w}×${h}: starts entirely left and finishes entirely beyond the lens`,()=>{
    const g=petalGeometry(w,h,imageWidth),start=samplePetalPose(0,g,eases),end=samplePetalPose(PETAL_DURATION,g,eases);
    assert.ok(start.x+g.originX+g.radius*start.scale<0);
    assert.ok(end.x+g.originX-g.radius*end.scale>w);
    assert.equal(start.scale,1);
    if(w<=600)assert.equal(start.rotationX,0);
  });
  test(`${w}×${h}: smooth finite monotonic zoom reaches coverage before the scene swap`,()=>{
    const g=petalGeometry(w,h,imageWidth);let last=0;
    for(let t=0;t<=PETAL_DURATION;t+=1/240){
      const p=samplePetalPose(t,g,eases);
      assert.ok(Object.values(p).every(Number.isFinite));assert.ok(p.scale>=last);last=p.scale;
      assert.ok(p.rotation>=-14&&p.rotation<=18);
    }
    assert.ok(samplePetalPose(PETAL_TIMING.coverOpaque,g,eases).scale>=g.coverScale);
    assert.ok(PETAL_TIMING.swap>PETAL_TIMING.coverOpaque);
    assert.ok(PETAL_TIMING.swapEnd<PETAL_TIMING.reveal);
    // Position and scale remain continuous at every movement boundary.
    for(const t of [PETAL_TIMING.arrival,PETAL_TIMING.pass,PETAL_TIMING.gone]){
      const a=samplePetalPose(t-.00001,g,eases),b=samplePetalPose(t+.00001,g,eases);
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1);assert.ok(Math.abs(a.scale-b.scale)<.01);
    }
  });
}
