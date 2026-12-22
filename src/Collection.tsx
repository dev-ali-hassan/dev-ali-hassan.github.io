import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bottle, Emblem } from './Bottle';
import '@fontsource/manrope/latin-700.css';

const fragrances = [
  { id: 'bloom', name: 'Bloom', mood: 'The poetry of petals.', description: 'A tender meeting of rose and iris. Softly luminous, quietly unforgettable.', top: 'Bergamot · Rosewater', heart: 'Rose de Mai · Iris', base: 'Sandalwood · White musk', price: 165, color: '#CFA9A7', family: 'FLORAL · POWDERY' },
  { id: 'aube', name: 'Aube', mood: 'The light of a new day.', description: 'Fresh bergamot and neroli, warmed by the first light on golden woods.', top: 'Bergamot · Petitgrain', heart: 'Neroli · Orange blossom', base: 'Cedarwood · Ambrette', price: 155, color: '#C9A46A', family: 'CITRUS · LUMINOUS' },
  { id: 'veil', name: 'Veil', mood: 'A whisper that stays.', description: 'A cocoon of soft musk and sandalwood. Intimate, warm, and close to skin.', top: 'Pink pepper · Cardamom', heart: 'Iris · Cashmere accord', base: 'Sandalwood · Soft musk', price: 175, color: '#A99A87', family: 'WOODY · MUSKY' },
];

export default function Collection() {
  const [selected, setSelected] = useState(0);
  const [sent, setSent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const product = fragrances[selected];
  useEffect(() => { if(sent)returnButton.current?.focus(); }, [sent]);
  useEffect(() => { document.dispatchEvent(new CustomEvent('eloire-selection')); }, [selected]);
  function inquire() { setSent(false); dialog.current?.showModal(); }
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setSent(true); }
  return <section className="collection" id="collection" aria-labelledby="collection-heading">
    <div className="collection-top"><p className="eyebrow">IV — LES PARFUMS</p><span className="micro">THREE EXPRESSIONS. ONE NATURE.</span></div>
    <div className="collection-title"><h2 id="collection-heading">Find your <em>nature.</em></h2><p>A feeling, captured.<br/>A fragrance, entirely yours.</p></div>
    <div className="collection-layout">
      <div className="fragrance-index" aria-label="Choose a fragrance">{fragrances.map((p,i)=><button key={p.id} className={`fragrance-option ${selected===i?'selected':''}`} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span className="option-number">0{i+1}</span><div className="mini-bottle"><Bottle variant={p.id}/></div><span>{p.name}<small>{p.family}</small></span><span className="option-arrow">↗</span></button>)}</div>
      <div className="collection-product" data-cursor="VIEW"><div className="product-aura" style={{background:`radial-gradient(ellipse, ${product.color}40, transparent 68%)`}}/><div className="collection-bottle" key={product.id}><Bottle variant={product.id}/></div><span className="product-ground"/><span className="bottle-caption">ÉLOIRE · EAU DE PARFUM · 50 ML</span></div>
      <div className="product-details" aria-live="polite" aria-atomic="true"><p className="eyebrow">ÉLOIRE {product.family}</p><h3>{product.name}</h3><p className="product-mood">{product.mood}</p><p className="product-description">{product.description}</p><dl className="note-pyramid"><div><dt>TOP</dt><dd>{product.top}</dd></div><div><dt>HEART</dt><dd>{product.heart}</dd></div><div><dt>BASE</dt><dd>{product.base}</dd></div></dl><div className="price-line"><span>£{product.price}</span><span>50 ML / DEMONSTRATION PRICE</span></div><button className="text-button inquiry-button" onClick={inquire}>Inquire about {product.name}<span>↗</span></button><p className="demo-note">A fictional collection. An invitation to imagine.</p></div>
    </div>
    <div className="collection-bottom"><span className="micro">CRAFTED IN IMAGINATION · INSPIRED BY NATURE</span><a href="#closing" className="collection-next">The art of Éloire <span>↓</span></a></div>
    <dialog ref={dialog} className="inquiry-dialog" aria-label={`A private discovery of ÉLOIRE ${product.name}`} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
      <button className="dialog-close" aria-label="Close inquiry" onClick={()=>dialog.current?.close()}>×</button>
      <Emblem className="dialog-emblem"/>
      {sent?<div className="inquiry-success" role="status"><p className="eyebrow">YOUR DISCOVERY BEGINS</p><h2>A beautiful<br/><em>possibility.</em></h2><p>Thank you for exploring ÉLOIRE {product.name}. This is a portfolio demonstration, so your details haven’t been sent or stored.</p><button ref={returnButton} className="text-button" onClick={()=>dialog.current?.close()}>Return to the collection <span>↗</span></button></div>:<form onSubmit={submit}><p className="eyebrow">A PRIVATE DISCOVERY</p><h2>Meet <em>{product.name}.</em></h2><p>Leave a note for the maison.</p><label>Your name<input name="name" autoComplete="name" required placeholder="Full name"/></label><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Your note <span>(optional)</span><textarea name="note" rows={2} placeholder="Tell us what you’re drawn to…"/></label><p className="form-disclaimer">Portfolio demonstration. This form shows the inquiry experience; no information is transmitted or stored.</p><button className="text-button" type="submit">Complete demo inquiry <span>↗</span></button></form>}
    </dialog>
  </section>;
}
