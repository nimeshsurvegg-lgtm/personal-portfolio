import { useEffect, useRef, useState } from 'react';
import { Eye, RotateCcw } from 'lucide-react';

interface ParticlePortraitFrameProps {
  src: string;
  alt: string;
  ready: boolean;
  className?: string;
}

interface DroneParticle {
  launchX: number;
  launchY: number;
  sx: number;
  sy: number;
  sz: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  twinklePhase: number;
  delay: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

/**
 * Drone-Swarm -> Glowing 3D Fibonacci Sphere -> Contrast-Stretched Stippled Portrait.
 * Preserves the pure night-sky pointillist aesthetic while stretching facial contrast
 * and removing the studio backdrop so hair, eyes, mustache, collar, and tie read crisply.
 */
export function ParticlePortraitFrame({
  src,
  alt,
  ready,
  className = '',
}: ParticlePortraitFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [replaySeed, setReplaySeed] = useState(0);
  const [showHdPhoto, setShowHdPhoto] = useState(false);

  const showHdRef = useRef(showHdPhoto);
  showHdRef.current = showHdPhoto;
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setShowHdPhoto(true);
      return;
    }

    let width = container.clientWidth || 260;
    let height = container.clientHeight || 325;

    const syncSize = () => {
      width = container.clientWidth || 260;
      height = container.clientHeight || 325;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    let drones: DroneParticle[] = [];
    const bgStars = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: 0.5 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
    }));
    const sparks: Spark[] = [];
    let fireworksFired = false;

    const pointer = { x: -999, y: -999, active: false };
    let seqTime = 0;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const buildDronesFromImage = (loadedImg: HTMLImageElement) => {
      const sampleW = 156;
      const sampleH = 195;
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      if (!octx) return;

      const imgAspect = loadedImg.width / Math.max(1, loadedImg.height);
      const boxAspect = sampleW / sampleH;
      let drawW = sampleW;
      let drawH = sampleH;
      let dx = 0;
      if (imgAspect > boxAspect) {
        drawH = sampleH;
        drawW = drawH * imgAspect;
        dx = (sampleW - drawW) * 0.5;
      } else {
        drawW = sampleW;
        drawH = drawW / imgAspect;
      }
      octx.drawImage(loadedImg, dx, 0, drawW, drawH);

      const data = octx.getImageData(0, 0, sampleW, sampleH).data;
      const lumBuf = new Float32Array(sampleW * sampleH);
      for (let i = 0; i < sampleW * sampleH; i++) {
        const p = i * 4;
        lumBuf[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
      }

      // 1. Flood-fill removal of the studio wall starting from perimeter top/left/right borders
      const isBgPixel = new Uint8Array(sampleW * sampleH);
      const visited = new Uint8Array(sampleW * sampleH);
      const queue: number[] = [];

      const isWallPixel = (x: number, y: number) => {
        const idx = y * sampleW + x;
        const p = idx * 4;
        const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
        const minC = Math.min(data[p], data[p + 1], data[p + 2]);
        return lumBuf[idx] > 142 && maxC - minC < 28;
      };

      for (let x = 0; x < sampleW; x++) queue.push(x);
      for (let y = 0; y < Math.floor(sampleH * 0.72); y++) {
        queue.push(y * sampleW);
        queue.push(y * sampleW + (sampleW - 1));
      }

      let head = 0;
      while (head < queue.length) {
        const idx = queue[head++];
        if (visited[idx]) continue;
        visited[idx] = 1;
        const px = idx % sampleW;
        const py = Math.floor(idx / sampleW);
        if (!isWallPixel(px, py)) continue;
        // Protect crisp inner white shirt collar & tie inside suit V-opening without catching side neck wall
        if (py > sampleH * 0.63 && Math.abs(px - sampleW * 0.5) < sampleW * 0.13) continue;

        isBgPixel[idx] = 1;
        if (px > 0) queue.push(idx - 1);
        if (px < sampleW - 1) queue.push(idx + 1);
        if (py > 0) queue.push(idx - sampleW);
        if (py < sampleH - 1) queue.push(idx + sampleW);
      }

      // 2. Compute face luminance bounds to stretch facial micro-contrast cleanly
      const faceLums: number[] = [];
      for (let y = Math.floor(sampleH * 0.18); y < Math.floor(sampleH * 0.62); y++) {
        for (let x = Math.floor(sampleW * 0.25); x < Math.floor(sampleW * 0.75); x++) {
          const idx = y * sampleW + x;
          if (!isBgPixel[idx]) faceLums.push(lumBuf[idx]);
        }
      }
      faceLums.sort((a, b) => a - b);
      const faceLow = faceLums[Math.floor(faceLums.length * 0.18)] ?? 55;
      const faceHigh = faceLums[Math.floor(faceLums.length * 0.92)] ?? 185;
      const faceSpan = Math.max(30, faceHigh - faceLow);

      // 3. Deterministic halftone-like importance stippling + edge contour rim
      const candidates: { tx: number; ty: number; size: number; color: string; priority: number }[] = [];
      const bayer4 = [
        [0.06, 0.56, 0.19, 0.69],
        [0.81, 0.31, 0.94, 0.44],
        [0.25, 0.75, 0.13, 0.63],
        [0.88, 0.38, 0.98, 0.50],
      ];

      for (let y = 2; y < sampleH - 2; y += 1) {
        for (let x = 2; x < sampleW - 2; x += 1) {
          const idx = y * sampleW + x;
          if (isBgPixel[idx]) continue;

          const nx = x / sampleW;
          const ny = y / sampleH;
          if (ny < 0.05 || nx < 0.08 || nx > 0.92 || ny > 0.96) continue;

          // Edge & rim detector (captures hairline, glasses-free eyes/brows, suit lapels, collar folds)
          const gx = Math.abs(lumBuf[idx + 1] - lumBuf[idx - 1]);
          const gy = Math.abs(lumBuf[idx + sampleW] - lumBuf[idx - sampleW]);
          const edge = Math.hypot(gx, gy);

          // Check outer silhouette boundary against flood-filled wall for clean hair/shoulder rim
          const onHairOrSuitRim =
            isBgPixel[idx - 1] ||
            isBgPixel[idx + 1] ||
            isBgPixel[idx - sampleW] ||
            isBgPixel[idx - 2] ||
            isBgPixel[idx + 2];

          const inCollarZone = ny > 0.62 && Math.abs(nx - 0.5) < 0.14;
          const inFaceZone = Math.hypot((nx - 0.5) * 1.5, (ny - 0.38) * 1.05) < 0.28;

          let intensity = 0;
          if (inFaceZone) {
            // Contrast stretch keeps eyes, eyebrows, nostrils, lips, and mustache darkly etched
            const norm = Math.max(0, Math.min(1, (lumBuf[idx] - faceLow) / faceSpan));
            intensity = Math.pow(norm, 1.35);
          } else if (inCollarZone) {
            // Crisp white shirt collar & black tie contrast
            intensity = Math.max(0, Math.min(1, (lumBuf[idx] - 55) / 170));
          } else {
            // Hair & dark blazer: illuminate subtle edge rims & lapels cleanly
            intensity = onHairOrSuitRim
              ? 0.52
              : edge > 18
              ? Math.min(0.7, edge / 55)
              : lumBuf[idx] > 75
              ? Math.min(0.4, (lumBuf[idx] - 75) / 140)
              : 0;
          }

          // Clean ordered Bayer threshold eliminates random confetti noise while rendering recognizable facial tone!
          const threshold = bayer4[y % 4][x % 4];
          if (intensity > threshold && intensity > 0.14) {
            const tx = nx * width;
            const ty = ny * height;
            const isBright = intensity > 0.72;
            const isRim = onHairOrSuitRim && !inFaceZone;
            const color = isRim
              ? '#A78BFA'
              : isBright
              ? '#F8FAFC'
              : intensity > 0.45
              ? '#DDD6FE'
              : '#A5B4FC';
            const size = isBright ? 1.75 : intensity > 0.42 ? 1.35 : 1.05;

            candidates.push({
              tx,
              ty,
              size,
              color,
              priority: (inFaceZone ? 1.5 : 0.7) + intensity,
            });
          }
        }
      }

      const maxParticles = 5200;
      const picked =
        candidates.length > maxParticles
          ? candidates.sort((a, b) => b.priority - a.priority).slice(0, maxParticles)
          : candidates;

      const total = picked.length;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      drones = picked.map((p, i) => {
        const ySphere = 1 - (i / Math.max(1, total - 1)) * 2;
        const rSlice = Math.sqrt(Math.max(0, 1 - ySphere * ySphere));
        const theta = goldenAngle * i;
        const sx = Math.cos(theta) * rSlice;
        const sz = Math.sin(theta) * rSlice;

        const lx = width * 0.5 + (Math.random() - 0.5) * width * 0.3;
        const ly = height + 8 + Math.random() * 20;

        return {
          launchX: lx,
          launchY: ly,
          sx,
          sy: ySphere,
          sz,
          tx: p.tx,
          ty: p.ty,
          x: lx,
          y: ly,
          vx: 0,
          vy: 0,
          size: p.size,
          color: p.color,
          twinklePhase: Math.random() * Math.PI * 2,
          delay: (1 - p.ty / height) * 0.32 + Math.random() * 0.1,
        };
      });
    };

    img.onload = () => buildDronesFromImage(img);
    img.src = src;

    const spawnFirework = (fx: number, fy: number, burstColor: string) => {
      for (let i = 0; i < 36; i++) {
        const angle = (i / 36) * Math.PI * 2 + Math.random() * 0.2;
        const spd = 26 + Math.random() * 60;
        sparks.push({
          x: fx,
          y: fy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 1,
          color: burstColor,
          size: 1.2 + Math.random() * 1.1,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    const resizeObs = new ResizeObserver(syncSize);
    resizeObs.observe(container);

    let rafId = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;

      if (readyRef.current && drones.length > 0) {
        seqTime += dt;
      }

      ctx.fillStyle = '#06080E';
      ctx.fillRect(0, 0, width, height);

      bgStars.forEach((st) => {
        const tw = 0.18 + Math.abs(Math.sin(now * 0.0015 + st.phase)) * 0.45;
        ctx.fillStyle = `rgba(226, 212, 255, ${tw.toFixed(2)})`;
        ctx.fillRect(st.x, st.y, st.r, st.r);
      });

      const cx = width * 0.5;
      const cy = height * 0.44;
      const sphereR = Math.min(width, height) * 0.34;
      const rot = seqTime * 1.65;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      if (seqTime > 1.0 && !fireworksFired) {
        fireworksFired = true;
        spawnFirework(width * 0.22, height * 0.2, '#D9A441');
        spawnFirework(width * 0.78, height * 0.24, '#C4B5FD');
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.vy += 42 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.alpha -= dt * 0.95;
        if (sp.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.fillStyle = sp.color;
        ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
      }
      ctx.globalAlpha = 1;

      if (!showHdRef.current && drones.length > 0) {
        for (let i = 0; i < drones.length; i++) {
          const d = drones[i];
          const localT = Math.max(0, seqTime - d.delay * 0.35);

          const rx = d.sx * cosR - d.sz * sinR;
          const rz = d.sx * sinR + d.sz * cosR;
          const projScale = 1 / (2.45 - rz * 0.65);
          const sphereX = cx + rx * sphereR * projScale * 1.55;
          const sphereY = cy + d.sy * sphereR * projScale * 1.55;

          let goalX = d.launchX;
          let goalY = d.launchY;

          if (localT < 0.85) {
            const p = Math.min(1, localT / 0.85);
            const ease = 1 - Math.pow(1 - p, 2);
            const swirl = (1 - ease) * Math.sin(p * Math.PI * 3 + d.twinklePhase) * 26;
            goalX = d.launchX + (sphereX - d.launchX) * ease + swirl;
            goalY = d.launchY + (sphereY - d.launchY) * ease;
          } else if (seqTime < 1.85) {
            goalX = sphereX;
            goalY = sphereY;
          } else {
            const mp = Math.min(1, Math.max(0, (seqTime - 1.85 - d.delay * 0.4) / 1.25));
            const ease = 1 - Math.pow(1 - mp, 3);
            const arcOffset = Math.sin(mp * Math.PI) * (rx * 24);
            goalX = sphereX + (d.tx - sphereX) * ease + arcOffset;
            goalY = sphereY + (d.ty - sphereY) * ease - Math.sin(mp * Math.PI) * 16;
          }

          if (pointer.active && seqTime > 2.2) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (dist < 40) {
              const force = (1 - dist / 40) * 14;
              goalX += (dx / dist) * force;
              goalY += (dy / dist) * force;
            }
          }

          const stiffness = seqTime > 3.3 ? 16 : 12.5;
          d.vx += (goalX - d.x) * stiffness * dt;
          d.vy += (goalY - d.y) * stiffness * dt;
          d.vx *= 0.78;
          d.vy *= 0.78;
          d.x += d.vx;
          d.y += d.vy;

          const shimmer =
            seqTime > 3.3
              ? 0.9 + Math.sin(now * 0.002 + d.twinklePhase) * 0.08
              : 0.82 + Math.sin(now * 0.004 + d.twinklePhase) * 0.16;
          ctx.globalAlpha = shimmer;
          ctx.fillStyle = d.color;
          ctx.fillRect(d.x, d.y, d.size, d.size);
        }
        ctx.globalAlpha = 1;
      }

      if (!showHdRef.current && seqTime < 2.1) {
        const skyAlpha = Math.max(0, 1 - seqTime / 2.1) * 0.85;
        ctx.fillStyle = `rgba(14, 18, 28, ${skyAlpha.toFixed(2)})`;
        for (let bx = 0; bx < width; bx += 18) {
          const bh = 8 + ((bx * 37) % 16);
          ctx.fillRect(bx, height - bh, 14, bh);
        }
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      resizeObs.disconnect();
    };
  }, [src, replaySeed]);

  return (
    <div
      ref={containerRef}
      data-cursor="INSPECT"
      className={`group relative overflow-hidden bg-[#06080E] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className={`block h-full w-full transition-opacity duration-500 ${
          showHdPhoto ? 'opacity-10' : 'opacity-100'
        }`}
      />

      <img
        src={src}
        alt={alt}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${
          showHdPhoto ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setShowHdPhoto(false);
            setReplaySeed((s) => s + 1);
          }}
          title="Replay Sphere to Portrait Morph"
          aria-label="Replay portrait transition"
          className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/80 px-2 py-1 font-mono text-[9px] text-[#D9A441] backdrop-blur-md transition hover:border-[#E85D2A] hover:text-[#F4F1EA]"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          <span>MORPH</span>
        </button>

        <button
          type="button"
          onClick={() => setShowHdPhoto((v) => !v)}
          title={showHdPhoto ? 'Switch back to Drone Swarm Portrait' : 'View HD Portrait Photo'}
          aria-label={showHdPhoto ? 'Switch back to Drone Swarm Portrait' : 'View HD Portrait Photo'}
          className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/80 px-2 py-1 font-mono text-[9px] text-[#F4F1EA]/85 backdrop-blur-md transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
        >
          <Eye className="h-2.5 w-2.5" />
          <span>{showHdPhoto ? 'SWARM' : 'HD'}</span>
        </button>
      </div>
    </div>
  );
}
