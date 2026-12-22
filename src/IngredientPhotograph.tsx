import './ingredient-photographs.css';

const photographs = {
  rose: { src:'/assets/ingredient-rose.webp', width:384, height:672, alt:'Blush-pink roses in the supplied ingredient photograph' },
  iris: { src:'/assets/iris-bloom-refined.webp', width:1086, height:1448, alt:'A softly lit violet iris bloom with delicate veined petals, isolated from the garden' },
  sandalwood: { src:'/assets/ingredient-sandalwood.webp', width:447, height:447, alt:'Photographed sandalwood pieces with fresh green leaves' },
} as const;

/** Only the inner artwork changes; the existing GSAP visual wrapper owns motion. */
export function IngredientPhotograph({kind}:{kind:keyof typeof photographs}) {
  return <div className={`ingredient-photo-surface ingredient-photo-${kind}`}>
    <img className="ingredient-photograph" {...photographs[kind]} decoding="async"/>
  </div>;
}
