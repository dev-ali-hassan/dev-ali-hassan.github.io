/** Future scenes are explicit contracts, never mounted placeholder screens.
 * Add a renderer/timeline and navigation stop only when a scene is completed. */
export const STORY_PLAN=[
  {id:0,key:'hero',status:'implemented',effect:'Existing initial hero'},
  {id:1,key:'sanctuary',status:'implemented',effect:'Existing Petal Passage'},
  {id:2,key:'longevity',status:'implemented',effect:'Masked counter and glass light'},
  {id:3,key:'concentration',status:'implemented',effect:'Refractive champagne ring and letter masks'},
  {id:4,key:'character',status:'implemented',effect:'SVG fragrance ribbon and small petals'},
  {id:5,key:'garden-journey',status:'planned',effect:'Right-to-left panoramic camera travel'},
  {id:6,key:'rose',status:'planned',effect:'Transparent botanical bloom'},
  {id:7,key:'iris',status:'planned',effect:'Transparent iris unfolding'},
  {id:8,key:'sandalwood',status:'planned',effect:'Botanical wood reveal'},
  {id:9,key:'composition',status:'planned',effect:'Ingredient convergence and bottle reveal'},
  {id:10,key:'collection',status:'existing',effect:'Existing product collection'},
] as const;
