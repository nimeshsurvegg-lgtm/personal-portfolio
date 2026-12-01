import { useEffect, useId, useRef } from 'react';

interface LiquidImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  cursorLabel?: 'INSPECT' | 'VIEW';
}

/**
 * Interactive image surface with cursor-velocity SVG feDisplacementMap liquid distortion,
 * dynamic pointer spotlight reveal, and smooth relaxation to crystal-clear state at rest.
 */
export function LiquidImageFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  cursorLabel = 'INSPECT',
}: LiquidImageFrameProps) {
  const uid = useId().replace(/:/g, '');
  const filterId = `liquid-${uid}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let currentScale = 0;
    let targetScale = 0;
    let lastX = 0;
    let lastY = 0;
    let freqPhase = 0.015;
    let rafId = 0;

    const animate = () => {
      currentScale += (targetScale - currentScale) * 0.14;
      targetScale *= 0.86;
      freqPhase = 0.014 + Math.min(0.025, currentScale * 0.0012);

      if (dispRef.current) {
        dispRef.current.setAttribute('scale', currentScale.toFixed(2));
      }
      if (turbRef.current) {
        turbRef.current.setAttribute('baseFrequency', `${freqPhase.toFixed(4)} ${(freqPhase * 1.4).toFixed(4)}`);
      }

      if (currentScale > 0.15 || targetScale > 0.15) {
        rafId = requestAnimationFrame(animate);
      } else {
        if (dispRef.current) dispRef.current.setAttribute('scale', '0');
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (spotRef.current) {
        spotRef.current.style.opacity = '1';
        spotRef.current.style.background = `radial-gradient(240px circle at ${x}px ${y}px, rgba(232,93,42,0.22), rgba(217,164,65,0.08) 45%, transparent 72%)`;
      }

      const speed = Math.hypot(x - lastX, y - lastY);
      lastX = x;
      lastY = y;
      targetScale = Math.min(26, Math.max(targetScale, speed * 0.72));

      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onPointerLeave = () => {
      if (spotRef.current) spotRef.current.style.opacity = '0';
      targetScale = 0;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-cursor={cursorLabel}
      className={`relative overflow-hidden ${className}`}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.015 0.02"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ filter: `url(#${filterId})` }}
        className={`block h-full w-full transition-transform duration-700 ${imgClassName}`}
      />

      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
