import { useRef } from 'react';

/** One supplied, unmodified PNG; its own layer can pass in front of the header. */
export function PetalPassage() {
  const petal = useRef<HTMLImageElement>(null);
  return <div className="petal-passage" aria-hidden="true">
    <div className="petal-passage-shadow"/>
    <img ref={petal} className="petal-passage-image" src="/assets/passage-petal.png" width="669" height="373" alt="" fetchPriority="high" decoding="async"/>
    {/* The matching blush veil sits above the close-up texture, not beneath it. */}
    <div className="petal-passage-cover"/>
  </div>;
}
