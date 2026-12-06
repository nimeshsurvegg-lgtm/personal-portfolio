import * as THREE from 'three';

function createPixelCanvas(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface VoxelTextureSet {
  grass: THREE.CanvasTexture;
  path: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  obsidian: THREE.CanvasTexture;
  terracotta: THREE.CanvasTexture;
  emeraldGlass: THREE.CanvasTexture;
  brass: THREE.CanvasTexture;
  leaves: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  server: THREE.CanvasTexture;
  neonEmber: THREE.CanvasTexture;
  neonCyan: THREE.CanvasTexture;
  parchment: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates crisp 16x16 pixel-art procedural textures fusing Minecraft voxel tangibility
 * with a dark futuristic obsidian/ember/cyan palette.
 */
export function createVoxelTextures(): VoxelTextureSet {
  const rand = seededRand(4219);

  const grass = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#2d5841';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.25 ? '#36694d' : r < 0.5 ? '#244734' : r < 0.62 ? '#437d5d' : '#2d5841';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const path = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#28303d';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.22 ? '#323b4a' : r < 0.45 ? '#212833' : '#28303d';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = 'rgba(217, 164, 65, 0.22)';
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, s - 1, s, 1);
  });

  const stone = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#535b6b';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.3 ? '#464d5c' : r < 0.6 ? '#616a7a' : '#535b6b';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = 'rgba(11, 13, 16, 0.25)';
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 8, s, 1);
  });

  const wood = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#734b32';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      ctx.fillStyle = y % 4 === 0 ? '#543521' : y % 2 === 0 ? '#855a3e' : '#734b32';
      ctx.fillRect(0, y, s, 1);
    }
  });

  const obsidian = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.2 ? '#1e2532' : r < 0.36 ? '#0d1118' : '#141922';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.strokeStyle = 'rgba(232, 93, 42, 0.24)';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  const terracotta = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#c8532a';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.25 ? '#e85d2a' : r < 0.45 ? '#a4401e' : '#c8532a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const emeraldGlass = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#1f5440';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#38a173';
    ctx.fillRect(2, 2, 3, 9);
    ctx.fillRect(5, 2, 6, 2);
    ctx.strokeStyle = '#6ee7b7';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  const brass = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#f2cc73';
    ctx.fillRect(2, 2, s - 4, 2);
    ctx.fillStyle = '#966b1d';
    ctx.fillRect(0, s - 2, s, 2);
  });

  const leaves = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#285c3a';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.3 ? '#1c442a' : r < 0.65 ? '#397a50' : '#285c3a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const water = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#165a7a';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#2d8bb5';
    ctx.fillRect(2, 3, 5, 1);
    ctx.fillRect(9, 8, 5, 1);
    ctx.fillRect(4, 13, 6, 1);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(6, 5, 2, 1);
  });

  const server = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#0e131b';
    ctx.fillRect(0, 0, s, s);
    for (let y = 2; y < s - 1; y += 3) {
      ctx.fillStyle = '#1a2333';
      ctx.fillRect(1, y, s - 2, 2);
      ctx.fillStyle = y % 6 === 2 ? '#e85d2a' : '#38bdf8';
      ctx.fillRect(2, y, 2, 1);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(s - 5, y, 2, 1);
    }
  });

  const neonEmber = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#e85d2a';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#ff9d6e';
    ctx.fillRect(2, 2, s - 4, s - 4);
    ctx.strokeStyle = '#ffd166';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  const neonCyan = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(2, 2, s - 4, s - 4);
    ctx.strokeStyle = '#bae6fd';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  const parchment = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#e8e0cf';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#d8ceba';
    ctx.fillRect(0, 4, s, 1);
    ctx.fillRect(0, 10, s, 1);
    ctx.fillStyle = 'rgba(20,24,31,0.12)';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  return {
    grass,
    path,
    stone,
    wood,
    obsidian,
    terracotta,
    emeraldGlass,
    brass,
    leaves,
    water,
    server,
    neonEmber,
    neonCyan,
    parchment,
    dispose: () => {
      [
        grass,
        path,
        stone,
        wood,
        obsidian,
        terracotta,
        emeraldGlass,
        brass,
        leaves,
        water,
        server,
        neonEmber,
        neonCyan,
        parchment,
      ].forEach((t) => t.dispose());
    },
  };
}
