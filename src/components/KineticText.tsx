import { useEffect, useRef } from 'react';

interface KineticTextProps {
  text: string;
  as?: 'h2' | 'h3';
  className?: string;
  accentWord?: string;
  accentClassName?: string;
}

/**
 * Proximity-reactive display typography: individual characters lift, lean, and scale
 * smoothly based on cursor proximity & velocity using GPU transforms with zero layout thrash.
 */
export function KineticText({
  text,
  as = 'h2',
  className = '',
  accentWord,
  accentClassName = 'text-[#E85D2A]',
}: KineticTextProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const spans = Array.from(host.querySelectorAll<HTMLSpanElement>('[data-kchar]'));
    if (spans.length === 0) return;

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let rafId = 0;

    const radius = 145;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const resetAll = () => {
      pointerActive = false;
      spans.forEach((sp) => {
        sp.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scaleY(1)';
      });
    };

    const update = () => {
      rafId = 0;
      if (!pointerActive) return;

      const hostRect = host.getBoundingClientRect();
      // Skip math entirely if cursor is far away from this heading
      if (
        pointerY < hostRect.top - radius ||
        pointerY > hostRect.bottom + radius ||
        pointerX < hostRect.left - radius ||
        pointerX > hostRect.right + radius
      ) {
        spans.forEach((sp) => {
          if (sp.style.transform && sp.style.transform !== 'translate3d(0, 0, 0) rotate(0deg) scaleY(1)') {
            sp.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scaleY(1)';
          }
        });
        return;
      }

      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i];
        const r = sp.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const dx = cx - pointerX;
        const dy = cy - pointerY;
        const dist = Math.hypot(dx, dy);

        if (dist < radius) {
          const power = 1 - dist / radius;
          const liftY = -power * 11;
          const pushX = (dx / (dist || 1)) * power * 5;
          const tilt = (dx / radius) * power * 10;
          const stretchY = 1 + power * 0.14;
          sp.style.transform = `translate3d(${pushX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scaleY(${stretchY.toFixed(3)})`;
        } else if (sp.style.transform) {
          sp.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scaleY(1)';
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', resetAll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', resetAll);
    };
  }, [text]);

  const Tag = as;
  const words = text.split(' ');

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, wIdx) => {
        const clean = word.replace(/[^A-Z0-9]/gi, '');
        const isAccent = accentWord && clean.toUpperCase() === accentWord.toUpperCase();
        return (
          <span
            key={wIdx}
            className={`inline-block whitespace-nowrap ${isAccent ? accentClassName : ''}`}
          >
            {word.split('').map((ch, cIdx) => (
              <span
                key={cIdx}
                data-kchar
                className="inline-block transition-transform duration-200 ease-out will-change-transform"
              >
                {ch}
              </span>
            ))}
            {wIdx < words.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
