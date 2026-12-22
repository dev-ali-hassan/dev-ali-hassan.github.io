import { useId } from 'react';

export function Botanical({ kind }: { kind: 'rose' | 'iris' | 'sandalwood' }) {
  const uid = useId().replace(/:/g, '');
  return <svg viewBox="0 0 400 430" fill="none" className={`botanical-art ${kind}`} role="img" aria-label={kind === 'rose' ? 'An illustrated blush rose with natural green leaves' : kind === 'iris' ? 'An ivory iris with delicate veined petals' : 'Sandalwood branches with warm concentric grain'}>
    <defs>
      <radialGradient id={`${uid}-petal`} cx=".42" cy=".35" r=".7"><stop stopColor={kind === 'rose' ? '#F8E8DE' : '#FFFDF1'}/><stop offset=".6" stopColor={kind === 'rose' ? '#D9AAA4' : '#E5D9C7'}/><stop offset="1" stopColor={kind === 'rose' ? '#B67E79' : '#B9A58B'}/></radialGradient>
      <linearGradient id={`${uid}-leaf`} x2="1" y2="1"><stop stopColor="#A0A68B"/><stop offset=".45" stopColor="#7C8566"/><stop offset="1" stopColor="#495C46"/></linearGradient>
      <linearGradient id={`${uid}-wood`} x2=".2" y2="1"><stop stopColor="#D5BA90"/><stop offset=".5" stopColor="#AB8257"/><stop offset="1" stopColor="#72553B"/></linearGradient>
    </defs>
    {kind !== 'sandalwood' && <>
      <path d="M195 385C207 298 202 243 197 182" stroke="#667253" strokeWidth="4"/>
      <path d="M201 326C147 332 115 298 112 270C152 267 186 280 201 326ZM204 290C243 289 272 254 270 227C235 230 214 252 204 290Z" fill={`url(#${uid}-leaf)`}/>
      <path d="M199 322L123 278M206 286L263 235" stroke="#BBC0A2" strokeWidth=".8"/>
    </>}
    {kind === 'rose' && <g transform="translate(198 171)">
      {Array.from({ length: 9 }, (_, i) => <path key={`o${i}`} d="M-7 23C-59 38-113 8-106-39C-101-75-62-99-36-73C-4-49 11-20-7 23Z" transform={`rotate(${i*40})`} fill={`url(#${uid}-petal)`} stroke="#9D6B631F" strokeWidth=".8"/>)}
      {Array.from({ length: 7 }, (_, i) => <path key={`m${i}`} d="M-2 13C-38 34-81 8-77-26C-75-60-45-76-25-53C-5-34 10-10-2 13Z" transform={`rotate(${i*51+18})`} fill={`url(#${uid}-petal)`} stroke="#A86E6540" strokeWidth=".65"/>)}
      {Array.from({ length: 5 }, (_, i) => <path key={`i${i}`} d="M-1 9C-30 19-49 1-46-22C-42-43-22-49-12-30C-3-16 6-4-1 9Z" transform={`rotate(${i*72+30})`} fill={`url(#${uid}-petal)`} stroke="#AC746957" strokeWidth=".7"/>)}
      <path d="M-17-9C-8-31 14-23 18-9C21 5 6 12-5 5C-16-2-4-17 6-10" stroke="#9A665F" strokeWidth="2"/>
    </g>}
    {kind === 'iris' && <g transform="translate(200 178)">
      {[-49,0,49].map((r,i)=><g key={r} transform={`rotate(${r})`}><path d="M0 15C-23-23-69-48-57-89C-47-126-12-130 4-105C21-123 48-112 50-88C53-48 20-21 0 15Z" fill={`url(#${uid}-petal)`} stroke="#BCA58B" strokeWidth=".8"/>{[-18,-6,6,18].map((n)=><path key={n} d={`M0 8Q${n*2} -45 ${n} -93`} stroke="#B19F88" opacity={.24+i*.04} strokeWidth=".7"/>)}</g>)}
      {[-65,0,65].map(r=><g key={r} transform={`rotate(${r})`}><path d="M0-4C-7 22-61 38-65 65C-73 102-23 120 0 94C25 116 74 97 64 65C56 35 10 20 0-4Z" fill={`url(#${uid}-petal)`} stroke="#BDA990" strokeWidth=".8"/>{[-2,-1,0,1,2].map(n=><path key={n} d={`M0 2Q${n*13} 36 ${n*19} 80`} stroke="#AE9B88" opacity=".4" strokeWidth=".65"/>)}<path d="M0 12Q-7 45 0 60Q7 45 0 12" fill="#C8AB61"/></g>)}
      <path d="M0 12L-8-17Q0-35 9-17Z" fill="#D4BC84"/>
    </g>}
    {kind === 'sandalwood' && <g transform="translate(25 25)">
      <path d="M124 310C150 267 192 216 243 163" stroke="#6F795D" strokeWidth="3"/>
      {[0,1,2,3].map(i=><g key={i} transform={`translate(${142+i*26} ${283-i*32}) rotate(-30)`}><path d="M0 0C-42 0-52-26-48-39C-20-36-4-23 0 0ZM0 0C32-13 39-38 31-49C9-39 1-24 0 0Z" fill={`url(#${uid}-leaf)`}/></g>)}
      {[{x:42,y:248,r:-22},{x:104,y:199,r:16},{x:87,y:288,r:-9}].map((b,i)=><g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
        <path d="M0 0L168 5L171 55L0 57Z" fill={`url(#${uid}-wood)`}/>
        {[10,20,32,44].map(y=><path key={y} d={`M0 ${y}Q72 ${y-6} 171 ${y+3}`} stroke="#5C422F" strokeWidth="1.2" opacity=".3"/>)}
        <ellipse cy="28" rx="28" ry="35" fill="#DCC7A5" stroke="#8C6D49"/>
        {[23,18,12,6].map(n=><ellipse key={n} cy="28" rx={n} ry={n*1.25} stroke="#A28661" strokeWidth=".9" opacity=".7"/>)}
        <path d="M-3-3L1 20L-7 30" stroke="#8C6D49" opacity=".8"/>
      </g>)}
    </g>}
  </svg>;
}
