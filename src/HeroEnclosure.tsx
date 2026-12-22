import { Emblem } from './Bottle';

/** The sanctuary stays mounted behind these independently composited materials. */
export function HeroEnclosure() {
  return <div className="hero-environment" aria-hidden="true">
    <div className="hero-architecture">
      <div className="chamber-wall"/>
      <div className="chamber-marble"/>
      <div className="chamber-reveal-light"/>
      <Emblem className="chamber-emblem"/>
      <div className="chamber-edge"/>
    </div>
    <div className="chamber-floor"/>
    <div className="silk-drape silk-drape-left"><img src="/assets/hero-silk.webp" width="182" height="623" alt=""/></div>
    <div className="silk-drape silk-drape-right"><img src="/assets/hero-silk.webp" width="182" height="623" alt=""/></div>
    <div className="silk-sunlight"/>
    <svg className="botanical-shadow" viewBox="0 0 650 360"><g fill="currentColor">
      <path d="M-30 0Q200 60 470 280L466 285Q190 66-30 7Z"/>
      <ellipse cx="90" cy="28" rx="12" ry="64" transform="rotate(-42 90 28)"/>
      <ellipse cx="145" cy="91" rx="14" ry="63" transform="rotate(-70 145 91)"/>
      <ellipse cx="210" cy="78" rx="12" ry="66" transform="rotate(-24 210 78)"/>
      <ellipse cx="250" cy="165" rx="12" ry="67" transform="rotate(-70 250 165)"/>
      <ellipse cx="330" cy="160" rx="11" ry="62" transform="rotate(-25 330 160)"/>
      <ellipse cx="363" cy="236" rx="10" ry="62" transform="rotate(-68 363 236)"/>
    </g></svg>
  </div>;
}

export function HeroPetals() {
  return <div className="hero-petals" aria-hidden="true">
    <img className="hero-petal petal-left" src="/assets/rose-petal.webp" width="125" height="155" alt=""/>
    <img className="hero-petal petal-right" src="/assets/rose-petal.webp" width="125" height="155" alt=""/>
    <img className="hero-petal petal-small" src="/assets/rose-petal.webp" width="125" height="155" alt=""/>
  </div>;
}
