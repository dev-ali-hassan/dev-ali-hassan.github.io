import gsap from 'gsap';

// An occasional marketing reveal: make the transition legible, then hold still.
// Owned by the existing cinematic controller; no listeners, queues or ambient loops.
export const IRIS_REVEAL = {text:0, mist:.3, bloom:.55, notes:1.13, duration:1.7} as const;
export function setIrisReveal(host:HTMLElement,shown:boolean){
  const iris=host.querySelector('.note-iris')!;
  gsap.set(iris.querySelectorAll('.iris-copy-reveal,.iris-mist,.iris-bloom,.iris-note-labels li'),{autoAlpha:shown?1:0,y:0,scale:1});
}
export function addIrisReveal(tl:gsap.core.Timeline,host:HTMLElement,at=0){
  const iris=host.querySelector('.note-iris')!;
  const copy=iris.querySelectorAll('.iris-copy-reveal'),mist=iris.querySelector('.iris-mist'),bloom=iris.querySelector('.iris-bloom'),notes=iris.querySelectorAll('.iris-note-labels li');
  tl.set([copy,mist,bloom,notes],{autoAlpha:0},at)
    .fromTo(copy,{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.65,stagger:.06,ease:'power3.out',immediateRender:false},at+IRIS_REVEAL.text)
    .fromTo(mist,{autoAlpha:0,scale:.97},{autoAlpha:1,scale:1,duration:.9,ease:'sine.inOut',immediateRender:false},at+IRIS_REVEAL.mist)
    .fromTo(bloom,{autoAlpha:0,scale:.96,y:8},{autoAlpha:1,scale:1,y:0,duration:1,ease:'power3.out',immediateRender:false},at+IRIS_REVEAL.bloom)
    .fromTo(notes,{autoAlpha:0,y:5},{autoAlpha:1,y:0,duration:.4,stagger:.08,ease:'power3.out',immediateRender:false},at+IRIS_REVEAL.notes);
  return tl;
}
