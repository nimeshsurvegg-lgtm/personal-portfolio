import * as THREE from 'three';
import { PROFILE } from '../data/profile';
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
  animatedProps: { mesh: THREE.Object3D; speedY?: number; bobAmp?: number; baseY: number }[];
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

interface VoxelBoxPlacement {
  x: number;
  y: number;
  z: number;
  sx?: number;
  sy?: number;
  sz?: number;
}

function makeNameplateSprite(title: string, accent: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(11, 13, 16, 0.9)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 96, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 28px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 56);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(7.4, 1.62, 1);
  return sprite;
}

function makeWelcomeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#14181F';
  ctx.fillRect(0, 0, 640, 320);
  ctx.strokeStyle = '#E85D2A';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 616, 296);

  ctx.fillStyle = '#D9A441';
  ctx.font = '600 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SPAWN KINGDOM // DIGITAL WORLD', 320, 60);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText('NIMESH SURVE', 320, 128);

  ctx.fillStyle = '#E85D2A';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Welcome to my digital world.', 320, 184);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '16px monospace';
  ctx.fillText('Computer Engineering Student | Developer | AI Enthusiast', 320, 232);

  ctx.fillStyle = '#D9A441';
  ctx.font = '16px monospace';
  ctx.fillText('Walk through doors · Climb stairs · Press [E] to interact', 320, 278);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isOnRoad(x: number, z: number): boolean {
  // Main North-South Avenue (Contact Portal -> MumbAIR -> Spawn -> Achievement Kingdom)
  if (Math.abs(x) <= 2.2 && z >= -48 && z <= 31) return true;
  // Project City East-West Boulevard (linking Aegis, MumbAIR, Ascendr, WriteUp Pro, Placement)
  if (Math.abs(z + 22) <= 2.0 && Math.abs(x) <= 20) return true;
  if (Math.abs(z + 6) <= 1.8 && Math.abs(x) <= 28) return true;
  // South District Roads to Academic Campus & Skill Mountains
  if (Math.abs(z - 16) <= 1.8 && Math.abs(x) <= 26) return true;
  // Mountain Tunnel East-West corridor (x: 0..26 at z: 33) connecting Achievement Kingdom -> Future Frontier
  if (Math.abs(z - 33) <= 1.8 && x >= -2 && x <= 26) return true;
  // Connector from Future Frontier north up to Skill Mountains
  if (Math.abs(x - 24) <= 1.8 && z >= 16 && z <= 36) return true;
  // Connector from Campus west side up toward WriteUp Pro
  if (Math.abs(x + 26) <= 1.8 && z >= -6 && z <= 18) return true;
  // Spawn central plaza
  if (Math.hypot(x, z) <= 6.2) return true;
  return false;
}

function isRiver(x: number, z: number): boolean {
  const riverZ = -14 + Math.sin(x * 0.14) * 1.4;
  return Math.abs(z - riverZ) < 2.2 && Math.abs(x) < 48;
}

function isOnBridge(x: number, z: number): boolean {
  const onCenterBridge = Math.abs(x) <= 2.5 && z >= -17 && z <= -11;
  const onWestBridge = Math.abs(x + 26) <= 2.2 && z >= -17 && z <= -11;
  const onEastBridge = Math.abs(x - 24) <= 2.2 && z >= -17 && z <= -11;
  return onCenterBridge || onWestBridge || onEastBridge;
}

function getSkillMountainElevation(x: number, z: number): number {
  if (x >= 19.5 && x <= 38 && z >= 10 && z <= 24) {
    // Approach stairs on West edge
    if (x < 21.5) return 0.35;
    // Summit terrace on East edge (where disc-summit sits at 33.5, 2.2, 18)
    if (x >= 32 && z >= 14.5 && z <= 21.5) return 2.0;
    if (x >= 30.2 && z >= 14.5 && z <= 21.5) return 1.35;
    return 0.7;
  }
  return 0;
}

export function buildVoxelWorld(quality: 'low' | 'medium' | 'high'): BuiltVoxelWorld {
  const scene = new THREE.Scene();
  const fogColor = new THREE.Color('#22324d');
  scene.background = fogColor.clone();
  scene.fog = new THREE.FogExp2(fogColor.getHex(), quality === 'low' ? 0.011 : 0.0075);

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

  // Lighting for Sunrise / Day / Sunset / Night cycle
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x2f3b2c, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
  sunLight.position.set(34, 48, 28);
  sunLight.castShadow = quality !== 'low';
  if (sunLight.castShadow) {
    const mapSize = quality === 'high' ? 2048 : 1024;
    sunLight.shadow.mapSize.set(mapSize, mapSize);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 145;
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    sunLight.shadow.bias = -0.0008;
  }
  scene.add(sunLight);

  // Night Sky Starfield
  const starCount = quality === 'low' ? 120 : 280;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 82;
    starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    starPos[i * 3 + 1] = 18 + Math.sin(phi) * r;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#F4F1EA',
    size: 0.45,
    transparent: true,
    opacity: 0.15,
  });
  disposables.push(starGeo, starMat);
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Materials
  const makeMat = (map: THREE.CanvasTexture, opts: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.08, ...opts });
    disposables.push(m);
    return m;
  };

  const grassMat = makeMat(textures.grass);
  const pathMat = makeMat(textures.path);
  const stoneMat = makeMat(textures.stone);
  const woodMat = makeMat(textures.wood);
  const obsidianMat = makeMat(textures.obsidian, { roughness: 0.55, metalness: 0.3 });
  const terracottaMat = makeMat(textures.terracotta);
  const emeraldMat = makeMat(textures.emeraldGlass, { roughness: 0.25, metalness: 0.2 });
  const brassMat = makeMat(textures.brass, { roughness: 0.35, metalness: 0.65 });
  const leavesMat = makeMat(textures.leaves);
  const serverMat = makeMat(textures.server, {
    emissive: new THREE.Color('#0f172a'),
    emissiveIntensity: 0.4,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffd166',
    emissive: '#ff8c42',
    emissiveIntensity: 1.5,
  });
  disposables.push(lanternMat);

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(unitBoxGeo);

  // Batch pools for InstancedMesh performance
  const pools = new Map<THREE.Material, VoxelBoxPlacement[]>();
  const addBox = (
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx = 1,
    sy = 1,
    sz = 1,
    solid = false
  ) => {
    let arr = pools.get(mat);
    if (!arr) {
      arr = [];
      pools.set(mat, arr);
    }
    arr.push({ x, y, z, sx, sy, sz });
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

  // Helper: Enterable Hollow Pavilion with animated portal door + glowing interior hologram
  const addEnterablePavilion = ({
    landmarkId,
    centerX,
    centerZ,
    width,
    depth,
    height,
    doorSide,
    wallMat,
    trimMat,
    roofMat,
    accentColor,
    backDoor = false,
  }: {
    landmarkId: string;
    centerX: number;
    centerZ: number;
    width: number;
    depth: number;
    height: number;
    doorSide: 'north' | 'south' | 'east' | 'west';
    wallMat: THREE.Material;
    trimMat: THREE.Material;
    roofMat: THREE.Material;
    accentColor: string;
    backDoor?: boolean;
  }) => {
    const t = 0.7; // wall thickness
    const doorW = 2.6;
    const hw = width * 0.5;
    const hd = depth * 0.5;

    // Floor plinth (walkable)
    addBox(stoneMat, centerX, 0.15, centerZ, width + 1.2, 0.3, depth + 1.2, false);

    // Side & Back walls with openings
    const buildWallWithOptionalDoor = (
      side: 'north' | 'south' | 'east' | 'west',
      hasDoor: boolean
    ) => {
      if (side === 'north' || side === 'south') {
        const z = side === 'north' ? centerZ - hd : centerZ + hd;
        if (!hasDoor) {
          addBox(wallMat, centerX, height * 0.5 + 0.3, z, width, height, t, true);
        } else {
          const wingW = (width - doorW) * 0.5;
          addBox(wallMat, centerX - doorW * 0.5 - wingW * 0.5, height * 0.5 + 0.3, z, wingW, height, t, true);
          addBox(wallMat, centerX + doorW * 0.5 + wingW * 0.5, height * 0.5 + 0.3, z, wingW, height, t, true);
          // Lintel over doorway
          addBox(trimMat, centerX, height - 0.3, z, doorW + 0.4, 1.2, t + 0.2, false);
        }
      } else {
        const x = side === 'east' ? centerX + hw : centerX - hw;
        if (!hasDoor) {
          addBox(wallMat, x, height * 0.5 + 0.3, centerZ, t, height, depth, true);
        } else {
          const wingD = (depth - doorW) * 0.5;
          addBox(wallMat, x, height * 0.5 + 0.3, centerZ - doorW * 0.5 - wingD * 0.5, t, height, wingD, true);
          addBox(wallMat, x, height * 0.5 + 0.3, centerZ + doorW * 0.5 + wingD * 0.5, t, height, wingD, true);
          addBox(trimMat, x, height - 0.3, centerZ, t + 0.2, 1.2, doorW + 0.4, false);
        }
      }
    };

    const opposite: Record<typeof doorSide, typeof doorSide> = {
      north: 'south',
      south: 'north',
      east: 'west',
      west: 'east',
    };

    (['north', 'south', 'east', 'west'] as const).forEach((side) => {
      const hasDoor = side === doorSide || (backDoor && side === opposite[doorSide]);
      buildWallWithOptionalDoor(side, hasDoor);
    });

    // Roof overhang (high enough above camera inside)
    addBox(roofMat, centerX, height + 0.65, centerZ, width + 1.0, 0.7, depth + 1.0, false);

    // Animated sliding portal door leaf on primary entrance
    const doorGeo =
      doorSide === 'north' || doorSide === 'south'
        ? new THREE.BoxGeometry(doorW - 0.15, 2.8, 0.25)
        : new THREE.BoxGeometry(0.25, 2.8, doorW - 0.15);
    const doorMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.68,
    });
    disposables.push(doorGeo, doorMat);
    const doorMesh = new THREE.Mesh(doorGeo, doorMat);
    const doorX =
      doorSide === 'east' ? centerX + hw : doorSide === 'west' ? centerX - hw : centerX;
    const doorZ =
      doorSide === 'south' ? centerZ + hd : doorSide === 'north' ? centerZ - hd : centerZ;
    doorMesh.position.set(doorX, 1.75, doorZ);
    scene.add(doorMesh);
    portalDoors.push({
      landmarkId,
      x: doorX,
      z: doorZ,
      closedY: 1.75,
      openY: 4.15,
      mesh: doorMesh,
      progress: 0,
    });

    // Glowing Interior Hologram Showcase Core (non-blocking center pedestal or side pedestal if backDoor)
    const coreZ = backDoor ? centerZ + 1.6 : centerZ;
    const coreX = backDoor ? centerX - 1.8 : centerX;
    const coreGeo = new THREE.OctahedronGeometry(0.55, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.9,
      wireframe: true,
    });
    disposables.push(coreGeo, coreMat);
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(coreX, 1.9, coreZ);
    scene.add(core);
    animatedProps.push({ mesh: core, speedY: 1.4, bobAmp: 0.2, baseY: 1.9 });
  };

  // =========================================================
  // 1. BASE VOXEL TERRAIN, ROADS, RIVER & BRIDGES
  // =========================================================
  addBox(grassMat, 0, -1, 0, 118, 2, 118, false);

  for (let x = -54; x <= 54; x += 2) {
    for (let z = -54; z <= 54; z += 2) {
      if (isOnBridge(x, z)) continue;
      if (isOnRoad(x, z)) {
        addBox(pathMat, x, 0.04, z, 2, 0.14, 2, false);
      } else if (Math.abs(x) > 49 || Math.abs(z) > 49) {
        const h = 2.0 + ((Math.abs(x * 7 + z * 13) % 5) * 0.9);
        addBox(grassMat, x, h * 0.5, z, 2, h, 2, true);
      }
    }
  }

  // Wooden Bridges over the river
  [-26, 0, 24].forEach((bx) => {
    addBox(woodMat, bx, 0.35, -14, 4.4, 0.3, 7, false);
    addBox(woodMat, bx - 2.0, 0.9, -14, 0.3, 0.8, 7, true);
    addBox(woodMat, bx + 2.0, 0.9, -14, 0.3, 0.8, 7, true);
  });

  // Animated Water Stream
  const waterGeo = new THREE.PlaneGeometry(100, 7.2, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.water,
    transparent: true,
    opacity: 0.84,
    roughness: 0.18,
    metalness: 0.18,
  });
  disposables.push(waterGeo, waterMat);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -0.05, -14);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Scenic Waterfall Cliff + Cascade behind (-12, -14) [Hidden Discovery Grotto]
  addBox(stoneMat, -12, 3.8, -17.6, 6.2, 7.6, 2.4, true);
  addBox(grassMat, -12, 7.9, -17.6, 6.6, 0.8, 2.8, false);
  addBox(stoneMat, -15.2, 2.2, -16.2, 1.6, 4.4, 2.0, true);
  addBox(stoneMat, -8.8, 2.2, -16.2, 1.6, 4.4, 2.0, true);

  const waterfallGeo = new THREE.PlaneGeometry(4.2, 7.4);
  const waterfallMat = new THREE.MeshBasicMaterial({
    map: textures.water,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  disposables.push(waterfallGeo, waterfallMat);
  const waterfallMesh = new THREE.Mesh(waterfallGeo, waterfallMat);
  waterfallMesh.position.set(-12, 3.6, -15.9);
  scene.add(waterfallMesh);

  // Wind-Swaying Trees & Vegetation Groups
  const treeCoords: [number, number][] = [
    [-11, 8], [-12, -2], [11, 8], [12, -2],
    [-38, -18], [-38, 6], [38, -18], [38, 6],
    [-38, 28], [-14, 34], [38, 28],
    [-10, -40], [10, -40], [-36, -34], [36, -34],
  ];
  treeCoords.forEach(([tx, tz], i) => {
    const trunkH = 3 + (i % 2);
    addBox(woodMat, tx, trunkH * 0.5, tz, 1, trunkH, 1, true);

    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(tx, trunkH, tz);
    const c1 = new THREE.Mesh(unitBoxGeo, leavesMat);
    c1.position.set(0, 1.0, 0);
    c1.scale.set(3.2, 2.2, 3.2);
    const c2 = new THREE.Mesh(unitBoxGeo, leavesMat);
    c2.position.set(0, 2.4, 0);
    c2.scale.set(2.0, 1.4, 2.0);
    c1.castShadow = quality !== 'low';
    c2.castShadow = quality !== 'low';
    canopyGroup.add(c1, c2);
    scene.add(canopyGroup);
    windFoliage.push({ mesh: canopyGroup, phase: i * 0.85, baseRotZ: 0 });
  });

  // Warm Street Lanterns along paths
  const lanternCoords: [number, number][] = [
    [-3.2, -5], [3.2, -5], [-3.2, -22], [3.2, -22],
    [-3.2, 15], [3.2, 15], [-16, 14], [16, 14],
    [-3.2, -42], [3.2, -42], [10.5, 31.3], [19.5, 31.3],
  ];
  lanternCoords.forEach(([lx, lz], idx) => {
    addBox(obsidianMat, lx, 1.5, lz, 0.35, 3, 0.35, true);
    addBox(lanternMat, lx, 3.2, lz, 0.6, 0.6, 0.6, false);
    if (quality !== 'low' && idx % 2 === 0) {
      const pl = new THREE.PointLight('#ff9f43', 1.4, 15, 1.7);
      pl.position.set(lx, 3.4, lz);
      scene.add(pl);
      lanternLights.push(pl);
    }
  });

  // =========================================================
  // REGION 1 — SPAWN KINGDOM (0, 0)
  // =========================================================
  addBox(stoneMat, 0, 0.25, 0, 12, 0.5, 12, false);
  addBox(obsidianMat, -3.5, 2.6, -4.6, 0.8, 5.2, 0.8, true);
  addBox(obsidianMat, 3.5, 2.6, -4.6, 0.8, 5.2, 0.8, true);
  addBox(brassMat, 0, 5.3, -4.6, 8.2, 0.6, 1.0, false);

  const welcomeGeo = new THREE.PlaneGeometry(6.2, 3.1);
  const welcomeMat = new THREE.MeshBasicMaterial({ map: makeWelcomeSignTexture() });
  disposables.push(welcomeGeo, welcomeMat);
  const welcomeMesh = new THREE.Mesh(welcomeGeo, welcomeMat);
  welcomeMesh.position.set(0, 3.2, -4.15);
  scene.add(welcomeMesh);

  // Real Profile Portrait Frame right beside Welcome Monument
  addBox(obsidianMat, 6.2, 2.2, -2.5, 3.0, 3.8, 0.6, true);
  const portraitTex = new THREE.TextureLoader().load(PROFILE.portraitUrl);
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  const portraitGeo = new THREE.PlaneGeometry(2.4, 3.0);
  const portraitMat = new THREE.MeshBasicMaterial({ map: portraitTex });
  disposables.push(portraitTex, portraitGeo, portraitMat);
  const portraitPlane = new THREE.Mesh(portraitGeo, portraitMat);
  portraitPlane.position.set(6.2, 2.3, -2.18);
  scene.add(portraitPlane);

  // =========================================================
  // REGION 2 — PROJECT CITY (5 Enterable Pavilions)
  // =========================================================
  // 2A: AEGIS (-20, -22) — door facing East toward boulevard
  addEnterablePavilion({
    landmarkId: 'proj-aegis',
    centerX: -20,
    centerZ: -22,
    width: 7.4,
    depth: 7.4,
    height: 4.8,
    doorSide: 'east',
    wallMat: emeraldMat,
    trimMat: leavesMat,
    roofMat: leavesMat,
    accentColor: '#2dd4bf',
  });
  addBox(emeraldMat, -20, 6.8, -22, 4.0, 2.6, 4.0, false);
  const aegisGlobeGeo = new THREE.IcosahedronGeometry(1.25, 1);
  const aegisGlobeMat = new THREE.MeshStandardMaterial({
    color: '#2dd4bf',
    emissive: '#10b981',
    emissiveIntensity: 0.45,
    wireframe: true,
  });
  disposables.push(aegisGlobeGeo, aegisGlobeMat);
  const aegisGlobe = new THREE.Mesh(aegisGlobeGeo, aegisGlobeMat);
  aegisGlobe.position.set(-20, 9.8, -22);
  scene.add(aegisGlobe);
  animatedProps.push({ mesh: aegisGlobe, speedY: 0.9, bobAmp: 0.25, baseY: 9.8 });

  // 2B: ASCENDR (+20, -22) — door facing West toward boulevard
  addEnterablePavilion({
    landmarkId: 'proj-ascendr',
    centerX: 20,
    centerZ: -22,
    width: 7.6,
    depth: 7.6,
    height: 4.6,
    doorSide: 'west',
    wallMat: obsidianMat,
    trimMat: brassMat,
    roofMat: brassMat,
    accentColor: '#D9A441',
  });
  const ascendrCoreGeo = new THREE.OctahedronGeometry(1.25, 0);
  const ascendrCoreMat = new THREE.MeshStandardMaterial({
    color: '#d9a441',
    emissive: '#e85d2a',
    emissiveIntensity: 0.65,
  });
  disposables.push(ascendrCoreGeo, ascendrCoreMat);
  const ascendrCore = new THREE.Mesh(ascendrCoreGeo, ascendrCoreMat);
  ascendrCore.position.set(20, 7.6, -22);
  scene.add(ascendrCore);
  animatedProps.push({ mesh: ascendrCore, speedY: 1.2, bobAmp: 0.3, baseY: 7.6 });

  // 2C: WRITEUP PRO (-28, -6) — door facing East toward road
  addEnterablePavilion({
    landmarkId: 'proj-writeuppro',
    centerX: -28,
    centerZ: -6,
    width: 7.6,
    depth: 7.0,
    height: 4.4,
    doorSide: 'east',
    wallMat: terracottaMat,
    trimMat: pathMat,
    roofMat: pathMat,
    accentColor: '#E85D2A',
  });

  // 2D: AGENTIC PLACEMENT (+28, -6) — door facing West
  addEnterablePavilion({
    landmarkId: 'proj-placement',
    centerX: 28,
    centerZ: -6,
    width: 7.6,
    depth: 7.6,
    height: 4.6,
    doorSide: 'west',
    wallMat: serverMat,
    trimMat: terracottaMat,
    roofMat: terracottaMat,
    accentColor: '#E85D2A',
  });
  const dishGeo = new THREE.ConeGeometry(1.35, 1.2, 6);
  const dishMat = new THREE.MeshStandardMaterial({ color: '#e85d2a', wireframe: true });
  disposables.push(dishGeo, dishMat);
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.position.set(28, 7.2, -6);
  dish.rotation.x = Math.PI;
  scene.add(dish);
  animatedProps.push({ mesh: dish, speedY: 1.4, baseY: 7.2 });

  // 2E: MUMBAIR Observatory (0, -32) — walkable through South->North breezeway to Contact Portal!
  addEnterablePavilion({
    landmarkId: 'proj-mumbair',
    centerX: 0,
    centerZ: -32,
    width: 7.8,
    depth: 7.4,
    height: 4.8,
    doorSide: 'south',
    wallMat: stoneMat,
    trimMat: emeraldMat,
    roofMat: emeraldMat,
    accentColor: '#38BDF8',
    backDoor: true,
  });

  // =========================================================
  // REGION 3 — SKILL MOUNTAINS (28, 16) + Summit Stairs
  // =========================================================
  // Tier 1 main terrace
  addBox(obsidianMat, 28, 0.35, 17, 14, 0.7, 13, false);
  // Approach stairs on West side
  addBox(stoneMat, 20.6, 0.18, 16, 1.8, 0.36, 4.4, false);
  // Tech terminals & anvil on Skill Mountain plaza
  addBox(serverMat, 24.5, 2.2, 13.5, 1.5, 3.0, 1.4, true);
  addBox(serverMat, 29.5, 2.2, 13.5, 1.5, 3.0, 1.4, true);
  addBox(woodMat, 27, 1.25, 16.5, 2.8, 1.1, 1.8, true);
  addBox(brassMat, 27, 2.0, 16.5, 1.4, 0.5, 1.0, false);

  // Climbable Mountain Steps East toward disc-summit (33.5, 2.2, 18)
  addBox(stoneMat, 31.1, 0.68, 18, 1.8, 1.36, 6.8, false);
  addBox(stoneMat, 33.5, 1.0, 18, 3.2, 2.0, 6.8, false);
  // Backdrop mountain crags behind summit
  addBox(stoneMat, 37.5, 3.5, 18, 4.2, 7.0, 9.5, true);
  addBox(grassMat, 37.5, 7.3, 18, 4.5, 0.8, 9.8, false);
  addBox(obsidianMat, 36.2, 2.4, 13.0, 3.0, 4.8, 3.5, true);

  // =========================================================
  // REGION 4 — ACADEMIC CAMPUS (-26, 18)
  // =========================================================
  addBox(pathMat, -26, 0.18, 18, 14, 0.36, 12, false);
  addBox(terracottaMat, -26, 2.9, 13.6, 7.2, 5.0, 3.0, true);
  addBox(brassMat, -26, 5.9, 13.6, 2.2, 1.4, 2.2, false);
  addBox(stoneMat, -31.2, 2.1, 19, 3.0, 3.4, 4.2, true);
  addBox(woodMat, -21.2, 2.0, 19, 3.0, 3.2, 4.2, true);

  // =========================================================
  // REGION 5 — ACHIEVEMENT KINGDOM (0, 30)
  // =========================================================
  addBox(pathMat, 0, 0.18, 28, 12, 0.36, 10, false);
  [-4.6, 4.6].forEach((px) => {
    [25.0, 32.0].forEach((pz) => {
      addBox(stoneMat, px, 2.8, pz, 1.0, 4.8, 1.0, true);
    });
  });
  addBox(brassMat, 0, 5.5, 28.5, 10.6, 0.8, 8.6, false);
  addBox(obsidianMat, -2.4, 1.0, 29, 1.2, 1.2, 1.2, true);
  addBox(brassMat, -2.4, 2.0, 29, 0.7, 0.9, 0.7, false);
  addBox(obsidianMat, 2.4, 1.0, 29, 1.2, 1.2, 1.2, true);
  addBox(brassMat, 2.4, 2.0, 29, 0.7, 0.9, 0.7, false);

  // =========================================================
  // MOUNTAIN TUNNEL (x: 9..20, z: 33) -> FUTURE FRONTIER
  // =========================================================
  // North & South thick tunnel walls + arched rock ridge overhead
  addBox(stoneMat, 14.5, 2.3, 30.2, 11.2, 4.6, 1.6, true);
  addBox(stoneMat, 14.5, 2.3, 35.8, 11.2, 4.6, 1.6, true);
  addBox(obsidianMat, 14.5, 5.2, 33, 11.2, 1.4, 7.2, false);
  addBox(grassMat, 14.5, 6.7, 33, 11.6, 1.8, 7.8, false);
  addBox(brassMat, 9.0, 2.2, 30.6, 0.7, 4.2, 0.7, true);
  addBox(brassMat, 9.0, 2.2, 35.4, 0.7, 4.2, 0.7, true);
  addBox(brassMat, 20.0, 2.2, 30.6, 0.7, 4.2, 0.7, true);
  addBox(brassMat, 20.0, 2.2, 35.4, 0.7, 4.2, 0.7, true);

  // =========================================================
  // REGION 6 — FUTURE FRONTIER (26, 36)
  // =========================================================
  addBox(obsidianMat, 26, 0.25, 36, 7.2, 0.5, 7.2, false);
  const careerRingGeo = new THREE.TorusGeometry(2.5, 0.28, 12, 28);
  const careerRingMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.75,
  });
  disposables.push(careerRingGeo, careerRingMat);
  const careerRing = new THREE.Mesh(careerRingGeo, careerRingMat);
  careerRing.position.set(26, 3.8, 36);
  scene.add(careerRing);
  animatedProps.push({ mesh: careerRing, speedY: 0.9, baseY: 3.8 });

  // =========================================================
  // REGION 7 — CONTACT PORTAL (0, -48)
  // =========================================================
  addBox(obsidianMat, 0, 0.25, -48, 8.8, 0.5, 7.5, false);
  addBox(obsidianMat, -2.8, 3.4, -48, 1.2, 5.8, 1.2, true);
  addBox(obsidianMat, 2.8, 3.4, -48, 1.2, 5.8, 1.2, true);
  addBox(terracottaMat, 0, 6.4, -48, 7.2, 1.0, 1.4, false);
  const contactPortalGeo = new THREE.PlaneGeometry(4.4, 5.0);
  const contactPortalMat = new THREE.MeshBasicMaterial({
    color: '#e85d2a',
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
  });
  disposables.push(contactPortalGeo, contactPortalMat);
  const contactPortalPlane = new THREE.Mesh(contactPortalGeo, contactPortalMat);
  contactPortalPlane.position.set(0, 3.3, -48);
  scene.add(contactPortalPlane);

  // Flush all static voxel pools into InstancedMeshes
  pools.forEach((list, mat) => {
    const inst = new THREE.InstancedMesh(unitBoxGeo, mat, list.length);
    inst.castShadow = quality !== 'low' && mat !== grassMat && mat !== pathMat;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    list.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.scale.set(b.sx ?? 1, b.sy ?? 1, b.sz ?? 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    scene.add(inst);
  });

  // =========================================================
  // ARTICULATED 3D NPCs (Byte, Archivist Mira, Nova)
  // =========================================================
  WORLD_NPCS.forEach((npc) => {
    const group = new THREE.Group();
    group.position.set(npc.x, npc.y, npc.z);

    const robeMat = new THREE.MeshStandardMaterial({ color: npc.accent, roughness: 0.45 });
    const headMat = new THREE.MeshStandardMaterial({ color: '#e7c6a5', roughness: 0.7 });
    const visorMat = new THREE.MeshStandardMaterial({
      color: '#F4F1EA',
      emissive: npc.accent,
      emissiveIntensity: 0.8,
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      color: '#ffd166',
      emissive: npc.accent,
      emissiveIntensity: 0.9,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 0.4), robeMat);
    body.position.y = 0.85;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), headMat);
    head.position.y = 1.58;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), visorMat);
    visor.position.set(0, 1.62, 0.27);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.45, 0.34), obsidianMat);
    legs.position.y = 0.225;
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), badgeMat);
    badge.position.y = 2.35;

    group.add(body, head, visor, legs, badge);
    const labelSprite = makeNameplateSprite(`${npc.name} · NPC`, npc.accent);
    labelSprite.position.y = 3.05;
    labelSprite.scale.set(4.5, 1.0, 1);
    group.add(labelSprite);

    scene.add(group);
    npcRigs.push({ id: npc.id, group, badge, baseY: 2.35 });
    disposables.push(
      robeMat,
      headMat,
      visorMat,
      badgeMat,
      body.geometry,
      head.geometry,
      visor.geometry,
      legs.geometry,
      badge.geometry,
      labelSprite.material,
      labelSprite.material.map!
    );
    colliders.push({
      minX: npc.x - 0.5,
      maxX: npc.x + 0.5,
      minZ: npc.z - 0.5,
      maxZ: npc.z + 0.5,
      maxY: npc.y + 1.8,
    });
  });

  // Floating 3D Landmark Nameplates
  WORLD_LANDMARKS.forEach((lm) => {
    const label = lm.title.split('//')[0].trim();
    const sprite = makeNameplateSprite(label, lm.accent);
    const heightMap: Record<string, number> = {
      'spawn-plaza': 7.5,
      'proj-aegis': 12.2,
      'proj-ascendr': 10.2,
      'proj-writeuppro': 8.2,
      'proj-placement': 9.4,
      'proj-mumbair': 8.4,
      'skill-forge': 6.0,
      'academic-campus': 8.6,
      'achievement-hall': 7.6,
      'career-portal': 8.0,
      'contact-portal': 8.4,
    };
    sprite.position.set(lm.x, heightMap[lm.id] ?? 7.5, lm.z);
    scene.add(sprite);
    disposables.push(sprite.material, sprite.material.map!);
  });

  // Checkpoints (Glowing respawn rings)
  const cpGeo = new THREE.CylinderGeometry(1.5, 1.7, 0.16, 20);
  WORLD_CHECKPOINTS.forEach((cp) => {
    const cpMat = new THREE.MeshStandardMaterial({
      color: '#2D6A4F',
      emissive: '#10b981',
      emissiveIntensity: 0.45,
    });
    disposables.push(cpMat);
    const pad = new THREE.Mesh(cpGeo, cpMat);
    pad.position.set(cp.x, cp.y + 0.08, cp.z);
    scene.add(pad);
    checkpointMeshes.set(cp.id, pad);
  });
  disposables.push(cpGeo);

  // Collectible Knowledge Tokens (10)
  const tokenGeo = new THREE.OctahedronGeometry(0.55, 0);
  const tokenMat = new THREE.MeshStandardMaterial({
    color: '#ffd166',
    emissive: '#e85d2a',
    emissiveIntensity: 0.9,
    metalness: 0.4,
    roughness: 0.2,
  });
  disposables.push(tokenGeo, tokenMat);

  KNOWLEDGE_TOKENS.forEach((tok) => {
    const mesh = new THREE.Mesh(tokenGeo, tokenMat);
    mesh.position.set(tok.x, tok.y ?? 1.35, tok.z);
    scene.add(mesh);
    tokenMeshes.set(tok.id, mesh);
  });

  // Hidden Discoveries (3 shimmering azure prisms)
  const discGeo = new THREE.DodecahedronGeometry(0.6, 0);
  const discMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0ea5e9',
    emissiveIntensity: 0.95,
    wireframe: true,
  });
  disposables.push(discGeo, discMat);
  HIDDEN_DISCOVERIES.forEach((disc) => {
    const mesh = new THREE.Mesh(discGeo, discMat);
    mesh.position.set(disc.x, disc.y + 1.1, disc.z);
    scene.add(mesh);
    discoveryMeshes.set(disc.id, mesh);
  });

  // Drifting Voxel Clouds
  const cloudGroup = new THREE.Group();
  const cloudGeo = new THREE.BoxGeometry(1, 1, 1);
  const cloudMat = new THREE.MeshBasicMaterial({
    color: '#f4f1ea',
    transparent: true,
    opacity: 0.72,
  });
  disposables.push(cloudGeo, cloudMat);

  const cloudPositions: [number, number, number, number][] = [
    [-28, 24, -20, 8], [14, 26, -34, 10], [-12, 25, 22, 9],
    [32, 23, 10, 7], [0, 27, -4, 11], [-40, 25, 6, 8],
  ];
  cloudPositions.forEach(([cx, cy, cz, scale]) => {
    const c = new THREE.Mesh(cloudGeo, cloudMat);
    c.position.set(cx, cy, cz);
    c.scale.set(scale, 1.4, scale * 0.55);
    cloudGroup.add(c);
  });
  scene.add(cloudGroup);

  // Ambient Particles
  const pCount = quality === 'low' ? 60 : quality === 'medium' ? 140 : 240;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 92;
    pPos[i * 3 + 1] = 1.2 + Math.random() * 8;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 92;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#d9a441',
    size: 0.24,
    transparent: true,
    opacity: 0.75,
  });
  disposables.push(pGeo, pMat);
  const ambientParticles = new THREE.Points(pGeo, pMat);
  scene.add(ambientParticles);

  const getGroundHeight = (x: number, z: number) => {
    if (isOnBridge(x, z)) return 0.5;
    if (isRiver(x, z)) return -0.35;
    const mountainH = getSkillMountainElevation(x, z);
    if (mountainH > 0) return mountainH;
    // Project pavilion interior floors
    if (Math.hypot(x + 20, z + 22) <= 4.3) return 0.3;
    if (Math.hypot(x - 20, z + 22) <= 4.4) return 0.3;
    if (Math.hypot(x + 28, z + 6) <= 4.3) return 0.3;
    if (Math.hypot(x - 28, z + 6) <= 4.4) return 0.3;
    if (Math.hypot(x, z + 32) <= 4.4) return 0.3;
    // Plazas
    if (Math.hypot(x, z) <= 6.2) return 0.5;
    if (x >= -33 && x <= -19 && z >= 12 && z <= 24) return 0.36;
    if (Math.abs(x) <= 6 && z >= 23 && z <= 33) return 0.36;
    if (Math.hypot(x - 26, z - 36) <= 4.2) return 0.5;
    if (Math.hypot(x, z + 48) <= 4.8) return 0.5;
    if (isOnRoad(x, z)) return 0.11;
    return 0;
  };

  // Pre-allocated colors for zero GC churn in render loop
  const skyDay = new THREE.Color('#203452');
  const skySunrise = new THREE.Color('#4a2c40');
  const skySunset = new THREE.Color('#3b2338');
  const skyNight = new THREE.Color('#090d16');
  const sunWarm = new THREE.Color('#ffb86c');
  const sunNoon = new THREE.Color('#fff5e0');
  const sunCool = new THREE.Color('#64748b');

  const applyAtmosphere = (
    mode: 'auto' | 'sunrise' | 'day' | 'sunset' | 'night',
    elapsed: number
  ) => {
    let phaseAngle = (elapsed * 0.045) % (Math.PI * 2);
    let label = 'DAY';
    if (mode === 'sunrise') phaseAngle = 0.25;
    else if (mode === 'day') phaseAngle = Math.PI * 0.5;
    else if (mode === 'sunset') phaseAngle = Math.PI - 0.25;
    else if (mode === 'night') phaseAngle = Math.PI * 1.5;

    const sinA = Math.sin(phaseAngle);
    const cosA = Math.cos(phaseAngle);
    sunLight.position.set(cosA * 60, Math.max(8, sinA * 56), 24);

    if (sinA < 0.05) {
      label = 'NIGHT';
      scene.background = skyNight;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(skyNight);
      sunLight.intensity = 0.28;
      sunLight.color.copy(sunCool);
      hemiLight.intensity = 0.52;
      starMat.opacity = 0.85;
      lanternMat.emissiveIntensity = 2.0;
    } else if (sinA < 0.38) {
      label = cosA > 0 ? 'SUNRISE' : 'SUNSET';
      const targetSky = cosA > 0 ? skySunrise : skySunset;
      scene.background = targetSky;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(targetSky);
      sunLight.intensity = 0.95;
      sunLight.color.copy(sunWarm);
      hemiLight.intensity = 0.78;
      starMat.opacity = 0.3;
      lanternMat.emissiveIntensity = 1.4;
    } else {
      label = 'DAY';
      scene.background = skyDay;
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(skyDay);
      sunLight.intensity = 1.55;
      sunLight.color.copy(sunNoon);
      hemiLight.intensity = 1.05;
      starMat.opacity = 0.05;
      lanternMat.emissiveIntensity = 0.8;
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
