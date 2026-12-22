const notes=[
  {stage:20,kind:'rose',number:'01 / THE HEART',name:'Rose',line:'The floral heart.',detail:'Tender petals. An intimate floral embrace.',tags:['Tender','Luminous','Floral'],alt:'Blush roses growing from an ivory limestone garden border, in warm morning light'},
  {stage:21,kind:'iris',number:'02 / THE SOUL',name:'Iris',line:'Powder-soft elegance.',detail:'Delicate texture. A lingering softness.',tags:['Powdery','Velvety','Elegant'],alt:'Violet iris flowers on living stems rooted among pale garden stones'},
  {stage:22,kind:'sandalwood',number:'03 / THE MEMORY',name:'Sandalwood',line:'A quiet warmth.',detail:'Soft woods. The memory of skin.',tags:['Warm','Textured','Lingering'],alt:'Natural sandalwood pieces resting on the marble, with a small botanical branch'},
] as const;

export function BotanicalJourney(){
  return <>
    <div className="ingredient-scene garden-journey story-scene" id="story" aria-labelledby="ingredient-heading">
      <div className="ingredient-heading"><p className="eyebrow">LES ESSENCES DE LA NATURE</p><h2 id="ingredient-heading">The botanical heart.</h2></div>
      {notes.map(note=><article key={note.kind} className={`botanical-note garden-note note-${note.kind}`} data-garden-note={note.stage} aria-labelledby={`${note.kind}-title`}>
        <div className="botanical-label garden-copy">
          <span className="note-number">{note.number}</span><h3 id={`${note.kind}-title`}>{note.name}</h3><p>{note.line}</p><span className="note-detail">{note.detail}</span>
          <ul className="garden-note-labels" aria-label={`${note.name} fragrance notes`}>{note.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
        </div>
        <div className="botanical-visual garden-grounding">
          <div className="garden-contact" aria-hidden="true"/>
          <div className="garden-specimen">
            {note.kind==='sandalwood'?<img className="garden-art wood-art" src="/assets/garden-sandalwood.webp" width="1536" height="1024" alt={note.alt}/>:<>
              <img className="garden-art garden-base" src={note.kind==='rose'?'/assets/garden-rose-v2.webp':`/assets/garden-${note.kind}.webp`} width="1536" height="1024" alt={note.alt}/>
              <img className="garden-art garden-crown" src={note.kind==='rose'?'/assets/garden-rose-v2.webp':`/assets/garden-${note.kind}.webp`} width="1536" height="1024" alt="" aria-hidden="true"/>
            </>}
            {note.kind==='rose'&&<div className="garden-drifting-petals" aria-hidden="true">{[0,1,2].map(i=><img key={i} className={`garden-petal petal-${i}`} src="/assets/rose-petal.webp" alt="" width="180" height="152"/>)}</div>}
            {note.kind==='sandalwood'&&<>
              <div className="wood-light-mask" aria-hidden="true"><div className="wood-sunlight"/></div>
              <svg className="wood-scent" viewBox="0 0 600 400" fill="none" aria-hidden="true"><path pathLength="1" d="M310 295C445 235 160 236 285 166S430 96 360 55"/><path pathLength="1" d="M315 300C455 244 180 225 294 170S428 99 363 56"/></svg>
            </>}
          </div>
        </div>
      </article>)}
    </div>
    <svg className="garden-trail" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path className="fragrance-current" pathLength="1" d="M80 475C220 420 290 490 410 400S590 290 700 375S850 465 955 350"/>
      <path className="fragrance-current-edge" pathLength="1" d="M80 480C220 426 290 495 410 405S590 299 700 380S850 470 955 355"/>
    </svg>
    <svg className="composition-essences essence-ribbons" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs><radialGradient id="essence-focus-light"><stop stopColor="#FFF6DE" stopOpacity=".8"/><stop offset=".35" stopColor="#D6B17C" stopOpacity=".35"/><stop offset="1" stopColor="#D6B17C" stopOpacity="0"/></radialGradient></defs>
      <path className="essence-source essence-rose" pathLength="1"/>
      <path className="essence-source essence-iris" pathLength="1"/>
      <path className="essence-source essence-wood" pathLength="1"/>
      <path className="essence-merged" pathLength="1"/>
      <path className="essence-bottle-contour" pathLength="1"/>
      <circle className="essence-focus" r="12" fill="url(#essence-focus-light)"/>
    </svg>
  </>;
}

export function GardenPortal(){return <div className="garden-portal" aria-hidden="true"><div className="garden-portal-background"><img src="/assets/sanctuary-extended.webp" width="2171" height="724" alt=""/><div className="portal-tone"/></div><img className="portal-bottle" src="/assets/bloom-photo.webp" width="422" height="1200" alt=""/></div>;}
