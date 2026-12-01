import { useEffect, useRef, useState } from 'react';

type CursorState =
  | 'idle'
  | 'following'
  | 'hover'
  | 'clicking'
  | 'project'
  | 'image'
  | 'contact';

/**
 * Original "CHIP" Cyber-Simian Companion + Precision Signal Reticle.
 * Faceted geometric origami-inspired monkey companion in Obsidian, Brass (#D9A441),
 * and Signal Ember (#E85D2A) with spring physics, eye-tracking visor, dynamic tether,
 * and contextual state pills.
 *
 * Automatically disabled on touch devices, < 1024px viewports, and reduced-motion setups.
 */
export function KineticMascotCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [cursorState, setCursorState] = useState<CursorState>('idle');

  const reticleRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const tetherLineRef = useRef<SVGLineElement>(null);
  const leftEyeRef = useRef<SVGCircleElement>(null);
  const rightEyeRef = useRef<SVGCircleElement>(null);
  const leftEarRef = useRef<SVGGElement>(null);
  const rightEarRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const sync = () => {
      const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const desktop = window.innerWidth >= 1024;
      const ok = fine && !reduced && desktop;
      setEnabled(ok);
      document.documentElement.classList.toggle('kinetic-cursor-active', ok);
    };

    sync();
    window.addEventListener('resize', sync);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', sync);
    return () => {
      window.removeEventListener('resize', sync);
      mq.removeEventListener('change', sync);
      document.documentElement.classList.remove('kinetic-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let px = window.innerWidth * 0.5;
    let py = window.innerHeight * 0.4;
    let rx = px;
    let ry = py;
    let mx = px - 58;
    let my = py + 38;
    let vx = 0;
    let vy = 0;
    let facing = 1;
    let visible = false;
    let clicking = false;
    let lastMoveTime = performance.now();
    let rafId = 0;

    const inspectTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        return { nextLabel: '', nextState: 'following' as CursorState };
      }
      const labeled = target.closest<HTMLElement>('[data-cursor]');
      const raw = labeled?.dataset.cursor?.toUpperCase() ?? '';
      const interactive = target.closest('a, button, input, textarea, [role="button"]');

      if (raw === 'VIEW') return { nextLabel: 'VIEW CASE', nextState: 'project' as CursorState };
      if (raw === 'INSPECT') return { nextLabel: 'INSPECT IMG', nextState: 'image' as CursorState };
      if (raw === 'EXPLORE') return { nextLabel: 'EXPLORE', nextState: 'hover' as CursorState };
      if (raw === 'RESUME') return { nextLabel: 'RESUME PDF', nextState: 'hover' as CursorState };
      if (raw === 'CONTACT') return { nextLabel: 'CONNECT', nextState: 'contact' as CursorState };
      if (raw === 'COPY') return { nextLabel: 'COPY', nextState: 'hover' as CursorState };
      if (raw === 'COPIED!') return { nextLabel: 'COPIED!', nextState: 'contact' as CursorState };
      if (raw === 'OPEN') return { nextLabel: 'OPEN', nextState: 'hover' as CursorState };
      if (interactive) return { nextLabel: '', nextState: 'hover' as CursorState };
      return { nextLabel: '', nextState: 'following' as CursorState };
    };

    const onMouseMove = (e: MouseEvent) => {
      px = e.clientX;
      py = e.clientY;
      visible = true;
      lastMoveTime = performance.now();
      if (!clicking) {
        const { nextLabel, nextState } = inspectTarget(e.target);
        setLabel(nextLabel);
        setCursorState(nextState);
      }
    };

    const onMouseDown = () => {
      clicking = true;
      setCursorState('clicking');
    };
    const onMouseUp = (e: MouseEvent) => {
      clicking = false;
      const { nextLabel, nextState } = inspectTarget(e.target);
      setLabel(nextLabel);
      setCursorState(nextState);
    };
    const onMouseLeave = () => {
      visible = false;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);

    const tick = (now: number) => {
      // Snappy reticle tracking
      rx += (px - rx) * 0.45;
      ry += (py - ry) * 0.45;

      // Idle check after 900ms stillness
      const idleFloat = now - lastMoveTime > 900 ? Math.sin(now * 0.0035) * 4 : 0;

      // Spring-damped cyber-simian companion trailing offset
      const targetX = rx - facing * 54;
      const targetY = ry + 34 + idleFloat;
      const ax = (targetX - mx) * 0.095;
      const ay = (targetY - my) * 0.095;
      vx = (vx + ax) * 0.72;
      vy = (vy + ay) * 0.72;
      mx += vx;
      my += vy;

      const dx = rx - mx;
      const dy = ry - my;
      if (Math.abs(dx) > 12) facing = dx >= 0 ? 1 : -1;
      const tilt = Math.max(-12, Math.min(12, vx * 0.85));

      const op = visible ? '1' : '0';

      if (reticleRef.current) {
        reticleRef.current.style.opacity = op;
        const scale = clicking ? 0.72 : label ? 1.25 : 1;
        reticleRef.current.style.transform = `translate3d(${rx - 13}px, ${ry - 13}px, 0) scale(${scale})`;
      }

      if (badgeRef.current) {
        badgeRef.current.style.opacity = visible && label ? '1' : '0';
        badgeRef.current.style.transform = `translate3d(${rx + 18}px, ${ry - 18}px, 0)`;
      }

      if (mascotRef.current) {
        mascotRef.current.style.opacity = op;
        const squash = clicking ? 'scaleY(0.88) scaleX(1.1)' : '';
        mascotRef.current.style.transform = `translate3d(${mx - 36}px, ${my - 36}px, 0) scaleX(${facing}) rotate(${(tilt * facing).toFixed(2)}deg) ${squash}`;
      }

      if (tetherLineRef.current) {
        tetherLineRef.current.setAttribute('x1', rx.toFixed(1));
        tetherLineRef.current.setAttribute('y1', ry.toFixed(1));
        tetherLineRef.current.setAttribute('x2', mx.toFixed(1));
        tetherLineRef.current.setAttribute('y2', my.toFixed(1));
        tetherLineRef.current.style.opacity = visible ? '0.35' : '0';
      }

      // Eye tracking inside obsidian visor
      const localDx = dx * facing;
      const dist = Math.hypot(localDx, dy) || 1;
      const ex = (localDx / dist) * 2.3;
      const ey = (dy / dist) * 2.3;
      if (leftEyeRef.current) {
        leftEyeRef.current.setAttribute('cx', (29 + ex).toFixed(2));
        leftEyeRef.current.setAttribute('cy', (30 + ey).toFixed(2));
      }
      if (rightEyeRef.current) {
        rightEyeRef.current.setAttribute('cx', (43 + ex).toFixed(2));
        rightEyeRef.current.setAttribute('cy', (30 + ey).toFixed(2));
      }

      // Ear perk on interactive states
      const earAngle = label || clicking ? -10 : Math.sin(now * 0.005) * 3;
      if (leftEarRef.current) {
        leftEarRef.current.style.transform = `rotate(${earAngle.toFixed(1)}deg)`;
      }
      if (rightEarRef.current) {
        rightEarRef.current.style.transform = `rotate(${(-earAngle).toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled, label]);

  if (!enabled) return null;

  const visorGlow =
    cursorState === 'project' || cursorState === 'contact'
      ? '#E85D2A'
      : cursorState === 'image'
        ? '#2D6A4F'
        : '#D9A441';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Subtle Kinetic Tether */}
      <svg className="pointer-events-none fixed inset-0 h-full w-full">
        <line
          ref={tetherLineRef}
          x1="0"
          y1="0"
          x2="0"
          y2="0"
          stroke="#D9A441"
          strokeWidth="1"
          strokeDasharray="3 4"
          className="transition-opacity duration-200"
        />
      </svg>

      {/* Companion: CHIP (Faceted Geometric Cyber-Simian) */}
      <div
        ref={mascotRef}
        className="pointer-events-none fixed left-0 top-0 opacity-0 transition-opacity duration-200 will-change-transform"
        style={{ width: 72, height: 72 }}
      >
        <svg viewBox="0 0 72 72" className="h-full w-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]">
          {/* Articulated Brass Ears */}
          <g ref={leftEarRef} style={{ transformOrigin: '16px 28px' }}>
            <polygon points="16,21 6,27 14,35" fill="#D9A441" stroke="#0B0D10" strokeWidth="1.5" />
            <polygon points="14,25 10,27.5 13.5,31" fill="#E85D2A" />
          </g>
          <g ref={rightEarRef} style={{ transformOrigin: '56px 28px' }}>
            <polygon points="56,21 66,27 58,35" fill="#D9A441" stroke="#0B0D10" strokeWidth="1.5" />
            <polygon points="58,25 62,27.5 58.5,31" fill="#E85D2A" />
          </g>

          {/* Faceted Origami Head */}
          <polygon
            points="36,10 54,19 57,38 47,53 25,53 15,38 18,19"
            fill="#14181F"
            stroke="#F4F1EA"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />
          {/* Top Crest Accent */}
          <polygon points="36,10 43,19 29,19" fill="#E85D2A" />

          {/* Warm Stone Muzzle */}
          <polygon points="24,38 48,38 44,50 28,50" fill="#F4F1EA" />
          <path
            d={
              cursorState === 'clicking'
                ? 'M 32 44 L 40 44'
                : cursorState === 'project' || cursorState === 'contact'
                  ? 'M 30 43 Q 36 48 42 43'
                  : 'M 31 44 Q 36 46.5 41 44'
            }
            fill="none"
            stroke="#E85D2A"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Sleek Obsidian Visor */}
          <rect
            x="20"
            y="24"
            width="32"
            height="12"
            rx="6"
            fill="#0B0D10"
            stroke={visorGlow}
            strokeWidth="1.4"
          />

          {/* Gaze-Tracking LED Pupils */}
          <circle ref={leftEyeRef} cx="29" cy="30" r="2.6" fill={visorGlow} />
          <circle ref={rightEyeRef} cx="43" cy="30" r="2.6" fill={visorGlow} />

          {/* Floating Shoulder Spark */}
          <polygon points="36,56 42,63 36,68 30,63" fill="#D9A441" opacity="0.88" />
        </svg>
      </div>

      {/* Exact Pointer Reticle */}
      <div
        ref={reticleRef}
        className="pointer-events-none fixed left-0 top-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{ width: 26, height: 26 }}
      >
        <svg viewBox="0 0 26 26" className="h-full w-full">
          <circle
            cx="13"
            cy="13"
            r="10"
            fill="none"
            stroke="#E85D2A"
            strokeWidth="1.4"
            strokeDasharray="16 6"
          />
          <polygon points="13,9 17,13 13,17 9,13" fill="#D9A441" />
        </svg>
      </div>

      {/* Contextual State Badge */}
      <div
        ref={badgeRef}
        className="pointer-events-none fixed left-0 top-0 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        {label && (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] shadow-xl ${
              label === 'COPIED!'
                ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#F4F1EA]'
                : 'border-[#D9A441]/50 bg-[#0B0D10]/95 text-[#F4F1EA]'
            }`}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
