import { useEffect, useRef } from 'react';
import type { TechItem } from '../data/techStack';

export type PhysicsFieldMode = 'magnet' | 'repel';

interface TechConstellationCanvasProps {
  items: TechItem[];
  activeId: string;
  onSelect: (item: TechItem) => void;
  fieldMode: PhysicsFieldMode;
  pulseVersion: number;
}

interface SkillBody {
  item: TechItem;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  orbitDist: number;
  baseAngle: number;
  angularSpeed: number;
}

function sharesProject(a: TechItem, b: TechItem): boolean {
  return a.usedIn.some((ua) => b.usedIn.some((ub) => ub.label === ua.label));
}

/**
 * Interactive 2D DPR Physics & Gravity Arena where verified Resume skills float
 * as magnetic/repulsive orbs with orb-to-orb collisions, drag-and-throw inertia,
 * shared-project energy filaments, and shockwave ripples.
 */
export function TechConstellationCanvas({
  items,
  activeId,
  onSelect,
  fieldMode,
  pulseVersion,
}: TechConstellationCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const itemsRef = useRef(items);
  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelect);
  const fieldModeRef = useRef(fieldMode);
  const pulseQueueRef = useRef(0);

  itemsRef.current = items;
  activeIdRef.current = activeId;
  onSelectRef.current = onSelect;
  fieldModeRef.current = fieldMode;

  useEffect(() => {
    if (pulseVersion > 0) {
      pulseQueueRef.current += 1;
    }
  }, [pulseVersion]);

  useEffect(() => {
    const container = hostRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = container.clientWidth || 640;
    let height = container.clientHeight || 440;

    const syncSize = () => {
      width = container.clientWidth || 640;
      height = container.clientHeight || 440;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const cx = () => width * 0.5;
    const cy = () => height * (width < 520 ? 0.53 : 0.5);

    const buildBodies = (): SkillBody[] => {
      const list = itemsRef.current;
      const compact = width < 520;
      const dense = list.length > 18;
      const minDim = Math.min(width, height);
      return list.map((item, idx) => {
        const ringFactor = item.orbitRing === 1 ? 0.22 : item.orbitRing === 2 ? 0.34 : 0.43;
        const orbitDist = Math.max(54, minDim * ringFactor);
        const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI * 0.5;
        const isLang = item.category === 'Programming Languages';
        const isLongLabel = item.name.length > 12;
        const baseRadius = compact
          ? dense
            ? isLongLabel
              ? 24
              : 20
            : isLongLabel
            ? 29
            : isLang
            ? 26
            : 25
          : dense
          ? isLongLabel
            ? 34
            : isLang
            ? 31
            : 29
          : isLongLabel
          ? 39
          : isLang
          ? 35
          : 33;
        return {
          item,
          x: cx() + Math.cos(angle) * orbitDist * 1.15,
          y: cy() + Math.sin(angle) * orbitDist * 0.9,
          vx: 0,
          vy: 0,
          radius: baseRadius,
          orbitDist,
          baseAngle: angle,
          angularSpeed: (item.orbitRing % 2 === 0 ? -1 : 1) * (0.11 + (idx % 3) * 0.025),
        };
      });
    };

    let bodies = buildBodies();

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      hoveredId: null as string | null,
      dragBody: null as SkillBody | null,
      downX: 0,
      downY: 0,
      movedDist: 0,
    };

    const shockwaves: { x: number; y: number; r: number; maxR: number; alpha: number }[] = [];

    const triggerShockwave = (ox: number, oy: number, power = 420) => {
      shockwaves.push({
        x: ox,
        y: oy,
        r: 18,
        maxR: Math.max(width, height) * 0.72,
        alpha: 0.95,
      });
      bodies.forEach((b) => {
        const dx = b.x - ox;
        const dy = b.y - oy;
        const d = Math.hypot(dx, dy) || 1;
        const impulse = power / Math.max(45, d * 0.42);
        b.vx += (dx / d) * impulse * 0.38;
        b.vy += (dy / d) * impulse * 0.38;
      });
    };

    const getLocalXY = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const hitBody = (x: number, y: number): SkillBody | null => {
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i];
        if (Math.hypot(x - b.x, y - b.y) <= b.radius + 6) return b;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const { x, y } = getLocalXY(e.clientX, e.clientY);
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.downX = x;
      pointer.downY = y;
      pointer.movedDist = 0;

      const hit = hitBody(x, y);
      if (hit) {
        pointer.dragBody = hit;
        canvas.setPointerCapture?.(e.pointerId);
      } else {
        triggerShockwave(x, y, 280);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = getLocalXY(e.clientX, e.clientY);
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;

      if (pointer.dragBody) {
        pointer.movedDist += Math.hypot(x - pointer.downX, y - pointer.downY);
        const b = pointer.dragBody;
        b.vx = (x - b.x) * 0.45;
        b.vy = (y - b.y) * 0.45;
        b.x = Math.max(b.radius + 8, Math.min(width - b.radius - 8, x));
        b.y = Math.max(b.radius + 8, Math.min(height - b.radius - 8, y));
        pointer.hoveredId = b.item.id;
        return;
      }

      const hit = hitBody(x, y);
      pointer.hoveredId = hit ? hit.item.id : null;
      canvas.style.cursor = hit ? 'grab' : 'crosshair';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointer.dragBody) {
        if (pointer.movedDist < 10) {
          onSelectRef.current(pointer.dragBody.item);
          triggerShockwave(pointer.dragBody.x, pointer.dragBody.y, 210);
        }
        pointer.dragBody = null;
      }
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.hoveredId = null;
      pointer.dragBody = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const resizeObs = new ResizeObserver(() => {
      syncSize();
      bodies = buildBodies();
    });
    resizeObs.observe(container);

    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;
    let orbitTimeScale = 1;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - prevTime) / 1000);
      prevTime = now;
      const targetScale = pointer.hoveredId ? 0.08 : pointer.active ? 0.18 : 1;
      orbitTimeScale += (targetScale - orbitTimeScale) * Math.min(1, dt * 6);
      if (!reducedMotion) elapsed += dt * orbitTimeScale;

      if (pulseQueueRef.current > 0) {
        pulseQueueRef.current = 0;
        triggerShockwave(cx(), cy(), 480);
      }

      const centerX = cx();
      const centerY = cy();
      const activeItem =
        bodies.find((b) => b.item.id === activeIdRef.current)?.item ?? bodies[0]?.item;

      // 1. Physics Integration
      if (!reducedMotion) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b === pointer.dragBody) continue;

          // Target orbital home + subtle organic floating drift
          const angle = b.baseAngle + elapsed * b.angularSpeed;
          const stretchX = width > height ? 1.25 : 0.96;
          const stretchY = width > height ? 0.86 : 1.05;
          const driftX = Math.sin(elapsed * 0.85 + i * 1.3) * 6;
          const driftY = Math.cos(elapsed * 0.7 + i * 1.1) * 5;
          const tx = centerX + Math.cos(angle) * b.orbitDist * stretchX + driftX;
          const ty = centerY + Math.sin(angle) * b.orbitDist * stretchY + driftY;

          // Smooth spring pull back toward orbit slot (gentler when cursor is inside arena)
          const springGain = pointer.active ? 1.2 : 1.85;
          b.vx += (tx - b.x) * springGain * dt;
          b.vy += (ty - b.y) * springGain * dt;

          // Smooth cursor Magnet or Repel force
          if (pointer.active) {
            const dx = pointer.x - b.x;
            const dy = pointer.y - b.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (dist < 165) {
              const strength = (1 - dist / 165) * 11;
              if (fieldModeRef.current === 'magnet') {
                const desiredGap = b.radius + 36;
                const pushDir = dist > desiredGap ? 1 : -1.05;
                b.vx += (dx / dist) * strength * pushDir * dt;
                b.vy += (dy / dist) * strength * pushDir * dt;
              } else {
                b.vx -= (dx / dist) * strength * 1.25 * dt;
                b.vy -= (dy / dist) * strength * 1.25 * dt;
              }
            }
          }

          const damping = pointer.active ? 0.84 : 0.9;
          b.vx *= damping;
          b.vy *= damping;
          b.x += b.vx;
          b.y += b.vy;
        }

        // Elastic orb-to-orb collision resolution so labels never overlap
        const minOrbGap = width < 520 ? 5 : 10;
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.01;
            const minGap = a.radius + b.radius + minOrbGap;
            if (dist < minGap) {
              const overlap = (minGap - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;
              if (a !== pointer.dragBody) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
                a.vx -= nx * 0.2;
                a.vy -= ny * 0.2;
              }
              if (b !== pointer.dragBody) {
                b.x += nx * overlap;
                b.y += ny * overlap;
                b.vx += nx * 0.2;
                b.vy += ny * 0.2;
              }
            }
          }
        }

        // Soft arena boundary clamp after collision resolution so no orb clips edges or top HUD
        const headerClearance = width < 520 ? 32 : 24;
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const pad = b.radius + 8;
          const topPad = b.radius + headerClearance;
          if (b.x < pad) {
            b.x = pad;
            b.vx = Math.abs(b.vx) * 0.7;
          } else if (b.x > width - pad) {
            b.x = width - pad;
            b.vx = -Math.abs(b.vx) * 0.7;
          }
          if (b.y < topPad) {
            b.y = topPad;
            b.vy = Math.abs(b.vy) * 0.7;
          } else if (b.y > height - pad) {
            b.y = height - pad;
            b.vy = -Math.abs(b.vy) * 0.7;
          }
        }
      }

      // 2. Render Background & Concentric Telemetry Rings
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(244, 241, 234, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < width; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 40; gy < height; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const minDim = Math.min(width, height);
      [0.22, 0.34, 0.43].forEach((factor, idx) => {
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          centerY,
          Math.max(58, minDim * factor) * (width > height ? 1.25 : 0.96),
          Math.max(58, minDim * factor) * (width > height ? 0.86 : 1.05),
          0,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle =
          idx === 0
            ? 'rgba(232, 93, 42, 0.16)'
            : idx === 1
            ? 'rgba(217, 164, 65, 0.14)'
            : 'rgba(56, 189, 248, 0.14)';
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Shockwaves
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.r += 340 * dt;
        sw.alpha *= 0.93;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${sw.alpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        if (sw.r > sw.maxR || sw.alpha < 0.04) shockwaves.splice(s, 1);
      }

      // 3. Draw Shared-Project Energy Filaments for Active / Hovered Skill
      const focusItem =
        bodies.find((b) => b.item.id === pointer.hoveredId)?.item ?? activeItem;
      const focusBody = bodies.find((b) => b.item.id === focusItem?.id);

      if (focusBody && focusItem) {
        bodies.forEach((other) => {
          if (other === focusBody) return;
          if (sharesProject(focusItem, other.item)) {
            ctx.beginPath();
            ctx.moveTo(focusBody.x, focusBody.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = 'rgba(217, 164, 65, 0.42)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        });
      }

      // Pointer Tether Lines
      if (pointer.active && !pointer.dragBody) {
        bodies.forEach((b) => {
          const dist = Math.hypot(pointer.x - b.x, pointer.y - b.y);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              fieldModeRef.current === 'magnet'
                ? `rgba(232, 93, 42, ${((1 - dist / 145) * 0.45).toFixed(2)})`
                : `rgba(56, 189, 248, ${((1 - dist / 145) * 0.45).toFixed(2)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        });
      }

      // 4. Draw Luminous Floating Skill Orbs
      bodies.forEach((b) => {
        const isActive = b.item.id === activeIdRef.current;
        const isHovered = b.item.id === pointer.hoveredId;
        const connected = focusItem ? sharesProject(focusItem, b.item) && !isActive : false;

        const r = b.radius * (isActive ? 1.12 : isHovered ? 1.07 : 1);

        // Outer halo
        if (isActive || isHovered) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, r + 7 + Math.sin(elapsed * 4) * 1.5, 0, Math.PI * 2);
          ctx.strokeStyle = isActive ? 'rgba(232, 93, 42, 0.65)' : 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Orb fill gradient
        const grad = ctx.createRadialGradient(
          b.x - r * 0.3,
          b.y - r * 0.3,
          2,
          b.x,
          b.y,
          r
        );
        if (isActive) {
          grad.addColorStop(0, '#ff8e61');
          grad.addColorStop(1, '#c94317');
        } else if (isHovered) {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(1, '#0c4a6e');
        } else if (connected) {
          grad.addColorStop(0, '#2a2216');
          grad.addColorStop(1, '#14181F');
        } else {
          grad.addColorStop(0, '#1e2430');
          grad.addColorStop(1, '#0e1117');
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = isActive
          ? '#ffd166'
          : isHovered
          ? '#7dd3fc'
          : connected
          ? '#D9A441'
          : b.item.orbitRing === 1
          ? 'rgba(232, 93, 42, 0.5)'
          : b.item.orbitRing === 2
          ? 'rgba(217, 164, 65, 0.45)'
          : 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = isActive ? 2.2 : 1.3;
        ctx.stroke();

        // Crisp Label inside Orb (auto wrapped onto max 2 lines if multi-word)
        ctx.fillStyle = isActive ? '#0B0D10' : '#F4F1EA';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const words = b.item.name.split(' ');
        const fontSize =
          width < 520
            ? b.item.name.length > 15
              ? 8
              : 9.5
            : b.item.name.length > 16
            ? 9.2
            : b.item.name.length > 11
            ? 10
            : 11;
        ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;

        if (words.length >= 2 && b.item.name.length > 10) {
          const mid = Math.ceil(words.length / 2);
          const line1 = words.slice(0, mid).join(' ');
          const line2 = words.slice(mid).join(' ');
          ctx.fillText(line1, b.x, b.y - fontSize * 0.62, r * 1.65);
          ctx.fillText(line2, b.x, b.y + fontSize * 0.62, r * 1.65);
        } else {
          ctx.fillText(b.item.name, b.x, b.y, r * 1.7);
        }
      });
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      resizeObs.disconnect();
    };
  }, [items]);

  return (
    <div
      ref={hostRef}
      data-cursor="EXPLORE"
      aria-label="Interactive physics gravity skill arena — click, drag, or throw orbs to inspect Resume skills"
      className="relative h-[380px] w-full overflow-hidden rounded-3xl border border-[#F4F1EA]/12 bg-[#0B0D10] shadow-inner select-none sm:h-[440px]"
    >
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />
      <div className="pointer-events-none absolute left-4 top-3 z-10 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#D9A441]/90">
        <span>DRAG &amp; THROW ORBS · CLICK TO INSPECT</span>
        <span className="hidden text-[#F4F1EA]/40 sm:inline">|</span>
        <span className="hidden text-[#38BDF8] sm:inline">CLICK EMPTY SPACE FOR SHOCKWAVE</span>
      </div>
    </div>
  );
}
