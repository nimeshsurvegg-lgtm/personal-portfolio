import * as THREE from 'three';
import { createVoxelTextures, type VoxelTextureSet } from './textures';
import {
  HIDDEN_DISCOVERIES,
  KNOWLEDGE_TOKENS,
  WORLD_CHECKPOINTS,
  WORLD_LANDMARKS,
  WORLD_NPCS,
} from './voxelData';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface PortalDoor {
  landmarkId: string;
  x: number;
  z: number;
  closedY: number;
  openY: number;
  mesh: THREE.Mesh;
  progress: number;
}

export interface BuiltVoxelWorld {
  scene: THREE.Scene;
  textures: VoxelTextureSet;
  colliders: ColliderBox[];
  waterMesh: THREE.Mesh;
  waterfallMesh: THREE.Mesh;
  cloudGroup: THREE.Group;
  animatedProps: {
    mesh: THREE.Object3D;
    speedY?: number;
    speedZ?: number;
    bobAmp?: number;
    orbitRadius?: number;
    orbitSpeed?: number;
    orbitCenterX?: number;
    orbitCenterZ?: number;
    baseY: number;
  }[];
  windFoliage: { mesh: THREE.Object3D; phase: number; baseRotZ: number }[];
  portalDoors: PortalDoor[];
  tokenMeshes: Map<string, THREE.Mesh>;
  discoveryMeshes: Map<string, THREE.Mesh>;
  checkpointMeshes: Map<string, THREE.Mesh>;
  npcRigs: { id: string; group: THREE.Group; badge: THREE.Mesh; baseY: number }[];
  lanternLights: THREE.PointLight[];
  lanternMeshes: THREE.MeshStandardMaterial;
  ambientParticles: THREE.Points;
  stars: THREE.Points;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  getGroundHeight: (x: number, z: number) => number;
  applyAtmosphere: (
    mode: 'auto' | 'sunrise' | 'day' | 'sunset' | 'night',
    elapsed: number
  ) => { label: string };
  dispose: () => void;
}

type MaterialKey =
  | 'grass'
  | 'path'
  | 'stone'
  | 'wood'
  | 'obsidian'
  | 'terracotta'
  | 'emeraldGlass'
  | 'brass'
  | 'leaves'
  | 'server'
  | 'neonEmber'
  | 'neonCyan'
  | 'parchment'
  | 'lantern';

interface VoxelTransform {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
}

// 5x5 pixel bitmap glyphs for monumental 3D architectural lettering ("NIMESH")
const LETTER_GLYPHS: Record<string, string[]> = {
  N: ['10001', '11001', '10101', '10011', '10001'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  H: ['10001', '10001', '11111', '10001', '10001'],
};

function makeNameplateSprite(title: string, accent: string, subtitle?: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = subtitle ? 132 : 108;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(11, 13, 16, 0.92)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 26px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, subtitle ? 48 : canvas.height / 2);

  if (subtitle) {
    ctx.fillStyle = '#D9A441';
    ctx.font = '600 17px monospace';
    ctx.fillText(subtitle, canvas.width / 2, 90);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(7.8, subtitle ? 1.84 : 1.5, 1);
  return sprite;
}

function isOnRoad(x: number, z: number): boolean {
  // Grand North-South Avenue (Contact Observatory -> MumbAIR -> Origin -> Southern Arch)
  if (Math.abs(x) <= 2.2 && z >= -48 && z <= 32) return true;
  // Project Islands Boulevards (z = -32 and z = -18)
  if (Math.abs(z + 32) <= 2.0 && Math.abs(x) <= 20) return true;
  if (Math.abs(z + 18) <= 2.0 && Math.abs(x) <= 25) return true;
  // West connector down to Text-to-Handwritten (x=-28, z=-4) & Journey Path
  if (Math.abs(x + 24) <= 1.9 && z >= -18 && z <= 18) return true;
  if (Math.abs(z + 4) <= 1.8 && x >= -28 && x <= -2) return true;
  // South District Boulevards (Journey Path <-> Origin <-> Skill Kingdom)
  if (Math.abs(z - 16) <= 1.9 && x >= -24 && x <= 21) return true;
  if (Math.abs(z - 30) <= 1.7 && x >= -16 && x <= 18) return true;
  // MumbAIR water bridge plaza
  if (Math.abs(x - 24) <= 1.8 && z >= -18 && z <= 16) return true;
  return false;
}

export function buildVoxelWorld(quality: 'low' | 'medium' | 'high'): BuiltVoxelWorld {
  const scene = new THREE.Scene();
  const fogColor = new THREE.Color('#131d2f');
  scene.background = fogColor.clone();
  scene.fog = new THREE.FogExp2(fogColor.getHex(), quality === 'low' ? 0.01 : 0.0068);

  const textures = createVoxelTextures();
  const colliders: ColliderBox[] = [];
  const animatedProps: BuiltVoxelWorld['animatedProps'] = [];
  const windFoliage: BuiltVoxelWorld['windFoliage'] = [];
  const portalDoors: PortalDoor[] = [];
  const tokenMeshes = new Map<string, THREE.Mesh>();
  const discoveryMeshes = new Map<string, THREE.Mesh>();
  const checkpointMeshes = new Map<string, THREE.Mesh>();
  const npcRigs: BuiltVoxelWorld['npcRigs'] = [];
  const lanternLights: THREE.PointLight[] = [];
  const disposables: { dispose: () => void }[] = [];

  // Lighting setup for Day / Sunrise / Sunset / Night transitions
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1c2533, 1.0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
  sunLight.position.set(34, 48, 28);
  sunLight.castShadow = quality !== 'low';
  if (sunLight.castShadow) {
    const mapSize = quality === 'high' ? 2048 : 1024;
    sunLight.shadow.mapSize.set(mapSize, mapSize);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 155;
    sunLight.shadow.camera.left = -62;
    sunLight.shadow.camera.right = 62;
    sunLight.shadow.camera.top = 62;
    sunLight.shadow.camera.bottom = -62;
    sunLight.shadow.bias = -0.0008;
  }
  scene.add(sunLight);

  // Night Starfield
  const starCount = quality === 'low' ? 160 : 360;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 92;
    starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    starPos[i * 3 + 1] = 16 + Math.sin(phi) * r;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#F4F1EA',
    size: 0.48,
    transparent: true,
    opacity: 0.35,
  });
  disposables.push(starGeo, starMat);
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Shared Materials Registry
  const makeMat = (map: THREE.CanvasTexture, opts: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.1, ...opts });
    disposables.push(m);
    return m;
  };

  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffaa44',
    emissive: '#e85d2a',
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });
  disposables.push(lanternMat);

  const materials: Record<MaterialKey, THREE.MeshStandardMaterial> = {
    grass: makeMat(textures.grass),
    path: makeMat(textures.path, { roughness: 0.72 }),
    stone: makeMat(textures.stone),
    wood: makeMat(textures.wood),
    obsidian: makeMat(textures.obsidian, { metalness: 0.32, roughness: 0.55 }),
    terracotta: makeMat(textures.terracotta),
    emeraldGlass: makeMat(textures.emeraldGlass, {
      transparent: true,
      opacity: 0.86,
      metalness: 0.2,
      roughness: 0.25,
    }),
    brass: makeMat(textures.brass, { metalness: 0.62, roughness: 0.32 }),
    leaves: makeMat(textures.leaves),
    server: makeMat(textures.server, { emissive: '#10243b', emissiveIntensity: 0.75 }),
    neonEmber: makeMat(textures.neonEmber, {
      emissive: '#e85d2a',
      emissiveIntensity: 1.25,
      roughness: 0.3,
    }),
    neonCyan: makeMat(textures.neonCyan, {
      emissive: '#0284c7',
      emissiveIntensity: 1.2,
      roughness: 0.3,
    }),
    parchment: makeMat(textures.parchment, { roughness: 0.9 }),
    lantern: lanternMat,
  };

  // True Instanced Voxel Batcher (1 InstancedMesh per MaterialKey = minimal draw calls!)
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(unitBoxGeo);

  const batches = new Map<MaterialKey, VoxelTransform[]>();
  (Object.keys(materials) as MaterialKey[]).forEach((k) => batches.set(k, []));

  const addVoxel = (
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    matKey: MaterialKey,
    solid = false
  ) => {
    batches.get(matKey)!.push({ x, y, z, sx, sy, sz });
    if (solid) {
      colliders.push({
        minX: x - sx * 0.5,
        maxX: x + sx * 0.5,
        minZ: z - sz * 0.5,
        maxZ: z + sz * 0.5,
        maxY: y + sy * 0.5,
      });
    }
  };

  // Helper: Draw 3D Architectural Voxel Word ("NIMESH")
  const buildVoxelWord = (
    word: string,
    centerX: number,
    baseY: number,
    z: number,
    blockScale: number,
    matKey: MaterialKey
  ) => {
    const charW = 5;
    const gap = 1;
    const totalCols = word.length * (charW + gap) - gap;
    const startX = centerX - (totalCols * blockScale) * 0.5 + blockScale * 0.5;
    for (let ci = 0; ci < word.length; ci++) {
      const ch = word[ci].toUpperCase();
      const rows = LETTER_GLYPHS[ch];
      if (!rows) continue;
      const charOriginX = startX + ci * (charW + gap) * blockScale;
      for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < rows[r].length; c++) {
          if (rows[r][c] === '1') {
            addVoxel(
              charOriginX + c * blockScale,
              baseY + (rows.length - 1 - r) * blockScale,
              z,
              blockScale * 0.96,
              blockScale * 0.96,
              blockScale * 0.96,
              matKey,
              false
            );
          }
        }
      }
    }
  };

  // ==============================================================
  // INSIDE NIMESH'S PHONE — one screen, familiar app icons, simple paths.
  // A generic mobile interface world; all apps open real portfolio content.
  // ==============================================================
  const floorGeo = new THREE.BoxGeometry(60, 0.7, 84);
  const screen = new THREE.Mesh(floorGeo, materials.server);
  screen.position.set(0, -0.35, 0);
  screen.receiveShadow = true;
  scene.add(screen);
  disposables.push(floorGeo);

  // Chunky phone frame and a small speaker slot make the world instantly
  // readable as a phone screen without copying any existing characters.
  addVoxel(-30, 1.35, 0, 1.4, 2.7, 86, 'obsidian', true);
  addVoxel(30, 1.35, 0, 1.4, 2.7, 86, 'obsidian', true);
  addVoxel(0, 1.35, -42.5, 61.4, 2.7, 1.4, 'obsidian', true);
  addVoxel(0, 1.35, 42.5, 61.4, 2.7, 1.4, 'obsidian', true);
  addVoxel(-30, 2.85, 0, 0.55, 0.12, 83, 'neonCyan');
  addVoxel(30, 2.85, 0, 0.55, 0.12, 83, 'neonCyan');
  addVoxel(0, 2.85, -40.8, 60, 0.12, 0.55, 'neonCyan');
  addVoxel(0, 2.85, 40.8, 60, 0.12, 0.55, 'neonCyan');
  addVoxel(0, 0.08, -38.5, 9.0, 0.16, 0.7, 'obsidian');
  addVoxel(0, 0.18, -38.5, 5.8, 0.06, 0.2, 'neonCyan');
  addVoxel(0, 0.08, 38.5, 6.2, 0.16, 0.8, 'obsidian');
  addVoxel(0, 0.18, 38.5, 2.8, 0.06, 0.2, 'neonEmber');

  // Simple glowing circuit paths connect the home profile to the apps.
  const trace = (x: number, z: number, width: number, depth: number, tone: MaterialKey) => {
    addVoxel(x, 0.025, z, width, 0.05, depth, tone);
  };
  trace(0, 16, 0.26, 20, 'neonCyan');
  trace(0, -7, 0.26, 18, 'neonCyan');
  trace(0, -15, 42, 0.26, 'neonCyan');
  trace(-18, -5, 0.2, 20, 'neonCyan');
  trace(18, -5, 0.2, 20, 'neonCyan');
  trace(0, 8, 40, 0.22, 'neonCyan');
  trace(-19, 19, 0.2, 13, 'neonEmber');
  trace(19, 19, 0.2, 13, 'neonEmber');
  trace(0, -24, 0.2, 18, 'neonEmber');

  const waterMat = makeMat(textures.water, {
    transparent: true, opacity: 0.62, roughness: 0.2, metalness: 0.18,
    emissive: '#0e7490', emissiveIntensity: 0.38,
  });
  const waterGeo = new THREE.BoxGeometry(4.2, 0.08, 2.0);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(-23, 0.09, -34);
  scene.add(waterMesh);
  disposables.push(waterGeo);
  const waterfallGeo = new THREE.BoxGeometry(0.18, 1.4, 2.2);
  const waterfallMesh = new THREE.Mesh(waterfallGeo, waterMat);
  waterfallMesh.position.set(-23, 0.75, -34);
  scene.add(waterfallMesh);
  disposables.push(waterfallGeo);

  const buildPhoneApp = (
    landmarkId: string,
    x: number,
    z: number,
    label: string,
    subtitle: string,
    color: string,
    tone: MaterialKey,
    size = 8
  ) => {
    const isProfile = landmarkId === 'spawn-plaza';
    addVoxel(x, 0.15, z, size + 1.0, 0.3, size + 1.0, 'obsidian');
    addVoxel(x, 0.32, z, size, 0.08, size, tone);
    const icon = new THREE.Group();
    const tileGeo = new THREE.BoxGeometry(isProfile ? 3.6 : 2.8, 0.55, isProfile ? 3.6 : 2.8);
    const tile = new THREE.Mesh(tileGeo, materials.obsidian);
    tile.position.y = 1.0;
    const shapeGeo = new THREE.BoxGeometry(isProfile ? 1.5 : 1.3, isProfile ? 1.5 : 1.3, 1.3);
    const shape = new THREE.Mesh(shapeGeo, materials[tone]);
    shape.position.y = 2.05;
    icon.add(tile, shape);
    const pipGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    for (let i = 0; i < (isProfile ? 0 : 1 + (label.length % 3)); i++) {
      const pip = new THREE.Mesh(pipGeo, materials[i % 2 ? 'neonCyan' : 'brass']);
      pip.position.set((i - 1) * 0.62, 2.1 + (i % 2) * 0.32, 0.9);
      icon.add(pip);
    }
    icon.position.set(x, 0, z);
    scene.add(icon);
    disposables.push(tileGeo, shapeGeo, pipGeo);
    animatedProps.push({ mesh: icon, speedY: 0.2, bobAmp: 0.13, baseY: 0 });
    const badge = makeNameplateSprite(label, color, subtitle);
    badge.scale.set(isProfile ? 7.4 : 5.8, isProfile ? 1.5 : 1.25, 1);
    badge.position.set(x, isProfile ? 6.3 : 4.7, z);
    scene.add(badge);
    disposables.push(badge.material);

    if (isProfile) {
      addVoxel(-3.6, 3.0, z - 2.4, 0.65, 5.2, 0.65, 'neonCyan');
      addVoxel(3.6, 3.0, z - 2.4, 0.65, 5.2, 0.65, 'neonCyan');
      addVoxel(0, 5.6, z - 2.4, 7.8, 0.5, 0.7, 'neonCyan');
      buildVoxelWord('NIMESH', 0, 3.8, z - 2.85, 0.22, 'neonCyan');
    }
    if (landmarkId === 'contact-observatory') {
      addVoxel(x - 4.7, 0.65, z, 0.55, 1.3, 0.55, 'neonCyan');
      addVoxel(x + 4.7, 0.65, z, 0.55, 1.3, 0.55, 'neonCyan');
    }
  };

  const appColors: MaterialKey[] = ['neonEmber', 'emeraldGlass', 'brass', 'neonCyan', 'terracotta', 'server'];
  WORLD_LANDMARKS.forEach((lm, index) => {
    const color = lm.accent;
    buildPhoneApp(
      lm.id,
      lm.x,
      lm.z,
      lm.title,
      lm.kind === 'project' ? 'PROJECT APP' : lm.kind.toUpperCase() + ' APP',
      color,
      appColors[index % appColors.length],
      lm.kind === 'spawn' ? 11 : lm.kind === 'project' ? 7 : 8
    );
  });

  // A few slow floating notification tiles add motion while keeping the
  // screen uncluttered and the next app easy to spot.
  for (let i = 0; i < 4; i++) {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.3, 1.1),
      materials[i % 2 ? 'neonEmber' : 'neonCyan']
    );
    tile.position.set(i % 2 ? 25 : -25, 5 + i * 0.9, -28 + i * 17);
    scene.add(tile);
    disposables.push(tile.geometry);
    animatedProps.push({ mesh: tile, speedY: 0.35, bobAmp: 0.35, baseY: tile.position.y });
  }

  // Convert Batched Voxel Transforms into Single InstancedMesh Draw Calls per Material
  const dummy = new THREE.Object3D();
  batches.forEach((items, matKey) => {
    if (items.length === 0) return;
    const mesh = new THREE.InstancedMesh(unitBoxGeo, materials[matKey], items.length);
    const receives =
      matKey === 'grass' || matKey === 'path' || matKey === 'stone' || matKey === 'obsidian';
    const casts =
      matKey !== 'grass' &&
      matKey !== 'path' &&
      matKey !== 'neonEmber' &&
      matKey !== 'neonCyan' &&
      matKey !== 'lantern';
    mesh.receiveShadow = receives;
    mesh.castShadow = casts && quality !== 'low';

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  });

  // Landmark Floating Nameplates
  WORLD_LANDMARKS.forEach((lm) => {
    const baseY = lm.kind === 'spawn' ? 5.6 : lm.kind === 'skills' ? 6.2 : lm.kind === 'contact' ? 8.2 : 7.0;
    const sprite = makeNameplateSprite(lm.title, lm.accent);
    sprite.position.set(lm.x, baseY, lm.z);
    scene.add(sprite);
    disposables.push(sprite.material);
  });

  // ==============================================================
  // 8. NPCS, KNOWLEDGE TOKENS, HIDDEN DISCOVERIES & CHECKPOINTS
  // ==============================================================
  WORLD_NPCS.forEach((npc) => {
    const group = new THREE.Group();
    group.position.set(npc.x, npc.y, npc.z);

    const npcBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.9, 0.42), materials.obsidian);
    npcBody.position.y = 1.05;
    const npcHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), materials.brass);
    npcHead.position.y = 1.82;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.08),
      materials.neonCyan
    );
    visor.position.set(0, 1.84, 0.25);

    const badgeMat = new THREE.MeshStandardMaterial({
      color: npc.accent,
      emissive: npc.accent,
      emissiveIntensity: 1.0,
    });
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), badgeMat);
    badge.position.y = 2.65;

    const plate = makeNameplateSprite(`${npc.name} · ${npc.role}`, npc.accent);
    plate.scale.set(4.8, 1.0, 1);
    plate.position.y = 3.4;

    group.add(npcBody, npcHead, visor, badge, plate);
    scene.add(group);
    npcRigs.push({ id: npc.id, group, badge, baseY: 2.65 });
    disposables.push(
      npcBody.geometry,
      npcHead.geometry,
      visor.geometry,
      badge.geometry,
      badgeMat,
      plate.material
    );
  });

  KNOWLEDGE_TOKENS.forEach((tok) => {
    const geo = new THREE.OctahedronGeometry(0.45, 0);
    const mesh = new THREE.Mesh(geo, materials.brass);
    mesh.position.set(tok.x, tok.y ?? 1.4, tok.z);
    scene.add(mesh);
    tokenMeshes.set(tok.id, mesh);
    disposables.push(geo);
  });

  HIDDEN_DISCOVERIES.forEach((disc) => {
    const geo = new THREE.OctahedronGeometry(0.5, 1);
    const mesh = new THREE.Mesh(geo, materials.neonCyan);
    mesh.position.set(disc.x, disc.y + 0.8, disc.z);
    scene.add(mesh);
    discoveryMeshes.set(disc.id, mesh);
    disposables.push(geo);
  });

  WORLD_CHECKPOINTS.forEach((cp) => {
    const geo = new THREE.CylinderGeometry(0.65, 0.75, 0.24, 16);
    const mesh = new THREE.Mesh(geo, materials.neonEmber);
    mesh.position.set(cp.x, cp.y, cp.z);
    scene.add(mesh);
    checkpointMeshes.set(cp.id, mesh);
    disposables.push(geo);
  });

  // Drifting Voxel Clouds
  const cloudGroup = new THREE.Group();
  const cloudGeo = new THREE.BoxGeometry(1, 1, 1);
  const cloudMat = new THREE.MeshBasicMaterial({
    color: '#e2e8f0',
    transparent: true,
    opacity: 0.42,
  });
  disposables.push(cloudGeo, cloudMat);

  const cloudPositions: [number, number, number, number][] = [
    [-30, 26, -24, 9],
    [16, 28, -38, 11],
    [-14, 27, 22, 10],
    [34, 25, 10, 8],
    [0, 29, -4, 12],
    [-42, 26, 6, 9],
  ];
  cloudPositions.forEach(([cx, cy, cz, scale]) => {
    const c = new THREE.Mesh(cloudGeo, cloudMat);
    c.position.set(cx, cy, cz);
    c.scale.set(scale, 1.3, scale * 0.55);
    cloudGroup.add(c);
  });
  scene.add(cloudGroup);

  // Ambient Drifting Particles
  const pCount = quality === 'low' ? 75 : quality === 'medium' ? 160 : 280;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 98;
    pPos[i * 3 + 1] = 1.0 + Math.random() * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 102;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#d9a441',
    size: 0.25,
    transparent: true,
    opacity: 0.72,
  });
  disposables.push(pGeo, pMat);
  const ambientParticles = new THREE.Points(pGeo, pMat);
  scene.add(ambientParticles);

  const getGroundHeight = (x: number, z: number) => {
    const mountainH = getSkillKingdomElevation(x, z);
    if (mountainH > 0) return mountainH;
    // Northern Contact Observatory & Ramps
    if (Math.hypot(x, z + 48) <= 6.2) return 0.85;
    if (Math.abs(x) <= 2.6 && z >= -44.2 && z <= -42.2) return 0.72;
    if (Math.abs(x) <= 2.4 && z >= -42.5 && z <= -40.5) return 0.44;
    // Project Island Floors
    if (Math.hypot(x + 24, z + 18) <= 4.6) return 0.36;
    if (Math.hypot(x + 18, z + 32) <= 4.6) return 0.36;
    if (Math.hypot(x - 18, z + 32) <= 4.6) return 0.36;
    if (Math.hypot(x - 24, z + 18) <= 4.6) return 0.36;
    if (Math.hypot(x, z + 28) <= 4.6) return 0.36;
    if (Math.hypot(x + 28, z + 4) <= 4.6) return 0.36;
    // Origin Spawn Island
    if (Math.hypot(x, z) <= 7.2) return 0.58;
    // Journey Path Courtyard & Southern Arch
    if (x >= -30 && x <= -18 && z >= 12.5 && z <= 23.5) return 0.4;
    if (Math.abs(x) <= 4.2 && z >= 26.2 && z <= 33.8) return 0.36;
    if (isOnRoad(x, z)) return 0.12;
    return 0;
  };

  // Sky Mood Color Targets (reused to eliminate per-frame allocations)
  const skyDay = new THREE.Color('#13233b');
  const skySunrise = new THREE.Color('#3d2238');
  const skySunset = new THREE.Color('#2c1c36');
  const skyNight = new THREE.Color('#070b14');
  const sunWarm = new THREE.Color('#ffb86c');
  const sunNoon = new THREE.Color('#fff5e0');
  const sunCool = new THREE.Color('#7dd3fc');

  const applyAtmosphere = (
    mode: 'auto' | 'sunrise' | 'day' | 'sunset' | 'night',
    elapsed: number
  ) => {
    let phaseAngle = (elapsed * 0.04) % (Math.PI * 2);
    let label = 'DAY';
    if (mode === 'sunrise') phaseAngle = 0.28;
    else if (mode === 'day') phaseAngle = Math.PI * 0.5;
    else if (mode === 'sunset') phaseAngle = Math.PI - 0.28;
    else if (mode === 'night') phaseAngle = Math.PI * 1.5;

    const sinA = Math.sin(phaseAngle);
    const cosA = Math.cos(phaseAngle);
    sunLight.position.set(cosA * 62, Math.max(10, sinA * 58), 26);

    if (sinA < 0.05) {
      label = 'NIGHT';
      scene.background = skyNight;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(skyNight);
      sunLight.intensity = 0.42;
      sunLight.color.copy(sunCool);
      hemiLight.intensity = 0.62;
      starMat.opacity = 0.92;
      lanternMat.emissiveIntensity = 2.1;
    } else if (sinA < 0.38) {
      label = cosA > 0 ? 'SUNRISE' : 'SUNSET';
      const targetSky = cosA > 0 ? skySunrise : skySunset;
      scene.background = targetSky;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(targetSky);
      sunLight.intensity = 1.05;
      sunLight.color.copy(sunWarm);
      hemiLight.intensity = 0.84;
      starMat.opacity = 0.45;
      lanternMat.emissiveIntensity = 1.65;
    } else {
      label = 'TWILIGHT';
      scene.background = skyDay;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(skyDay);
      sunLight.intensity = 1.5;
      sunLight.color.copy(sunNoon);
      hemiLight.intensity = 1.0;
      starMat.opacity = 0.32;
      lanternMat.emissiveIntensity = 1.2;
    }

    return { label };
  };

  return {
    scene,
    textures,
    colliders,
    waterMesh,
    waterfallMesh,
    cloudGroup,
    animatedProps,
    windFoliage,
    portalDoors,
    tokenMeshes,
    discoveryMeshes,
    checkpointMeshes,
    npcRigs,
    lanternLights,
    lanternMeshes: lanternMat,
    ambientParticles,
    stars,
    sunLight,
    hemiLight,
    getGroundHeight,
    applyAtmosphere,
    dispose: () => {
      textures.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
