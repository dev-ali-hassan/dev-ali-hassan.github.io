import {useEffect,useId,useRef,useState,type MouseEvent} from 'react';
import type {StoryStage} from './cinematicState';
import {activeNavigation} from './siteNavigation';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import './site-header.css';

const links=[{href:'#story',label:'The story'},{href:'#collection',label:'Fragrances'}] as const;

export function SiteHeader({stage}:{stage:StoryStage}) {
  const dialog=useRef<HTMLDialogElement>(null),menuId=useId(),[expanded,setExpanded]=useState(false);
  const active=activeNavigation(stage);
  const close=()=>dialog.current?.close();
  useEffect(()=>{
    const node=dialog.current!,media=matchMedia('(max-width:700px)');
    const closed=()=>setExpanded(false),resized=()=>{if(!media.matches)node.close();};
    node.addEventListener('close',closed);media.addEventListener('change',resized);
    return()=>{node.removeEventListener('close',closed);media.removeEventListener('change',resized);if(node.open)node.close();};
  },[]);
  function backdrop(event:MouseEvent<HTMLDialogElement>){
    if(event.target!==dialog.current)return;
    const box=dialog.current.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)close();
  }
  const navigationLinks=()=>links.map(link=><a key={link.href} className="nav-link" href={link.href} aria-current={active===link.href?'location':undefined} onClick={close}>{link.label}</a>);
  return <header className="site-header site-header-editorial" data-navigation="editorial">
    <a className="wordmark" href="#top" aria-label="Éloire home" aria-current={stage===0?'location':undefined}>ÉLOIRE<span>MAISON DE PARFUM</span></a>
    <nav className="desktop-navigation" aria-label="Main navigation">{navigationLinks()}</nav>
    <a className="header-discover nav-link" href="#collection">Discover <span aria-hidden="true">↗</span></a>
    <button className="menu-toggle" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={expanded} aria-controls={menuId} onClick={()=>{dialog.current?.showModal();setExpanded(true);}}><span>Menu</span><svg viewBox="0 0 22 16" fill="none" aria-hidden="true"><path d="M1 4H21M1 12H21" stroke="currentColor" strokeWidth="1.5"/></svg></button>
    <dialog ref={dialog} id={menuId} className="mobile-navigation" aria-labelledby={`${menuId}-title`} onClick={backdrop}>
      <div className="mobile-navigation-heading"><p id={`${menuId}-title`}>ÉLOIRE <span>MAISON DE PARFUM</span></p><button className="menu-close" aria-label="Close navigation" onClick={close}>Close <span aria-hidden="true">×</span></button></div>
      <nav aria-label="Mobile navigation">{navigationLinks()}<a className="nav-link mobile-discover" href="#collection" onClick={close}>Discover <span aria-hidden="true">↗</span></a></nav>
    </dialog>
  </header>;
}
