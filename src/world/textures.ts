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
  dispose: () => void;
}

/**
 * Generates original 16x16 procedural pixel textures for crisp indie-voxel surfaces.
 */
export function createVoxelTextures(): VoxelTextureSet {
  const rand = seededRand(4219);

  const grass = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#3d6b47';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.25 ? '#487a53' : r < 0.5 ? '#325a3c' : r < 0.6 ? '#53895f' : '#3d6b47';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const path = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#c8beaa';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.25 ? '#b3a792' : r < 0.5 ? '#d8cfbe' : '#c8beaa';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = 'rgba(20, 24, 31, 0.16)';
    ctx.fillRect(0, 7, s, 1);
    ctx.fillRect(8, 0, 1, 7);
    ctx.fillRect(4, 8, 1, 8);
  });

  const stone = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#6f7785';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.3 ? '#616876' : r < 0.6 ? '#7f8794' : '#6f7785';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, s, 1);
    ctx.fillRect(0, 8, s, 1);
  });

  const wood = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#7c5338';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      ctx.fillStyle = y % 4 === 0 ? '#5c3b26' : y % 2 === 0 ? '#8c6143' : '#7c5338';
      ctx.fillRect(0, y, s, 1);
    }
  });

  const obsidian = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#181d26';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.2 ? '#232a37' : r < 0.35 ? '#10141b' : '#181d26';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.22)';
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
    ctx.fillStyle = '#245842';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#3ca374';
    ctx.fillRect(2, 2, 3, 8);
    ctx.fillRect(5, 2, 5, 2);
    ctx.strokeStyle = '#6ee7b7';
    ctx.strokeRect(0.5, 0.5, s - 1, s - 1);
  });

  const brass = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#f2cc73';
    ctx.fillRect(2, 2, s - 4, 2);
    ctx.fillStyle = '#9e711f';
    ctx.fillRect(0, s - 2, s, 2);
  });

  const leaves = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#2d5a3b';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = rand();
        ctx.fillStyle = r < 0.3 ? '#1e4229' : r < 0.65 ? '#3b734b' : '#2d5a3b';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const water = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#1f6f8b';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#38a3c7';
    ctx.fillRect(2, 3, 6, 2);
    ctx.fillRect(9, 10, 5, 2);
    ctx.fillStyle = '#89d4ec';
    ctx.fillRect(4, 3, 2, 1);
    ctx.fillRect(10, 10, 2, 1);
  });
  water.wrapS = THREE.RepeatWrapping;
  water.wrapT = THREE.RepeatWrapping;
  water.repeat.set(6, 6);

  const server = createPixelCanvas(16, (ctx, s) => {
    ctx.fillStyle = '#14181f';
    ctx.fillRect(0, 0, s, s);
    for (let y = 2; y < s - 1; y += 3) {
      ctx.fillStyle = '#252d3a';
      ctx.fillRect(2, y, s - 4, 2);
      ctx.fillStyle = y % 6 === 2 ? '#e85d2a' : '#2dd4bf';
      ctx.fillRect(3, y, 2, 1);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(11, y, 2, 1);
    }
  });

  const all = [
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
  ];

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
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
