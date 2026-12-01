import { useRef, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  cursorLabel?: 'VIEW' | 'EXPLORE' | 'OPEN' | 'CONTACT' | 'COPY' | 'COPIED!' | 'RESUME' | 'INSPECT';
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  ariaLabel?: string;
}

/**
 * Elastic magnetic control featuring pointer-pull translation, velocity squash/stretch,
 * and an internal cursor-tracking spotlight aura.
 */
export function MagneticControl({
  children,
  className = '',
  strength = 0.28,
  cursorLabel = 'OPEN',
  href,
  target,
  rel,
  type = 'button',
  onClick,
  ariaLabel,
}: MagneticProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const node = elRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const dx = (relX - rect.width / 2) * strength;
    const dy = (relY - rect.height / 2) * strength;
    const stretch = Math.min(0.08, Math.hypot(dx, dy) * 0.004);

    node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scaleX(${(1 + stretch).toFixed(3)}) scaleY(${(1 - stretch * 0.55).toFixed(3)})`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(90px circle at ${relX}px ${relY}px, rgba(217,164,65,0.34), transparent 70%)`;
    }
  };

  const handleMouseLeave = () => {
    const node = elRef.current;
    if (node) {
      node.style.transform = 'translate3d(0, 0, 0) scaleX(1) scaleY(1)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  const sharedClasses = `relative overflow-hidden ${className}`;

  const innerContent = (
    <>
      <span
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <div
      ref={elRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor={cursorLabel}
      className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          onClick={onClick}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </a>
      ) : (
        <button type={type} onClick={onClick} aria-label={ariaLabel} className={sharedClasses}>
          {innerContent}
        </button>
      )}
    </div>
  );
}
