import React, { useEffect, useRef, useState } from 'react';

// Tela desenhada como uma arte inteira (ex.: escolha de personagem, carta).
// A arte cabe inteira na tela, sem cortar, e os elementos do jogo são
// posicionados por cima em porcentagem, então encaixam em qualquer celular.
// Sobra de tela (em cima/embaixo) é preenchida com a mesma arte, desfocada.
export default function Stage({ src, ratio, children }) {
  const outer = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const w = Math.min(W, H * ratio);
      setSize({ w, h: w / ratio });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);

  return (
    <div ref={outer} className="relative flex-grow min-h-0 overflow-hidden flex items-center justify-center">
      <img src={src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-70" draggable={false} />
      <div className="relative" style={{ width: size.w, height: size.h, containerType: 'inline-size' }}>
        <img src={src} alt="" className="absolute inset-0 w-full h-full" draggable={false} />
        {size.w > 0 && children}
      </div>
    </div>
  );
}

// Posiciona um elemento por cima da arte, em % da largura/altura
export function Spot({ x, y, w, h, className = '', children, style }) {
  return (
    <div className={`absolute ${className}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, ...style }}>
      {children}
    </div>
  );
}
