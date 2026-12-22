import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {panoramaGeometry,gardenChapterIndex,PANORAMA_RATIO} from '../src/gardenGeometry.ts';
for(const [width,height]of [[1920,1080],[1366,768],[390,844]]){
  test(`${width}×${height}: one unstretched panorama covers the viewport and travels continuously right-to-left`,()=>{
    const poses=[4,20,21,22,23].map(stage=>panoramaGeometry(width,height,stage));
    for(const pose of poses){assert.ok(pose.width>=width);assert.ok(pose.width>=height*PANORAMA_RATIO);assert.ok(pose.x>=0&&pose.x<=pose.travel);}
    assert.equal(poses[0].x,0);assert.equal(poses.at(-1)!.x,poses.at(-1)!.travel);
    assert.ok(poses.every((p,i)=>!i||p.x>=poses[i-1].x));
    assert.equal(panoramaGeometry(width,height,21).x,poses[2].x);
  });
}
test('bottom chapter indices describe the three ingredients and composition',()=>{
  assert.deepEqual([20,21,22,23].map(gardenChapterIndex),['01','02','03','04']);
});
test('botanical choreography does not register input, timers or independent locks',()=>{
  const source=readFileSync(new URL('../src/gardenJourneyMotion.ts',import.meta.url),'utf8');
  assert.doesNotMatch(source,/addEventListener|setTimeout|setInterval|GestureGate|isAnimating|requestAnimationFrame/);
  assert.match(source,/clipPath:BOTTLE_OPEN,duration:\.65/);assert.match(source,/essence-source/);assert.match(source,/wood-sunlight/);assert.match(source,/garden-crown/);
});
test('collection crossing uses a photographic portal, not the bright mist cover',()=>{
  const source=readFileSync(new URL('../src/useCinematicSteps.ts',import.meta.url),'utf8');
  const editorial=source.slice(source.indexOf('if(isEditorialStage(destination))'),source.indexOf('}else if((from===0'));
  assert.match(editorial,/garden-portal/);assert.doesNotMatch(editorial,/mist-cover/);
});
