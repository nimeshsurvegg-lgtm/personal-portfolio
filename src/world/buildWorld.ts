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

function makeWelcomeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#10141B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#E85D2A';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = '#D9A441';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText("ORIGIN ISLAND // NIMESH'S DIGITAL UNIVERSE", 360, 66);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 42px system-ui, sans-serif';
  ctx.fillText('NIMESH SURVE', 360, 128);

  ctx.fillStyle = '#E85D2A';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('Welcome to Nimesh’s Digital Universe', 360, 182);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Engineering City (N) · Skill Kingdom (E) · Journey Path (W)', 360, 234);

  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('[WASD] Explore · [E] Inspect · [M] Atlas Warp · [V] Camera', 360, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isRiver(x: number, z: number): boolean {
  const riverZ = -14 + Math.sin(x * 0.13) * 1.4;
  return Math.abs(z - riverZ) < 2.25 && Math.abs(x) < 49;
}

function isOnBridge(x: number, z: number): boolean {
  const onCenterBridge = Math.abs(x) <= 2.6 && z >= -17 && z <= -11;
  const onWestBridge = Math.abs(x + 24) <= 2.2 && z >= -17 && z <= -11;
  const onEastBridge = Math.abs(x - 24) <= 2.2 && z >= -17 && z <= -11;
  return onCenterBridge || onWestBridge || onEastBridge;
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

function getSkillKingdomElevation(x: number, z: number): number {
  if (x >= 20 && x <= 38 && z >= 8 && z <= 24) {
    if (x < 22) return 0.45;
    if (x >= 32.2 && z >= 13.5 && z <= 20.5) return 2.0;
    if (x >= 30.2 && z >= 13.5 && z <= 20.5) return 1.38;
    return 0.85;
  }
  return 0;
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
  // 1. MULTI-ELEVATION BASE TERRAIN, WATER CANALS & AVENUES
  // ==============================================================
  const baseGroundMat = makeMat(textures.grass);
  const groundPlane = new THREE.Mesh(new THREE.BoxGeometry(108, 1.5, 114), baseGroundMat);
  groundPlane.position.set(0, -0.75, -4);
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);
  disposables.push(groundPlane.geometry);

  // Subtle dark rim retaining cliffs around perimeter of universe island
  addVoxel(0, -1.6, -61, 110, 2.2, 2, 'obsidian', false);
  addVoxel(0, -1.6, 53, 110, 2.2, 2, 'obsidian', false);
  addVoxel(-54, -1.6, -4, 2, 2.2, 114, 'obsidian', false);
  addVoxel(54, -1.6, -4, 2, 2.2, 114, 'obsidian', false);

  // Illuminated Avenue Grid & Trim
  for (let z = -48; z <= 32; z += 2) {
    addVoxel(0, 0.06, z, 4.4, 0.12, 2, 'path');
    if (z % 4 === 0 && Math.abs(z + 14) > 3) {
      addVoxel(0, 0.13, z, 0.25, 0.04, 1.2, 'neonCyan');
    }
  }
  for (let x = -22; x <= 22; x += 2) {
    addVoxel(x, 0.06, -32, 2, 0.12, 4.0, 'path');
    addVoxel(x, 0.06, -18, 2, 0.12, 4.0, 'path');
    if (Math.abs(x) > 4 && x % 4 === 0) {
      addVoxel(x, 0.13, -32, 1.2, 0.04, 0.22, 'neonEmber');
      addVoxel(x, 0.13, -18, 1.2, 0.04, 0.22, 'neonCyan');
    }
  }
  for (let x = -28; x <= 0; x += 2) {
    addVoxel(x, 0.06, -4, 2, 0.12, 3.6, 'path');
  }
  for (let x = -24; x <= 22; x += 2) {
    addVoxel(x, 0.06, 16, 2, 0.12, 3.8, 'path');
  }
  for (let x = -16; x <= 18; x += 2) {
    addVoxel(x, 0.06, 30, 2, 0.12, 3.4, 'path');
  }
  for (let z = -18; z <= 18; z += 2) {
    addVoxel(-24, 0.06, z, 3.8, 0.12, 2, 'path');
    addVoxel(24, 0.06, z, 3.8, 0.12, 2, 'path');
  }

  // Animated Water River Channel
  const waterMat = makeMat(textures.water, {
    transparent: true,
    opacity: 0.85,
    roughness: 0.18,
    metalness: 0.22,
  });
  const riverGeo = new THREE.BoxGeometry(98, 0.36, 4.6);
  const waterMesh = new THREE.Mesh(riverGeo, waterMat);
  waterMesh.position.set(0, -0.22, -14);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  disposables.push(riverGeo);

  // Ornamental Water Pond around Southern Journey Arch
  const pondGeo = new THREE.BoxGeometry(10, 0.24, 8);
  const pondMesh = new THREE.Mesh(pondGeo, waterMat);
  pondMesh.position.set(-14, -0.14, 28);
  scene.add(pondMesh);
  disposables.push(pondGeo);

  // Cascading Waterfall & Secret Grotto Behind Water Curtain (-12, -14)
  addVoxel(-12, 3.5, -17.5, 6.2, 7.6, 3.2, 'stone', true);
  addVoxel(-12, 7.5, -17.5, 7.2, 0.9, 4.0, 'grass', false);
  addVoxel(-15, 3.2, -14.8, 1.4, 6.4, 2.2, 'stone', true);
  addVoxel(-9, 3.2, -14.8, 1.4, 6.4, 2.2, 'stone', true);

  const waterfallGeo = new THREE.BoxGeometry(4.2, 7.4, 0.55);
  const waterfallMesh = new THREE.Mesh(waterfallGeo, waterMat);
  waterfallMesh.position.set(-12, 3.6, -15.4);
  scene.add(waterfallMesh);
  disposables.push(waterfallGeo);

  // 3 Stepped Bridges over River (Center, West -> WriteUp Pro, East -> Agentic Placement)
  const buildBridge = (bx: number, width: number) => {
    addVoxel(bx, 0.42, -14, width, 0.26, 6.6, 'wood', false);
    addVoxel(bx - width * 0.5 + 0.2, 1.05, -14, 0.32, 0.9, 6.4, 'obsidian', true);
    addVoxel(bx + width * 0.5 - 0.2, 1.05, -14, 0.32, 0.9, 6.4, 'obsidian', true);
    addVoxel(bx - width * 0.5 + 0.2, 1.58, -11.2, 0.42, 0.36, 0.42, 'lantern', false);
    addVoxel(bx + width * 0.5 - 0.2, 1.58, -11.2, 0.42, 0.36, 0.42, 'lantern', false);
    addVoxel(bx - width * 0.5 + 0.2, 1.58, -16.8, 0.42, 0.36, 0.42, 'lantern', false);
    addVoxel(bx + width * 0.5 - 0.2, 1.58, -16.8, 0.42, 0.36, 0.42, 'lantern', false);
  };
  buildBridge(0, 5.2);
  buildBridge(-24, 4.4);
  buildBridge(24, 4.4);

  // ==============================================================
  // 2. ORIGIN — CENTRAL SPAWN ISLAND & "NIMESH" ARCHITECTURAL ARCH
  // ==============================================================
  // Stepped obsidian/brass plaza
  addVoxel(0, 0.26, 0, 14.5, 0.52, 14.5, 'obsidian', false);
  addVoxel(0, 0.52, 0, 11.4, 0.14, 11.4, 'brass', false);
  addVoxel(0, 0.58, 0, 9.8, 0.12, 9.8, 'obsidian', false);

  // Four corner beacon pillars with glowing tops
  const plazaCorners: [number, number][] = [
    [-5.4, -5.4],
    [5.4, -5.4],
    [-5.4, 5.4],
    [5.4, 5.4],
  ];
  plazaCorners.forEach(([px, pz]) => {
    addVoxel(px, 2.2, pz, 1.0, 3.6, 1.0, 'obsidian', true);
    addVoxel(px, 4.2, pz, 1.2, 0.4, 1.2, 'brass', false);
    addVoxel(px, 4.75, pz, 0.72, 0.72, 0.72, 'neonEmber', false);
  });

  // Grand Northern Spawn Gate Framing "NIMESH" Voxel Monument
  addVoxel(-7.2, 4.0, -6.2, 1.4, 7.6, 1.4, 'obsidian', true);
  addVoxel(7.2, 4.0, -6.2, 1.4, 7.6, 1.4, 'obsidian', true);
  addVoxel(0, 7.9, -6.2, 16.0, 0.9, 1.5, 'obsidian', false);
  addVoxel(0, 8.45, -6.2, 15.6, 0.28, 1.2, 'brass', false);

  // Sculpted 3D Voxel Letters: "NIMESH" crowning the Grand Archway
  buildVoxelWord('NIMESH', 0, 8.95, -6.2, 0.42, 'neonEmber');

  // Welcome Monolith Signboard on South Plaza Side
  addVoxel(0, 2.1, -3.2, 4.6, 2.5, 0.45, 'obsidian', true);
  const welcomeSignMat = new THREE.MeshBasicMaterial({ map: makeWelcomeSignTexture() });
  disposables.push(welcomeSignMat);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), welcomeSignMat);
  signFace.position.set(0, 2.15, -2.96);
  scene.add(signFace);
  disposables.push(signFace.geometry);

  // Central Rotating Gyroscope Core hovering in Origin Plaza
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 3.8, 0.6);
  const coreDiamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 0),
    materials.neonEmber
  );
  const coreRingOuter = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 8, 28), materials.brass);
  const coreRingInner = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 24), materials.neonCyan);
  coreRingInner.rotation.x = Math.PI * 0.4;
  coreGroup.add(coreDiamond, coreRingOuter, coreRingInner);
  scene.add(coreGroup);
  disposables.push(coreDiamond.geometry, coreRingOuter.geometry, coreRingInner.geometry);
  animatedProps.push({ mesh: coreGroup, speedY: 1.15, bobAmp: 0.28, baseY: 3.8 });

  // ==============================================================
  // 3. ENGINEERING CITY SKYLINE, SKYBRIDGES & 6 PROJECT ISLANDS
  // ==============================================================
  // Flanking Skyline Skyscrapers framing Engineering City Boulevard
  const skylineTowers: [number, number, number, number, MaterialKey][] = [
    [-11, -24, 4.2, 14, 'server'],
    [11, -24, 4.2, 15, 'server'],
    [-10, -40, 4.5, 17, 'obsidian'],
    [10, -40, 4.5, 16, 'obsidian'],
    [-33, -24, 4.0, 12, 'server'],
    [33, -24, 4.0, 13, 'server'],
  ];
  skylineTowers.forEach(([tx, tz, tw, th, mat], idx) => {
    addVoxel(tx, th * 0.5, tz, tw, th, tw, mat, true);
    addVoxel(tx, th + 0.35, tz, tw + 0.5, 0.5, tw + 0.5, 'brass', false);
    addVoxel(
      tx,
      th + 1.6,
      tz,
      0.35,
      2.2,
      0.35,
      idx % 2 === 0 ? 'neonCyan' : 'neonEmber',
      false
    );
  });

  // Overhead Illuminated Skybridges Spanning Across Boulevard
  addVoxel(0, 9.5, -24, 18.0, 0.75, 2.4, 'obsidian', false);
  addVoxel(0, 10.0, -24, 17.6, 0.22, 0.4, 'neonCyan', false);
  addVoxel(0, 10.8, -40, 16.0, 0.75, 2.4, 'obsidian', false);
  addVoxel(0, 11.3, -40, 15.6, 0.22, 0.4, 'neonEmber', false);

  // Animated Holographic Drones patrolling Engineering City sky
  const droneColors: MaterialKey[] = ['neonCyan', 'neonEmber', 'brass'];
  for (let d = 0; d < 3; d++) {
    const drone = new THREE.Group();
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), materials.obsidian);
    const dCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), materials[droneColors[d]]);
    dCore.position.y = -0.35;
    drone.add(dBody, dCore);
    drone.position.set(0, 13 + d * 1.4, -26);
    scene.add(drone);
    disposables.push(dBody.geometry, dCore.geometry);
    animatedProps.push({
      mesh: drone,
      speedY: 2.0,
      bobAmp: 0.45,
      baseY: 13 + d * 1.4,
      orbitRadius: 12 + d * 5,
      orbitSpeed: 0.35 + d * 0.12,
      orbitCenterX: 0,
      orbitCenterZ: -26,
    });
  }

  // Helper to build enterable themed Project Pavilions with doorway + sliding portal + crystal
  const buildProjectPavilion = (
    landmarkId: string,
    px: number,
    pz: number,
    accentKey: MaterialKey,
    roofStyle: 'library' | 'dome' | 'academy' | 'vault' | 'observatory' | 'pen'
  ) => {
    const w = 7.4;
    const h = 5.0;
    // Floor platform
    addVoxel(px, 0.18, pz, w + 2.0, 0.36, w + 2.0, 'obsidian', false);
    addVoxel(px, 0.37, pz, w + 1.4, 0.08, w + 1.4, accentKey, false);

    // Three enclosed walls (Back + Left + Right) + Open Front Frame with Portal Door
    addVoxel(px, h * 0.5 + 0.3, pz - w * 0.5, w, h, 0.7, 'obsidian', true);
    addVoxel(px - w * 0.5, h * 0.5 + 0.3, pz, 0.7, h, w, 'server', true);
    addVoxel(px + w * 0.5, h * 0.5 + 0.3, pz, 0.7, h, w, 'server', true);

    // Front Entry Frame Pillars (leaving central 2.8-unit wide walkthrough opening)
    addVoxel(px - 2.6, h * 0.5 + 0.3, pz + w * 0.5, 2.2, h, 0.7, 'obsidian', true);
    addVoxel(px + 2.6, h * 0.5 + 0.3, pz + w * 0.5, 2.2, h, 0.7, 'obsidian', true);
    addVoxel(px, h - 0.3, pz + w * 0.5, 3.0, 1.3, 0.7, accentKey, false);

    // Animated Sliding Portal Door
    const doorGeo = new THREE.BoxGeometry(2.6, 3.3, 0.24);
    const doorMesh = new THREE.Mesh(doorGeo, materials.emeraldGlass);
    doorMesh.position.set(px, 2.0, pz + w * 0.5);
    scene.add(doorMesh);
    disposables.push(doorGeo);
    portalDoors.push({
      landmarkId,
      x: px,
      z: pz + w * 0.5,
      closedY: 2.0,
      openY: 5.0,
      mesh: doorMesh,
      progress: 0,
    });

    // Distinctive Signature Roof Sculpture per Project
    if (roofStyle === 'library') {
      // WriteUp Pro: Classical stepped cornice + vertical glowing tome columns
      addVoxel(px, h + 0.7, pz, w + 1.2, 0.8, w + 1.2, 'parchment', false);
      addVoxel(px - 2.4, h + 1.9, pz - 1.5, 0.8, 1.6, 1.2, 'terracotta', false);
      addVoxel(px, h + 2.1, pz - 1.5, 0.8, 2.0, 1.2, 'brass', false);
      addVoxel(px + 2.4, h + 1.8, pz - 1.5, 0.8, 1.4, 1.2, 'neonEmber', false);
    } else if (roofStyle === 'dome') {
      // Aegis Sustainable Enviro: Emerald Eco Dome + Hanging Greenery
      addVoxel(px, h + 0.7, pz, w + 0.8, 0.7, w + 0.8, 'grass', false);
      addVoxel(px, h + 1.5, pz, 5.4, 1.1, 5.4, 'emeraldGlass', false);
      addVoxel(px, h + 2.5, pz, 3.2, 0.9, 3.2, 'emeraldGlass', false);
    } else if (roofStyle === 'academy') {
      // Ascendr.AI: Stepped Golden Career Spire
      addVoxel(px, h + 0.7, pz, w + 0.8, 0.7, w + 0.8, 'obsidian', false);
      addVoxel(px, h + 1.6, pz, 4.6, 1.2, 4.6, 'brass', false);
      addVoxel(px, h + 3.2, pz, 1.2, 2.2, 1.2, 'neonCyan', false);
    } else if (roofStyle === 'vault') {
      // Agentic Placement: Fortified Crown + 3 Verification Pillars
      addVoxel(px, h + 0.7, pz, w + 1.0, 0.8, w + 1.0, 'obsidian', false);
      addVoxel(px - 2.2, h + 1.8, pz, 0.9, 1.5, 0.9, 'parchment', false);
      addVoxel(px, h + 2.2, pz, 0.9, 2.3, 0.9, 'brass', false);
      addVoxel(px + 2.2, h + 2.6, pz, 0.9, 3.0, 0.9, 'neonEmber', false);
    } else if (roofStyle === 'observatory') {
      // MumbAIR: Dual Sea-Link Towers + Weather Telemetry Mast
      addVoxel(px - 2.6, h + 2.1, pz, 0.9, 3.4, 0.9, 'parchment', false);
      addVoxel(px + 2.6, h + 2.1, pz, 0.9, 3.4, 0.9, 'parchment', false);
      addVoxel(px, h + 2.6, pz, 6.2, 0.32, 0.5, 'neonCyan', false);
      addVoxel(px, h + 0.7, pz, w + 0.8, 0.6, w + 0.8, 'obsidian', false);
    } else if (roofStyle === 'pen') {
      // Text to Handwritten: Warm terracotta roof + giant voxel angled Fountain Pen
      addVoxel(px, h + 0.65, pz, w + 0.9, 0.6, w + 0.9, 'parchment', false);
      addVoxel(px - 1.2, h + 2.3, pz, 1.1, 2.6, 1.1, 'terracotta', false);
      addVoxel(px - 1.2, h + 4.1, pz, 0.65, 1.1, 0.65, 'brass', false);
    }

    // Rotating Showcase Artifact inside Pavilion Center
    const artifact = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      materials[accentKey]
    );
    artifact.position.set(px, 2.0, pz);
    scene.add(artifact);
    disposables.push(artifact.geometry);
    animatedProps.push({ mesh: artifact, speedY: 1.4, bobAmp: 0.25, baseY: 2.0 });
  };

  buildProjectPavilion('proj-writeuppro', -24, -18, 'neonEmber', 'library');
  buildProjectPavilion('proj-aegis', -18, -32, 'emeraldGlass', 'dome');
  buildProjectPavilion('proj-ascendr', 18, -32, 'brass', 'academy');
  buildProjectPavilion('proj-placement', 24, -18, 'neonEmber', 'vault');
  buildProjectPavilion('proj-mumbair', 0, -28, 'neonCyan', 'observatory');
  buildProjectPavilion('proj-handwritten', -28, -4, 'terracotta', 'pen');

  // Extra animated Aegis Planet Orb above Eco-Sanctuary
  const aegisGlobe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), materials.emeraldGlass);
  aegisGlobe.position.set(-18, 9.2, -32);
  scene.add(aegisGlobe);
  disposables.push(aegisGlobe.geometry);
  animatedProps.push({ mesh: aegisGlobe, speedY: 0.7, bobAmp: 0.2, baseY: 9.2 });

  // ==============================================================
  // 4. SKILL KINGDOM (East Terraces & 5 Category Citadels)
  // ==============================================================
  // Terraced Elevation Plateau & Stairs (`getSkillKingdomElevation`)
  addVoxel(28.5, 0.22, 16, 16.5, 0.45, 16.0, 'stone', false);
  addVoxel(29.8, 0.62, 16, 14.0, 0.45, 15.0, 'obsidian', false);
  addVoxel(31.2, 1.12, 17, 3.8, 0.55, 7.0, 'stone', false);
  addVoxel(34.2, 1.68, 17, 4.4, 0.64, 7.0, 'obsidian', false);

  // Approach Steps from West (x=20..22)
  addVoxel(21.0, 0.22, 16, 2.0, 0.45, 5.2, 'path', false);

  // Central Terminal Pedestal in Skill Kingdom
  addVoxel(28, 1.5, 16, 1.4, 1.3, 1.4, 'brass', true);
  const skillCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), materials.neonEmber);
  skillCrystal.position.set(28, 2.9, 16);
  scene.add(skillCrystal);
  disposables.push(skillCrystal.geometry);
  animatedProps.push({ mesh: skillCrystal, speedY: 1.6, bobAmp: 0.22, baseY: 2.9 });

  // 5 Distinct Buildings representing the 5 Skill Categories
  const skillTowers: [string, number, number, MaterialKey][] = [
    ['PROGRAMMING', 24.5, 11.0, 'neonEmber'],
    ['FRONTEND', 24.5, 21.0, 'neonCyan'],
    ['BACKEND', 31.0, 10.5, 'brass'],
    ['DATABASES', 35.0, 16.0, 'server'],
    ['INTERACTIVE', 31.0, 22.0, 'emeraldGlass'],
  ];
  skillTowers.forEach(([label, sx, sz, key], idx) => {
    const baseY = getSkillKingdomElevation(sx, sz);
    const towerH = 3.2 + (idx % 3) * 0.7;
    addVoxel(sx, baseY + towerH * 0.5, sz, 2.6, towerH, 2.6, 'obsidian', true);
    addVoxel(sx, baseY + towerH + 0.3, sz, 2.9, 0.4, 2.9, key, false);
    const lbl = makeNameplateSprite(label, '#D9A441');
    lbl.scale.set(4.5, 0.9, 1);
    lbl.position.set(sx, baseY + towerH + 1.3, sz);
    scene.add(lbl);
    disposables.push(lbl.material);
  });

  // ==============================================================
  // 5. JOURNEY PATH & LANDSCAPE MILESTONES (West to South Trail)
  // ==============================================================
  addVoxel(-24, 0.2, 18, 11.5, 0.4, 11.0, 'stone', false);
  addVoxel(-24, 0.42, 18, 8.8, 0.08, 8.8, 'brass', false);

  // 3 Stepped Milestone Arches (SSC -> HSC -> B.Tech XIE)
  const journeyPillars: [number, number, string, number][] = [
    [-28, 14, 'parchment', 3.4],
    [-28, 18, 'brass', 4.2],
    [-28, 22, 'neonEmber', 5.0],
  ];
  journeyPillars.forEach(([jx, jz, key, jh]) => {
    addVoxel(jx, jh * 0.5 + 0.4, jz, 1.3, jh, 1.3, 'obsidian', true);
    addVoxel(jx, jh + 0.7, jz, 1.5, 0.45, 1.5, key as MaterialKey, false);
  });

  // Central Milestone Crest over Journey Path
  addVoxel(-24, 2.6, 22.8, 6.4, 3.6, 0.9, 'obsidian', true);
  addVoxel(-24, 4.6, 22.8, 6.8, 0.45, 1.1, 'brass', false);

  // Southern Archway Sanctuary (disc-skyisland)
  addVoxel(0, 0.18, 30, 8.5, 0.36, 7.5, 'stone', false);
  addVoxel(-3.4, 2.4, 30, 1.1, 4.2, 1.1, 'obsidian', true);
  addVoxel(3.4, 2.4, 30, 1.1, 4.2, 1.1, 'obsidian', true);
  addVoxel(0, 4.8, 30, 8.2, 0.7, 1.2, 'brass', false);

  // ==============================================================
  // 6. CONTACT OBSERVATORY (Northern Apex Skybridge & Tower)
  // ==============================================================
  // Stepped Skyward Ramps (z=-41..-44) & Elevated Observatory Citadel (z=-48)
  addVoxel(0, 0.26, -41.5, 4.8, 0.36, 2.0, 'path', false);
  addVoxel(0, 0.54, -43.2, 5.2, 0.44, 2.0, 'stone', false);
  addVoxel(0, 0.42, -48, 12.0, 0.84, 11.0, 'obsidian', false);
  addVoxel(0, 0.86, -48, 9.6, 0.08, 8.6, 'neonCyan', false);

  // Back Sanctuary Dome Pillars + Radar Spire
  addVoxel(-4.2, 3.2, -52.2, 1.2, 5.0, 1.2, 'obsidian', true);
  addVoxel(4.2, 3.2, -52.2, 1.2, 5.0, 1.2, 'obsidian', true);
  addVoxel(0, 4.5, -52.2, 9.6, 1.2, 1.4, 'server', false);
  addVoxel(0, 6.8, -52.2, 2.4, 3.6, 2.0, 'obsidian', false);

  // Spinning Observatory Radar Array + Tall Skyward Signal Beam
  const radarDish = new THREE.Group();
  radarDish.position.set(0, 9.2, -52.2);
  const dishRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.14, 8, 24), materials.brass);
  const dishCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), materials.neonCyan);
  radarDish.add(dishRing, dishCore);
  scene.add(radarDish);
  disposables.push(dishRing.geometry, dishCore.geometry);
  animatedProps.push({ mesh: radarDish, speedY: 0.9, baseY: 9.2 });

  const beaconMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.16,
  });
  const skyBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 36, 12), beaconMat);
  skyBeacon.position.set(0, 27, -52.2);
  scene.add(skyBeacon);
  disposables.push(beaconMat, skyBeacon.geometry);

  // ==============================================================
  // 7. FLOATING SKY ISLANDS, VOXEL TREES, LANTERNS & DETAIL PROPS
  // ==============================================================
  const floatingIslands: [number, number, number, number][] = [
    [-20, 12.5, -10, 4.8],
    [22, 13.5, 4, 5.2],
    [0, 15.5, -36, 5.6],
    [-16, 11.5, 24, 4.4],
  ];
  floatingIslands.forEach(([fx, fy, fz, fs]) => {
    const islandGroup = new THREE.Group();
    islandGroup.position.set(fx, fy, fz);
    const topGeo = new THREE.BoxGeometry(fs, 0.7, fs);
    const botGeo = new THREE.BoxGeometry(fs * 0.65, 1.3, fs * 0.65);
    const crystalGeo = new THREE.OctahedronGeometry(0.65, 0);
    const topM = new THREE.Mesh(topGeo, materials.grass);
    const botM = new THREE.Mesh(botGeo, materials.stone);
    botM.position.y = -0.95;
    const cryM = new THREE.Mesh(crystalGeo, materials.neonCyan);
    cryM.position.y = 1.3;
    islandGroup.add(topM, botM, cryM);
    scene.add(islandGroup);
    disposables.push(topGeo, botGeo, crystalGeo);
    animatedProps.push({ mesh: islandGroup, bobAmp: 0.45, speedY: 0.35, baseY: fy });
  });

  // Procedural Voxel Trees & Shrubs placed cleanly outside avenues and colliders
  const treeSpots: [number, number, boolean][] = [
    [-11, 5, false], [-13, 9, true], [11, 6, false], [14, 10, true],
    [-35, 12, true], [-35, 24, false], [-16, 25, false], [10, 24, true],
    [-36, -12, true], [36, -10, false], [-33, -34, false], [33, -34, true],
    [-10, -47, true], [10, -47, false], [38, 12, false], [38, 22, true],
    [-18, 36, false], [18, 36, true], [-38, 2, false], [38, 2, true],
  ];
  treeSpots.forEach(([tx, tz, tall]) => {
    const trunkH = tall ? 3.2 : 2.2;
    addVoxel(tx, trunkH * 0.5, tz, 0.75, trunkH, 0.75, 'wood', true);
    addVoxel(tx, trunkH + 0.85, tz, 2.7, 1.7, 2.7, 'leaves', false);
    addVoxel(tx, trunkH + 1.9, tz, 1.6, 0.9, 1.6, 'leaves', false);
  });

  // Avenue Light Pylons & Dynamic PointLights
  const lanternCoords: [number, number][] = [
    [-3.4, -4], [3.4, -4],
    [-3.4, -22], [3.4, -22],
    [-3.4, -36], [3.4, -36],
    [-14, 14.2], [14, 14.2],
    [-12, -16], [12, -16],
  ];
  lanternCoords.forEach(([lx, lz], idx) => {
    addVoxel(lx, 1.6, lz, 0.42, 3.2, 0.42, 'obsidian', true);
    addVoxel(lx, 3.35, lz, 0.65, 0.5, 0.65, 'lantern', false);
    if (quality !== 'low' && idx < 4) {
      const pLight = new THREE.PointLight('#ff944d', 1.4, 14, 1.6);
      pLight.position.set(lx, 3.5, lz);
      scene.add(pLight);
      lanternLights.push(pLight);
    }
  });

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
    if (isOnBridge(x, z)) return 0.55;
    if (isRiver(x, z)) return -0.35;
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
