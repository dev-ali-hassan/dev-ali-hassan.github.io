// The supplied panorama is one continuous 2171×724 environment. Never stretch it.
export const PANORAMA_RATIO=2171/724;
export const GARDEN_PAN:Record<number,number>={20:.6,21:.79,22:.94,23:1};
export const isGardenStage=(stage:number)=>stage>=20&&stage<=23;
export function panoramaGeometry(width:number,height:number,stage:number){
  const imageWidth=Math.max(width,height*PANORAMA_RATIO),travel=Math.max(0,imageWidth-width);
  return{width:imageWidth,x:travel*(GARDEN_PAN[stage]??0),travel};
}
export function gardenChapterIndex(stage:number){return stage>=20&&stage<=23?String(stage-19).padStart(2,'0'):String(stage+1).padStart(2,'0');}
