import { useEffect, useRef, useState } from 'react';

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

interface RingBurst {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface CharBody {
  char: string;
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  sx: number;
  sy: number;
  color: string;
}

interface InteractiveWordmarkProps {
  text?: string;
  className?: string;
}

/**
 * Physical cursor-reactive typographic wordmark for "NIMESH SURVE".
 * Stages:
 * - NORMAL: Crisp vector-sampled typography cleanly composed.
 * - APPROACH / HOVER / MOVEMENT: Individual characters deform elastically under spring physics
 *   while 1,500+ letter-sampled particles peel away along cursor velocity and curl fields.
 * - INTERACTION (click / fast sweep): Expanding concentric orbital shockwaves + particle burst.
 * - EXIT: Spring & damping forces smoothly reconstruct the original crisp wordmark.
 */
export function InteractiveWordmark({
  text = 'NIMESH SURVE',
  className = '',
}: InteractiveWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [interactionHint, setInteractionHint] = useState<'REST' | 'HOVER' | 'BURST'>('REST');

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let fontSize = 68;
    let particles: Particle[] = [];
    let chars: CharBody[] = [];
    let rings: RingBurst[] = [];
    let rafId = 0;
    let disposed = false;
    let settleEnergy = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      px: -9999,
      py: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      inside: false,
      active: false,
    };

    const drawFrame = () => {
      if (disposed || width <= 0 || height <= 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      settleEnergy = 0;
      const influenceRadius = pointer.inside ? 135 : 95;

      // Update elastic character bodies
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (!reducedMotion && pointer.active) {
          const dx = c.x - pointer.x;
          const dy = c.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < influenceRadius) {
            const factor = 1 - dist / influenceRadius;
            const push = factor * (pointer.inside ? 4.8 : 1.4);
            c.vx += (dx / dist) * push + pointer.vx * factor * 0.14;
            c.vy += (dy / dist) * push + pointer.vy * factor * 0.14;
            c.vrot += (dx / dist) * factor * 0.045 + pointer.vx * 0.0018 * factor;
          }
        }

        // Hooke's law spring recovery
        const fx = (c.ox - c.x) * 0.14;
        const fy = (c.oy - c.y) * 0.14;
        const frot = (0 - c.rot) * 0.16;

        c.vx = (c.vx + fx) * 0.78;
        c.vy = (c.vy + fy) * 0.78;
        c.vrot = (c.vrot + frot) * 0.76;

        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vrot;

        const disp = Math.hypot(c.x - c.ox, c.y - c.oy);
        c.sx = 1 + Math.min(0.28, Math.abs(c.vx) * 0.025);
        c.sy = 1 - Math.min(0.2, Math.abs(c.vx) * 0.015) + Math.min(0.22, Math.abs(c.vy) * 0.02);
        settleEnergy += disp + Math.abs(c.vx) + Math.abs(c.vy);
      }

      // Update letter-sampled micro-particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < influenceRadius) {
            const falloff = 1 - dist / influenceRadius;
            const repel = falloff * (pointer.inside ? 7.5 : 2.1);
            // Tangential curl for organic fluid swirl
            const swirlX = -dy / dist;
            const swirlY = dx / dist;
            p.vx += (dx / dist) * repel + swirlX * falloff * 1.8 + pointer.vx * falloff * 0.22;
            p.vy += (dy / dist) * repel + swirlY * falloff * 1.8 + pointer.vy * falloff * 0.22;
          }
        }

        p.vx = (p.vx + (p.ox - p.x) * 0.12) * 0.8;
        p.vy = (p.vy + (p.oy - p.y) * 0.12) * 0.8;
        p.x += p.vx;
        p.y += p.vy;

        const pDisp = Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy);
        if (pDisp > 0.6) {
          settleEnergy += pDisp;
          ctx.fillStyle = pDisp > 16 ? '#D9A441' : p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      // Draw crisp elastic glyphs that blend seamlessly with displaced particles
      ctx.font = `800 ${fontSize}px "Syne", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        const disp = Math.hypot(c.x - c.ox, c.y - c.oy);
        const glyphAlpha = Math.max(0.28, 1 - disp / 58);

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(c.sx, c.sy);
        ctx.globalAlpha = glyphAlpha;
        ctx.fillStyle = c.color;
        ctx.fillText(c.char, 0, 0);
        ctx.restore();
      }

      // Draw orbital cursor rings & proximity halo inside wordmark
      if (pointer.inside && !reducedMotion) {
        ctx.save();
        ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 44 + Math.min(28, pointer.speed * 0.6), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(232, 93, 42, 0.45)';
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Expanding ring bursts
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += (rg.maxR - rg.r) * 0.12 + 1.5;
        rg.alpha *= 0.91;
        if (rg.alpha < 0.03 || rg.r >= rg.maxR) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rg.alpha;
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      pointer.vx *= 0.82;
      pointer.vy *= 0.82;
      pointer.speed *= 0.82;
    };

    const buildWordmark = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const style = getComputedStyle(wrap);
      const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
      width = Math.max(220, Math.floor((wrap.clientWidth || 720) - padX));
      height = Math.max(96, Math.min(185, Math.round(width * 0.19)));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Offscreen rasterization to measure exact Syne width and fit cleanly inside any viewport
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.font = `800 100px "Syne", system-ui, sans-serif`;
      const widthAt100 = Math.max(1, octx.measureText(text).width);
      fontSize = Math.max(18, Math.min(86, Math.floor((width * 0.9 * 100) / widthAt100)));

      octx.clearRect(0, 0, width, height);
      octx.font = `800 ${fontSize}px "Syne", system-ui, sans-serif`;
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';

      const totalW = octx.measureText(text).width;
      const startX = (width - totalW) * 0.5;
      const centerY = height * 0.52;

      chars = [];
      let cursorX = startX;
      const spaceIndex = text.indexOf(' ');

      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const cw = octx.measureText(ch).width;
        const isSurve = spaceIndex !== -1 && i > spaceIndex;
        const color = isSurve ? '#E85D2A' : '#F4F1EA';
        if (ch !== ' ') {
          chars.push({
            char: ch,
            ox: cursorX + cw * 0.5,
            oy: centerY,
            x: cursorX + cw * 0.5,
            y: centerY,
            vx: 0,
            vy: 0,
            rot: 0,
            vrot: 0,
            sx: 1,
            sy: 1,
            color,
          });
          octx.fillStyle = color;
          octx.fillText(ch, cursorX, centerY);
        }
        cursorX += cw;
      }

      // Sample glyph pixels into physics particles
      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = width < 520 ? 4 : 5;
      particles = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4;
          const alpha = imgData[idx + 3];
          if (alpha > 110) {
            const r = imgData[idx];
            const g = imgData[idx + 1];
            const b = imgData[idx + 2];
            particles.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              size: width < 520 ? 1.45 : 1.75,
              color: `rgb(${r},${g},${b})`,
            });
          }
        }
      }

      drawFrame();
    };

    const spawnRing = (x: number, y: number, color = '#D9A441', maxR = 135) => {
      rings.push({ x, y, r: 8, maxR, alpha: 0.85, color });
    };

    const triggerBurst = (cx: number, cy: number) => {
      spawnRing(cx, cy, '#E85D2A', 175);
      spawnRing(cx, cy, '#D9A441', 110);
      setInteractionHint('BURST');
      window.setTimeout(() => {
        setInteractionHint(pointer.inside ? 'HOVER' : 'REST');
      }, 450);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 190) {
          const force = (1 - d / 190) * 16;
          p.vx += (dx / d) * force + (Math.random() - 0.5) * 4;
          p.vy += (dy / d) * force + (Math.random() - 0.5) * 4;
        }
      }
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        const dx = c.x - cx;
        const dy = c.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 200) {
          const f = (1 - d / 200) * 11;
          c.vx += (dx / d) * f;
          c.vy += (dy / d) * f;
          c.vrot += (Math.random() - 0.5) * 0.25;
        }
      }
    };

    const updatePointerCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;
      pointer.vx = nx - (pointer.px < -1000 ? nx : pointer.px);
      pointer.vy = ny - (pointer.py < -1000 ? ny : pointer.py);
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      pointer.px = nx;
      pointer.py = ny;
      pointer.x = nx;
      pointer.y = ny;

      const nearVertical = ny > -90 && ny < height + 90;
      const nearHorizontal = nx > -90 && nx < width + 90;
      const wasInside = pointer.inside;
      pointer.inside = nx >= 0 && nx <= width && ny >= 0 && ny <= height;
      pointer.active = nearVertical && nearHorizontal;

      if (pointer.inside && !wasInside) {
        setInteractionHint('HOVER');
        spawnRing(nx, ny, '#D9A441', 90);
      } else if (!pointer.inside && wasInside) {
        setInteractionHint('REST');
      }

      if (pointer.inside && pointer.speed > 34 && rings.length < 6) {
        spawnRing(nx, ny, '#E85D2A', 105);
      }
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      triggerBurst(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.active = false;
      setInteractionHint('REST');
    };

    buildWordmark();
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);

    let resizeRaf = 0;
    const resizeObs = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => buildWordmark());
    });
    resizeObs.observe(wrap);

    // Ensure webfont Syne is rasterized once loaded
    document.fonts?.ready?.then(() => {
      if (!disposed) buildWordmark();
    });

    const render = () => {
      drawFrame();
      if (!disposed && !reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('pointermove', onWindowPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      resizeObs.disconnect();
    };
  }, [text]);

  return (
    <div
      ref={wrapRef}
      data-cursor="EXPLORE"
      className={`relative w-full select-none overflow-hidden rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F]/65 px-3 py-3 backdrop-blur-md transition-colors hover:border-[#E85D2A]/45 ${className}`}
    >
      <div className="mb-1 flex flex-wrap items-center justify-between gap-1 px-2 font-mono text-[8px] tracking-[0.12em] text-[#F4F1EA]/55 sm:px-3 sm:text-[9px] sm:tracking-[0.2em]">
        <span>
          INTERACTIVE WORDMARK
          <span className="hidden sm:inline"> // HOVER OR CLICK TO DISRUPT</span>
          <span className="sm:hidden"> // TAP TO DISRUPT</span>
        </span>
        <span
          className={
            interactionHint === 'BURST'
              ? 'text-[#E85D2A]'
              : interactionHint === 'HOVER'
                ? 'text-[#D9A441]'
                : 'text-[#F4F1EA]/45'
          }
        >
          STATE: {interactionHint}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label={text}
        className="block w-full touch-pan-y"
      />
    </div>
  );
}
