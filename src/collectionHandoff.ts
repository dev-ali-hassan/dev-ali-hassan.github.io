import gsap from 'gsap';

const content='.collection-top,.collection-title,.fragrance-index,.product-details,.collection-bottom,.bottle-caption,.product-aura,.product-ground';
export function resetCollectionHandoff(host:HTMLElement){
  gsap.set(host.querySelectorAll(`.collection,${content},.collection-bottle`),{autoAlpha:1,clearProps:'filter'});
  gsap.set(host.querySelector('.garden-portal-background'),{autoAlpha:1});
  gsap.set(host.querySelector('.portal-bottle'),{autoAlpha:0,clearProps:'transform,width,height,left,top'});
}

/** Backgrounds crossfade; the bottle has exactly one visible owner throughout.
 * Reposition the document only while the photographic backdrop is opaque. */
export function addCompositionCollectionHandoff(tl:gsap.core.Timeline,host:HTMLElement,forward:boolean,commit:()=>void){
  const $=(s:string)=>host.querySelector<HTMLElement>(s)!,portal=$('.garden-portal'),backdrop=$('.garden-portal-background'),anchor=$('.portal-bottle');
  const collection=$('.collection'),collectionBottle=$('.collection-bottle'),composition=$('.composition-product');
  const outgoing=$(forward?'.composition-product .photo-bottle>img':'.collection-bottle .photo-bottle>img').getBoundingClientRect();
  let incoming:DOMRect;
  gsap.set(portal,{autoAlpha:1});gsap.set(backdrop,{autoAlpha:0});
  gsap.set(anchor,{autoAlpha:1,x:outgoing.left,y:outgoing.top,width:outgoing.width,height:outgoing.height,scaleX:1,scaleY:1,transformOrigin:'0 0'});
  gsap.set(collectionBottle,{autoAlpha:0});
  if(forward)gsap.set(composition,{autoAlpha:0});
  const copy=host.querySelectorAll(forward?'.composition-copy':content);
  tl.to(copy,{autoAlpha:0,duration:.18,ease:'power3.out'},0)
    .to(backdrop,{autoAlpha:1,duration:forward?.18:.4,ease:'sine.inOut'},0)
    .call(()=>{
      commit();window.scrollTo(0,forward?collection.offsetTop:0);
      incoming=$(forward?'.collection-bottle .photo-bottle>img':'.composition-product .photo-bottle>img').getBoundingClientRect();
      gsap.set(forward?collectionBottle:composition,{autoAlpha:0});
      gsap.set(host.querySelectorAll(forward?content:'.composition-copy'),{autoAlpha:0});
    },[],forward?.18:.4)
    .to(anchor,{x:()=>incoming.left,y:()=>incoming.top,scaleX:()=>incoming.width/outgoing.width,scaleY:()=>incoming.height/outgoing.height,duration:.6,ease:'sine.inOut'},forward?.2:.4)
    .to(backdrop,{autoAlpha:0,duration:.45,ease:'sine.inOut'},forward?.2:.55)
    .to(host.querySelectorAll(forward?content:'.composition-copy'),{autoAlpha:1,duration:.25,ease:'power3.out'},forward?.65:.75)
    .set(forward?collectionBottle:composition,{autoAlpha:1},forward?.8:1)
    .set(anchor,{autoAlpha:0},forward?.8:1);
  return tl;
}
