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
  // NEON ADVENTURE HUB — a fresh voxel archipelago built around the
  // central Nimesh Citadel, portal gates, project islands, and missions.
  // ==============================================================
  const groundGeo = new THREE.BoxGeometry(108, 1.5, 114);
  const groundPlane = new THREE.Mesh(groundGeo, materials.obsidian);
  groundPlane.position.set(0, -0.75, -4);
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);
  disposables.push(groundGeo);

  // A dark stone arena keeps the play space readable while neon paths
  // stitch the floating districts together like a game-world plaza.
  addVoxel(0, -0.04, 0, 29, 0.2, 30, 'stone', false);
  addVoxel(0, 0.08, 0, 25, 0.1, 26, 'obsidian', false);
  for (let z = -43; z <= 31; z += 2) {
    addVoxel(0, 0.04, z, 2.4, 0.12, 1.4, 'path');
    addVoxel(-1.05, 0.12, z, 0.12, 0.06, 0.9, 'neonCyan');
    addVoxel(1.05, 0.12, z, 0.12, 0.06, 0.9, 'neonCyan');
  }
  for (let x = -24; x <= 24; x += 2) {
    addVoxel(x, 0.04, -18, 1.4, 0.12, 2.4, 'path');
    addVoxel(x, 0.12, -18.95, 0.9, 0.06, 0.12, 'neonEmber');
    addVoxel(x, 0.04, 16, 1.4, 0.12, 2.4, 'path');
    addVoxel(x, 0.12, 17, 0.9, 0.06, 0.12, 'neonCyan');
  }
  for (let x = -22; x <= 22; x += 2) {
    addVoxel(x, 0.04, -32, 1.4, 0.12, 2.4, 'path');
    addVoxel(x, 0.12, -33, 0.9, 0.06, 0.12, 'neonEmber');
  }

  // Portal moat and a cascading rift beside the Mystery Gate.
  const waterMat = makeMat(textures.water, {
    transparent: true, opacity: 0.76, roughness: 0.16, metalness: 0.28,
    emissive: '#082c59', emissiveIntensity: 0.55,
  });
  const waterGeo = new THREE.BoxGeometry(12, 0.28, 8);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(41, -0.3, -18);
  scene.add(waterMesh);
  disposables.push(waterGeo);
  const waterfallGeo = new THREE.BoxGeometry(0.42, 5.8, 4.6);
  const waterfallMesh = new THREE.Mesh(waterfallGeo, waterMat);
  waterfallMesh.position.set(-36.5, 2.65, -21.5);
  scene.add(waterfallMesh);
  disposables.push(waterfallGeo);

  // Origin plaza: a broad stone landing, beacon pylons, and a towering
  // citadel with a radiant portal at its heart.
  addVoxel(0, 0.22, 1, 18, 0.44, 18, 'stone');
  addVoxel(0, 0.48, 1, 14.8, 0.12, 14.8, 'brass');
  addVoxel(0, 0.56, 1, 13.2, 0.12, 13.2, 'obsidian');
  for (const [x, z] of [[-6, -5], [6, -5], [-6, 7], [6, 7]] as [number, number][]) {
    addVoxel(x, 2.0, z, 1.1, 3.2, 1.1, 'obsidian', true);
    addVoxel(x, 3.85, z, 0.82, 0.72, 0.82, 'neonCyan');
  }
  // Stairway ascends toward the citadel arch.
  for (let i = 0; i < 8; i++) {
    addVoxel(0, 0.22 + i * 0.22, -3.8 - i * 0.72, 9.5 - i * 0.35, 0.42, 1.0, 'stone');
    addVoxel(0, 0.45 + i * 0.22, -4.26 - i * 0.72, 7.4 - i * 0.25, 0.08, 0.12, 'neonCyan');
  }
  // Citadel silhouette and crown.
  addVoxel(-6.6, 5.1, -10, 1.4, 10.2, 1.4, 'obsidian', true);
  addVoxel(6.6, 5.1, -10, 1.4, 10.2, 1.4, 'obsidian', true);
  addVoxel(-4.7, 6.4, -11.8, 1.0, 12.8, 1.0, 'server', true);
  addVoxel(4.7, 6.4, -11.8, 1.0, 12.8, 1.0, 'server', true);
  addVoxel(0, 11.0, -10, 14.6, 1.2, 2.2, 'obsidian');
  addVoxel(0, 11.7, -10, 14.2, 0.22, 1.7, 'neonEmber');
  addVoxel(0, 12.6, -10, 9.8, 0.6, 1.8, 'brass');
  buildVoxelWord('NIMESH', 0, 13.05, -11.05, 0.36, 'neonEmber');
  addVoxel(-3.4, 9.4, -9.25, 0.8, 5.2, 0.8, 'brass');
  addVoxel(3.4, 9.4, -9.25, 0.8, 5.2, 0.8, 'brass');

  const portalMat = new THREE.MeshBasicMaterial({
    color: '#a855f7', transparent: true, opacity: 0.84, side: THREE.DoubleSide,
  });
  const portalRingMat = new THREE.MeshStandardMaterial({
    color: '#c084fc', emissive: '#7e22ce', emissiveIntensity: 2.1,
    metalness: 0.22, roughness: 0.3,
  });
  disposables.push(portalMat, portalRingMat);
  const makePortal = (x: number, y: number, z: number, scale: number, accent = false) => {
    const group = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(scale, 0.24, 8, 24);
    const ring = new THREE.Mesh(ringGeo, accent ? materials.neonCyan : portalRingMat);
    const coreGeo = new THREE.PlaneGeometry(scale * 1.72, scale * 1.72);
    const core = new THREE.Mesh(coreGeo, portalMat);
    core.position.z = -0.06;
    group.add(ring, core);
    group.position.set(x, y, z);
    scene.add(group);
    disposables.push(ringGeo, coreGeo);
    animatedProps.push({ mesh: group, speedY: 0.32, baseY: y });
    return group;
  };
  makePortal(0, 5.2, -8.8, 2.25);
  // A giant optional rift and its floating shard markers.
  makePortal(-36.2, 3.4, -21.5, 3.0);
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 4.0, 1.2);
  const coreGeo = new THREE.OctahedronGeometry(1.05, 0);
  const core = new THREE.Mesh(coreGeo, materials.neonCyan);
  const coreRingGeo = new THREE.TorusGeometry(1.8, 0.08, 8, 32);
  const coreRing = new THREE.Mesh(coreRingGeo, materials.brass);
  coreRing.rotation.x = Math.PI * 0.38;
  coreGroup.add(core, coreRing);
  scene.add(coreGroup);
  disposables.push(coreGeo, coreRingGeo);
  animatedProps.push({ mesh: coreGroup, speedY: 0.8, bobAmp: 0.35, baseY: 4 });

  // Six project islands form a readable adventure circuit. Each gets a
  // raised plinth, a voxel landmark, an animated artifact, and a portal gate.
  const projectIslands: [string, number, number, MaterialKey, string][] = [
    ['proj-writeuppro', -24, -18, 'neonEmber', 'CODEX'],
    ['proj-aegis', -18, -32, 'emeraldGlass', 'AEGIS'],
    ['proj-ascendr', 18, -32, 'brass', 'ASCEND'],
    ['proj-placement', 24, -18, 'neonEmber', 'AGENTS'],
    ['proj-mumbair', 0, -28, 'neonCyan', 'MUMBAI'],
    ['proj-handwritten', -28, -4, 'terracotta', 'SCRIPT'],
  ];
  projectIslands.forEach(([id, x, z, tone, label], idx) => {
    addVoxel(x, 0.16, z, 11.2, 0.32, 11.2, 'obsidian');
    addVoxel(x, 0.36, z, 9.6, 0.12, 9.6, tone);
    addVoxel(x, 1.15, z - 2.2, 5.2, 1.5, 0.6, 'server', true);
    addVoxel(x - 2.35, 2.0, z - 2.2, 0.5, 3.2, 0.5, 'brass');
    addVoxel(x + 2.35, 2.0, z - 2.2, 0.5, 3.2, 0.5, 'brass');
    addVoxel(x, 3.72, z - 2.2, 5.2, 0.42, 0.5, tone);
    addVoxel(x - 3.0, 2.0, z + 1.4, 0.9, 2.4, 0.9, 'obsidian');
    addVoxel(x + 3.0, 2.0, z + 1.4, 0.9, 2.4, 0.9, 'obsidian');
    addVoxel(x, 3.3, z + 1.4, 6.7, 0.35, 0.7, idx % 2 ? 'neonCyan' : 'neonEmber');
    const artifactGeo = new THREE.OctahedronGeometry(0.82, 0);
    const artifact = new THREE.Mesh(artifactGeo, materials[tone]);
    artifact.position.set(x, 1.95, z + 0.25);
    scene.add(artifact);
    disposables.push(artifactGeo);
    animatedProps.push({ mesh: artifact, speedY: 1.4, bobAmp: 0.25, baseY: 1.95 });
    const sign = makeNameplateSprite(label, '#38BDF8', 'PROJECT ISLAND');
    sign.scale.set(4.4, 1.05, 1);
    sign.position.set(x, 5.2, z - 3.3);
    scene.add(sign);
    disposables.push(sign.material);
    const doorGeo = new THREE.BoxGeometry(2.35, 3.1, 0.24);
    const doorMat = new THREE.MeshStandardMaterial({
      color: '#7c3aed', emissive: '#6d28d9', emissiveIntensity: 1.1,
      transparent: true, opacity: 0.72,
    });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(x, 1.9, z + 4.7);
    scene.add(door);
    disposables.push(doorGeo, doorMat);
    portalDoors.push({ landmarkId: id, x, z: z + 4.7, closedY: 1.9, openY: 4.8, mesh: door, progress: 0 });
    addVoxel(x - 4.5, 0.9, z - 4.5, 0.8, 1.8, 0.8, 'neonCyan');
    addVoxel(x + 4.5, 0.9, z - 4.5, 0.8, 1.8, 0.8, 'neonCyan');
  });

  // Engineering skyline: dense pixel towers behind the islands, with
  // animated patrol drones and a bright "PROJECTS HUB" gateway.
  const towers: [number, number, number, number, MaterialKey][] = [
    [-11, -43, 4.2, 18, 'server'], [11, -43, 4.2, 16, 'obsidian'],
    [-35, -35, 4.5, 13, 'obsidian'], [35, -35, 4.5, 15, 'server'],
    [-35, -1, 4.0, 11, 'server'], [35, -1, 4.0, 12, 'obsidian'],
  ];
  towers.forEach(([x, z, width, height, tone], i) => {
    addVoxel(x, height / 2, z, width, height, width, tone, true);
    addVoxel(x, height + 0.35, z, width + 0.6, 0.5, width + 0.6, 'brass');
    addVoxel(x, height + 1.5, z, 0.28, 2.2, 0.28, i % 2 ? 'neonEmber' : 'neonCyan');
  });
  addVoxel(31, 5.0, -12.5, 0.75, 8.5, 0.75, 'obsidian', true);
  addVoxel(38, 5.0, -12.5, 0.75, 8.5, 0.75, 'obsidian', true);
  addVoxel(34.5, 9.0, -12.5, 8.0, 0.65, 1.0, 'neonCyan');
  const projectSign = makeNameplateSprite('PROJECTS HUB', '#38BDF8', 'CHOOSE YOUR PORTAL');
  projectSign.scale.set(8, 1.6, 1);
  projectSign.position.set(34.5, 11, -12.5);
  scene.add(projectSign);
  disposables.push(projectSign.material);
  for (let i = 0; i < 4; i++) {
    const drone = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(0.9, 0.36, 0.9);
    const eyeGeo = new THREE.OctahedronGeometry(0.4, 0);
    const body = new THREE.Mesh(bodyGeo, materials.obsidian);
    const eye = new THREE.Mesh(eyeGeo, materials[i % 2 ? 'neonEmber' : 'neonCyan']);
    eye.position.y = -0.32;
    drone.add(body, eye);
    drone.position.set(0, 16 + i * 1.5, -25);
    scene.add(drone);
    disposables.push(bodyGeo, eyeGeo);
    animatedProps.push({ mesh: drone, speedY: 1.8, bobAmp: 0.5, orbitRadius: 14 + i * 4, orbitSpeed: 0.25 + i * 0.08, orbitCenterZ: -25, baseY: 16 + i * 1.5 });
  }

  // Skill Kingdom becomes a stepped neon summit with five mini skill
  // towers around its summit crystal.
  addVoxel(28.5, 0.22, 16, 18, 0.45, 18, 'stone');
  addVoxel(29.8, 0.62, 16, 15, 0.45, 15, 'obsidian');
  addVoxel(31.2, 1.12, 17, 4.4, 0.55, 7.0, 'neonCyan');
  addVoxel(34.2, 1.68, 17, 4.4, 0.64, 7.0, 'brass');
  const skillCoreGeo = new THREE.OctahedronGeometry(0.8, 0);
  const skillCore = new THREE.Mesh(skillCoreGeo, materials.neonEmber);
  skillCore.position.set(28, 3.4, 16);
  scene.add(skillCore);
  disposables.push(skillCoreGeo);
  animatedProps.push({ mesh: skillCore, speedY: 1.4, bobAmp: 0.25, baseY: 3.4 });
  const skillTowers: [number, number, MaterialKey][] = [
    [24.5, 11, 'neonEmber'], [24.5, 21, 'neonCyan'], [31, 10.5, 'brass'],
    [35, 16, 'server'], [31, 22, 'emeraldGlass'],
  ];
  skillTowers.forEach(([x, z, tone], i) => {
    const h = 3.6 + (i % 3) * 0.7;
    addVoxel(x, 2.4 + h / 2, z, 2.8, h, 2.8, 'obsidian', true);
    addVoxel(x, 2.4 + h, z, 3.1, 0.42, 3.1, tone);
    const beacon = new THREE.PointLight(i % 2 ? '#38bdf8' : '#a855f7', 0.9, 8);
    beacon.position.set(x, 5.2 + h, z);
    scene.add(beacon);
    lanternLights.push(beacon);
  });

  // Journey Path is a lantern-lit story trail with three milestone arches.
  addVoxel(-24, 0.2, 18, 13.5, 0.4, 13.5, 'stone');
  addVoxel(-24, 0.42, 18, 10, 0.08, 10, 'brass');
  const journeyPillars: [number, number, MaterialKey, number][] = [
    [-29, 14, 'neonCyan', 3.8], [-29, 18, 'brass', 4.8], [-29, 22, 'neonEmber', 5.8],
  ];
  journeyPillars.forEach(([x, z, tone, h]) => {
    addVoxel(x, h / 2 + 0.4, z, 1.4, h, 1.4, 'obsidian', true);
    addVoxel(x, h + 0.72, z, 1.6, 0.48, 1.6, tone);
  });
  addVoxel(-24, 2.7, 23.3, 7.4, 3.8, 1.1, 'obsidian', true);
  addVoxel(-24, 4.8, 23.3, 7.8, 0.48, 1.3, 'neonEmber');
  // Southern victory arch.
  addVoxel(0, 0.18, 30, 10, 0.36, 9, 'stone');
  addVoxel(-4, 2.8, 30, 1.2, 5.2, 1.2, 'obsidian', true);
  addVoxel(4, 2.8, 30, 1.2, 5.2, 1.2, 'obsidian', true);
  addVoxel(0, 5.5, 30, 9.2, 0.7, 1.4, 'brass');

  // Contact Observatory: high beacon tower at the far edge of the world.
  addVoxel(0, 0.25, -41.5, 6, 0.4, 3.4, 'path');
  addVoxel(0, 0.5, -44, 9, 0.45, 4.0, 'neonCyan');
  addVoxel(0, 0.9, -48, 15, 0.9, 14, 'obsidian');
  addVoxel(0, 1.4, -48, 12, 0.12, 11, 'brass');
  addVoxel(-5, 4.5, -52, 1.3, 7.2, 1.3, 'server', true);
  addVoxel(5, 4.5, -52, 1.3, 7.2, 1.3, 'server', true);
  addVoxel(0, 8.2, -52, 11, 1.2, 1.5, 'neonCyan');
  addVoxel(0, 11, -52, 2.4, 5.6, 2.4, 'obsidian');
  const radar = new THREE.Group();
  radar.position.set(0, 14.2, -52);
  const radarGeo = new THREE.TorusGeometry(2, 0.16, 8, 24);
  const radarCoreGeo = new THREE.OctahedronGeometry(0.62, 0);
  radar.add(new THREE.Mesh(radarGeo, materials.brass), new THREE.Mesh(radarCoreGeo, materials.neonCyan));
  scene.add(radar);
  disposables.push(radarGeo, radarCoreGeo);
  animatedProps.push({ mesh: radar, speedY: 0.9, baseY: 14.2 });
  const beamMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.2 });
  const beamGeo = new THREE.CylinderGeometry(0.35, 1.0, 38, 12);
  const skyBeacon = new THREE.Mesh(beamGeo, beamMat);
  skyBeacon.position.set(0, 31, -52);
  scene.add(skyBeacon);
  disposables.push(beamMat, beamGeo);

  // Floating sky islands, a faceted planet, and a voxel dragon silhouette
  // provide the dramatic skyline shown in the adventure hub reference.
  const floatingIslands: [number, number, number, number][] = [
    [-20, 13, -10, 5.4], [22, 15, 4, 5.8], [0, 18, -38, 6.2],
    [-35, 12, 20, 4.4], [37, 18, -30, 5.0], [10, 22, 28, 4.8],
  ];
  floatingIslands.forEach(([x, y, z, size], i) => {
    const island = new THREE.Group();
    const topGeo = new THREE.BoxGeometry(size, 0.72, size);
    const undersideGeo = new THREE.BoxGeometry(size * 0.66, 1.8, size * 0.66);
    const crystalGeo = new THREE.OctahedronGeometry(0.72, 0);
    const top = new THREE.Mesh(topGeo, materials.grass);
    const underside = new THREE.Mesh(undersideGeo, materials.stone);
    underside.position.y = -1.1;
    const core = new THREE.Mesh(crystalGeo, materials[i % 2 ? 'neonEmber' : 'neonCyan']);
    core.position.y = 1.25;
    island.add(top, underside, core);
    island.position.set(x, y, z);
    scene.add(island);
    disposables.push(topGeo, undersideGeo, crystalGeo);
    animatedProps.push({ mesh: island, bobAmp: 0.52, speedY: i % 2 ? -0.22 : 0.28, baseY: y });
  });
  const planetGeo = new THREE.IcosahedronGeometry(5.2, 2);
  const planetMat = new THREE.MeshStandardMaterial({
    color: '#60a5fa', emissive: '#1d4ed8', emissiveIntensity: 0.8,
    roughness: 0.58, metalness: 0.18, flatShading: true,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  planet.position.set(-16, 14, -9);
  scene.add(planet);
  disposables.push(planetGeo, planetMat);
  animatedProps.push({ mesh: planet, speedY: 0.12, bobAmp: 0.35, baseY: 14 });

  const dragon = new THREE.Group();
  const dragonMat = new THREE.MeshStandardMaterial({ color: '#6d28d9', emissive: '#a21caf', emissiveIntensity: 0.7, flatShading: true });
  const dragonBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 2.2), dragonMat);
  dragonBody.position.set(-33, 8, -16);
  const dragonHead = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.8), dragonMat);
  dragonHead.position.set(-28.7, 8.5, -16.4);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 4.8), dragonMat);
  wingL.position.set(-34.7, 9.5, -13.4);
  wingL.rotation.z = -0.22;
  const wingR = wingL.clone();
  wingR.position.x = -34.7;
  wingR.position.z = -19.0;
  wingR.rotation.z = 0.22;
  dragon.add(dragonBody, dragonHead, wingL, wingR);
  scene.add(dragon);
  disposables.push(dragonMat, dragonBody.geometry, dragonHead.geometry, wingL.geometry);
  animatedProps.push({ mesh: dragon, bobAmp: 0.5, speedY: 0.08, baseY: 0 });

  // Voxel groves and lanterns frame the lanes without blocking the quest route.
  const treeSpots: [number, number, boolean][] = [
    [-12, 7, false], [13, 8, true], [-37, 12, true], [-36, 28, false],
    [38, 12, false], [38, 24, true], [-38, -4, false], [39, -1, true],
    [-18, 38, false], [18, 38, true], [-9, -51, true], [9, -51, false],
  ];
  treeSpots.forEach(([x, z, tall]) => {
    const h = tall ? 3.2 : 2.2;
    addVoxel(x, h / 2, z, 0.7, h, 0.7, 'wood', true);
    addVoxel(x, h + 0.75, z, 2.8, 1.5, 2.8, 'leaves');
    addVoxel(x, h + 1.8, z, 1.7, 0.85, 1.7, 'leaves');
  });
  const lanternCoords: [number, number][] = [
    [-4.2, -3], [4.2, -3], [-4.2, -20], [4.2, -20],
    [-13, 14], [13, 14], [-12, -16], [12, -16], [-30, 4], [30, 4],
  ];
  lanternCoords.forEach(([x, z], i) => {
    addVoxel(x, 1.5, z, 0.42, 3, 0.42, 'obsidian', true);
    addVoxel(x, 3.2, z, 0.68, 0.5, 0.68, 'lantern');
    if (quality !== 'low' && i < 6) {
      const light = new THREE.PointLight(i % 2 ? '#38bdf8' : '#ff4de1', 1.35, 13, 1.7);
      light.position.set(x, 3.5, z);
      scene.add(light);
      lanternLights.push(light);
    }
  });

  // Convert batched voxel transforms into instanced meshes.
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
