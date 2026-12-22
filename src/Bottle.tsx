import { useId } from 'react';

export function Emblem({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 80 86" fill="none" aria-hidden="true"><path d="M40 72C35 48 9 43 12 28C15 12 34 33 40 65C46 33 65 12 68 28C71 43 45 48 40 72Z" stroke="currentColor" strokeWidth="1.3"/><path d="M40 64C35 40 26 23 40 8C54 23 45 40 40 64Z" stroke="currentColor" strokeWidth="1.3"/><path d="M40 8V2M40 76L43 81L40 86L37 81Z" fill="currentColor"/><path d="M38 62C24 42 0 47 5 32C8 22 25 33 38 62ZM42 62C56 42 80 47 75 32C72 22 55 33 42 62Z" stroke="currentColor" strokeWidth="1.3"/></svg>;
}

export function Bottle({ variant = 'bloom', className = '' }: { variant?: string; capClass?: string; className?: string }) {
  return <div className={`perfume-bottle photo-bottle ${className}`} data-variant={variant} role="img" aria-label={`ÉLOIRE ${variant.toUpperCase()} photographic crystal perfume bottle`}><img src="/assets/bloom-photo.webp" width="422" height="1200" alt="" loading="lazy"/>{variant!=='bloom'&&<span className="photo-variant">{variant.toUpperCase()}</span>}</div>;
}

// Retained as a secondary design study; primary presentations use the supplied photograph.
export function IllustratedBottle({ variant = 'bloom', capClass = '', className = '' }: { variant?: string; capClass?: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  const liquid = variant === 'aube' ? '#D8B574' : variant === 'veil' ? '#A3957E' : '#D49B90';
  return <div className={`perfume-bottle ${className}`} data-variant={variant} role="img" aria-label={`ÉLOIRE ${variant.toUpperCase()} faceted glass perfume bottle`}>
    <svg viewBox="0 0 300 490" className="bottle-art" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-glass`} x1="44" y1="230" x2="265" y2="250" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" stopOpacity=".94"/><stop offset=".07" stopColor="#C4B6A3" stopOpacity=".65"/><stop offset=".13" stopColor="#FFF9EE" stopOpacity=".8"/><stop offset=".24" stopColor="#fff" stopOpacity=".18"/><stop offset=".72" stopColor="#fff" stopOpacity=".28"/><stop offset=".86" stopColor="#E4C8B9" stopOpacity=".72"/><stop offset=".94" stopColor="#FFFDF6"/><stop offset="1" stopColor="#B8A18D" stopOpacity=".7"/></linearGradient>
        <linearGradient id={`${id}-juice`} x1="150" y1="210" x2="150" y2="437" gradientUnits="userSpaceOnUse"><stop stopColor={liquid} stopOpacity=".19"/><stop offset=".7" stopColor={liquid} stopOpacity=".58"/><stop offset="1" stopColor={liquid} stopOpacity=".76"/></linearGradient>
        <linearGradient id={`${id}-gold`}><stop stopColor="#705136"/><stop offset=".13" stopColor="#E1C997"/><stop offset=".28" stopColor="#B18C52"/><stop offset=".48" stopColor="#F2E3BB"/><stop offset=".7" stopColor="#BDA06E"/><stop offset="1" stopColor="#735037"/></linearGradient>
        <linearGradient id={`${id}-cap`} x1="96" y1="60" x2="204" y2="123" gradientUnits="userSpaceOnUse"><stop stopColor="#F7EFE4"/><stop offset=".24" stopColor="#D6C1A1"/><stop offset=".5" stopColor="#F9F2E9"/><stop offset=".76" stopColor="#CFBA9A"/><stop offset="1" stopColor="#9E805D"/></linearGradient>
        <linearGradient id={`${id}-label`} x1="96" y1="259" x2="213" y2="389" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFBF4" stopOpacity=".91"/><stop offset="1" stopColor="#F8EDE0" stopOpacity=".83"/></linearGradient>
      </defs>
      <ellipse cx="150" cy="463" rx="106" ry="13" fill="#4E403C" opacity=".11"/>
      <ellipse cx="150" cy="466" rx="72" ry="6" fill="#4E403C" opacity=".12"/>
      <path d="M111 154V185C109 196 50 196 43 222L40 418Q40 446 67 450H233Q260 446 260 418L257 222C250 196 191 196 189 185V154" fill={`url(#${id}-glass)`} stroke="#FCF5E8" strokeWidth="2"/>
      <path d="M56 241L58 415Q58 433 74 435H226Q242 433 242 415L244 241Z" fill={`url(#${id}-juice)`}/>
      <ellipse cx="150" cy="241" rx="94" ry="5" fill={liquid} opacity=".2"/>
      <path d="M150 174V370" stroke="#FFF5E7" strokeWidth="3" opacity=".55"/>
      <path d="M57 226L72 237L73 426L56 416ZM243 226L228 237L227 426L244 416Z" fill="#FFFAF0" opacity=".47"/>
      <path d="M72 237V426H228V237M45 223Q150 201 255 223M42 418L69 440H231L258 418" stroke="#FFF9EB" strokeWidth="2" opacity=".83"/>
      <path d="M50 223V416M249 223V416M65 441H235" stroke="#9C8070" opacity=".25"/>
      <rect x="87" y="265" width="126" height="124" rx="1" fill={`url(#${id}-label)`} stroke="#C6A576" strokeWidth=".55"/>
      <rect x="91" y="269" width="118" height="116" stroke="#C6A576" strokeOpacity=".45" strokeWidth=".45"/>
      <g transform="translate(135 280) scale(.375)" stroke="#947344" strokeWidth="2"><path d="M40 72C35 48 9 43 12 28C15 12 34 33 40 65C46 33 65 12 68 28C71 43 45 48 40 72ZM40 64C35 40 26 23 40 8C54 23 45 40 40 64Z"/></g>
      <text x="152" y="336" textAnchor="middle" fontFamily="Cormorant Garamond,Georgia,serif" fontSize="24" letterSpacing="4.5" fill="#5E4738">ÉLOIRE</text>
      <text x="150" y="355" textAnchor="middle" fontFamily="Manrope,sans-serif" fontSize="7" letterSpacing="3.2" fill="#6D5546">{variant.toUpperCase()}</text>
      <text x="150" y="374" textAnchor="middle" fontFamily="Manrope,sans-serif" fontSize="4.9" letterSpacing="1.1" fill="#7E6B5D">EAU DE PARFUM · 50 ML</text>
      <rect x="109" y="157" width="82" height="29" rx="3" fill={`url(#${id}-gold)`}/>
      <path d="M113 162H187M113 166H187M113 170H187M113 174H187M113 178H187" stroke="#5D412A" opacity=".25"/>
      <rect x="136" y="134" width="28" height="24" rx="4" fill={`url(#${id}-gold)`}/>
      <circle cx="150" cy="140" r="2" fill="#715135"/>
      <g className={capClass} transform="translate(0 24)">
        <path d="M103 63L119 51H181L197 63L202 113L187 130H113L98 113Z" fill={`url(#${id}-cap)`} stroke="#E8D9BF" strokeWidth="1.4"/>
        <path d="M119 51L124 115L113 130M181 51L176 115L187 130M103 63L124 71H176L197 63M124 71V115H176V71" stroke="#FFF7E8" strokeWidth="1" opacity=".8"/>
        <path d="M98 113L124 115H176L202 113" stroke="#9D8058" opacity=".55"/>
        <ellipse cx="150" cy="54" rx="28" ry="3" fill="#FFF8E9" opacity=".65"/>
      </g>
    </svg>
  </div>;
}
