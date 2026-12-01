import { useEffect, useRef } from 'react';

interface FieldNode {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
}

/**
 * Interactive background particle mesh where nodes repel away from the pointer
 * and spring back into connected geometric constellations.
 */
export function CursorParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: FieldNode[] = [];
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    const init = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const count = w < 768 ? 28 : 54;
      nodes = Array.from({ length: count }, () => {
        const ox = Math.random() * w;
        const oy = Math.random() * h;
        return {
          ox,
          oy,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          phase: Math.random() * Math.PI * 2,
          radius: 1.2 + Math.random() * 1.4,
        };
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.vx = e.clientX - (pointer.active ? pointer.x : e.clientX);
      pointer.vy = e.clientY - (pointer.active ? pointer.y : e.clientY);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    init();
    window.addEventListener('resize', init);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const repelRadius = 155;
    const linkDist = 130;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = now * 0.0006;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = n.ox + Math.sin(t + n.phase) * 18;
        const driftY = n.oy + Math.cos(t * 0.9 + n.phase) * 18;

        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < repelRadius) {
            const force = (1 - d / repelRadius) * 4.2;
            n.vx += (dx / d) * force + pointer.vx * 0.04;
            n.vy += (dy / d) * force + pointer.vy * 0.04;
          }
        }

        n.vx = (n.vx + (driftX - n.x) * 0.038) * 0.86;
        n.vy = (n.vy + (driftY - n.y) * 0.038) * 0.86;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw proximity links
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.16;
            ctx.strokeStyle = `rgba(217, 164, 65, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes (highlight displaced nodes in ember)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const speed = Math.hypot(n.vx, n.vy);
        ctx.fillStyle = speed > 1.2 ? 'rgba(232, 93, 42, 0.75)' : 'rgba(244, 241, 234, 0.28)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius + Math.min(1.5, speed * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', init);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] opacity-75 mix-blend-screen"
    />
  );
}
