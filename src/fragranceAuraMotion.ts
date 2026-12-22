// Retained entry point for existing review pages; production uses explicit scenes.
import type gsap from 'gsap';
import {addQualityTransition} from './qualityScenesMotion';
export {setFragranceAura,addQualityTransition} from './qualityScenesMotion';
export {AURA_DURATION} from './auraTiming';
export function addFragranceAura(tl:gsap.core.Timeline,host:HTMLElement,open:boolean){
  return addQualityTransition(tl,host,open?1:2,open?2:1);
}
