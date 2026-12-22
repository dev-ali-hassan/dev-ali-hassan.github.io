export function createScrollDiagnostics(host:HTMLElement){
  const enabled=import.meta.env.DEV&&new URLSearchParams(location.search).get('scrollDebug')==='1';
  return(event:string,details:Record<string,unknown>={})=>{
    if(!enabled)return;
    const detail={time:performance.now(),event,stage:Number(host.dataset.stage),locked:host.dataset.transition==='running',...details};
    console.debug('[ÉLOIRE scroll]',JSON.stringify(detail));
    host.dispatchEvent(new CustomEvent('eloire:scroll-debug',{bubbles:true,detail}));
  };
}
