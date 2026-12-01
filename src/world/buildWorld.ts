import * as THREE from 'three';
import { PROFILE } from '../data/profile';
import { createVoxelTextures, type VoxelTextureSet } from './textures';
import { KNOWLEDGE_TOKENS, WORLD_LANDMARKS } from './voxelData';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface BuiltVoxelWorld {
  scene: THREE.Scene;
  textures: VoxelTextureSet;
  colliders: ColliderBox[];
  waterMesh: THREE.Mesh;
  cloudGroup: THREE.Group;
  animatedProps: { mesh: THREE.Object3D; speedY?: number; bobAmp?: number; baseY: number }[];
  tokenMeshes: Map<string, THREE.Mesh>;
  lanternLights: THREE.PointLight[];
  ambientParticles: THREE.Points;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  getGroundHeight: (x: number, z: number) => number;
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

  ctx.fillStyle = 'rgba(11, 13, 16, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 96, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 30px "Space Grotesk", system-ui, sans-serif';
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
  ctx.fillText('SPAWN VILLAGE // DIGITAL WORLD', 320, 64);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText('NIMESH SURVE', 320, 134);

  ctx.fillStyle = '#E85D2A';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Welcome to my digital world.', 320, 192);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '16px monospace';
  ctx.fillText('Computer Engineering Student | Developer | AI Enthusiast', 320, 238);

  ctx.fillStyle = '#D9A441';
  ctx.font = '16px monospace';
  ctx.fillText('Follow sandstone roads · Press [E] near landmarks', 320, 282);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function isOnRoad(x: number, z: number): boolean {
  // Main North-South Avenue (Contact Portal -> Spawn -> Achievement Hall)
  if (Math.abs(x) <= 2.2 && z >= -48 && z <= 30) return true;
  // Project City East-West Boulevard (z = -22 and z = -14.. -6)
  if (Math.abs(z + 22) <= 2 && Math.abs(x) <= 22) return true;
  if (Math.abs(z + 10) <= 1.8 && Math.abs(x) <= 28) return true;
  // South District Roads to Campus, Skill Forge & Career Portal
  if (Math.abs(z - 16) <= 1.8 && Math.abs(x) <= 26) return true;
  if (Math.abs(x - 24) <= 1.8 && z >= 14 && z <= 34) return true;
  if (Math.abs(x + 26) <= 1.8 && z >= -6 && z <= 20) return true;
  // Spawn central plaza
  if (Math.hypot(x, z) <= 6.2) return true;
  return false;
}

function isRiver(x: number, z: number): boolean {
  // Scenic stream crossing z ~ -14 with bridge at x in [-2.6, 2.6] and [-27.5, -24.5]
  const riverZ = -14 + Math.sin(x * 0.14) * 1.4;
  return Math.abs(z - riverZ) < 2.2 && Math.abs(x) < 48;
}

function isOnBridge(x: number, z: number): boolean {
  const onCenterBridge = Math.abs(x) <= 2.5 && z >= -17 && z <= -11;
  const onWestBridge = Math.abs(x + 26) <= 2.2 && z >= -17 && z <= -11;
  const onEastBridge = Math.abs(x - 28) <= 2.2 && z >= -17 && z <= -11;
  return onCenterBridge || onWestBridge || onEastBridge;
}

export function buildVoxelWorld(quality: 'low' | 'medium' | 'high'): BuiltVoxelWorld {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#131b2e');
  scene.fog = new THREE.FogExp2('#131b2e', quality === 'low' ? 0.012 : 0.0085);

  const textures = createVoxelTextures();
  const colliders: ColliderBox[] = [];
  const animatedProps: BuiltVoxelWorld['animatedProps'] = [];
  const tokenMeshes = new Map<string, THREE.Mesh>();
  const lanternLights: THREE.PointLight[] = [];
  const disposables: { dispose: () => void }[] = [];

  // Lighting for Day/Night cycle
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x2f3b2c, 0.9);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.55);
  sunLight.position.set(34, 48, 28);
  sunLight.castShadow = quality !== 'low';
  if (sunLight.castShadow) {
    const mapSize = quality === 'high' ? 2048 : 1024;
    sunLight.shadow.mapSize.set(mapSize, mapSize);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.camera.left = -58;
    sunLight.shadow.camera.right = 58;
    sunLight.shadow.camera.top = 58;
    sunLight.shadow.camera.bottom = -58;
    sunLight.shadow.bias = -0.0008;
  }
  scene.add(sunLight);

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
  const serverMat = makeMat(textures.server, { emissive: new THREE.Color('#0f172a'), emissiveIntensity: 0.4 });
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

  // 1. Base Voxel Ground Platform + River Basin + Perimeter Hills
  // Large fast base slab + tiled surface voxels for roads & riverbanks
  addBox(grassMat, 0, -1, 0, 118, 2, 118, false);

  for (let x = -54; x <= 54; x += 2) {
    for (let z = -54; z <= 54; z += 2) {
      if (isOnBridge(x, z)) continue;
      if (isOnRoad(x, z)) {
        addBox(pathMat, x, 0.04, z, 2, 0.14, 2, false);
      } else if (Math.abs(x) > 49 || Math.abs(z) > 49) {
        // Outer voxel hills framing the playable world boundary
        const h = 1.5 + ((Math.abs(x * 7 + z * 13) % 4) * 0.8);
        addBox(grassMat, x, h * 0.5, z, 2, h, 2, true);
      }
    }
  }

  // Bridges over the river
  [-26, 0, 28].forEach((bx) => {
    addBox(woodMat, bx, 0.35, -14, 4.4, 0.3, 7, false);
    addBox(woodMat, bx - 2.0, 0.9, -14, 0.3, 0.8, 7, true);
    addBox(woodMat, bx + 2.0, 0.9, -14, 0.3, 0.8, 7, true);
  });

  // Animated Water Stream
  const waterGeo = new THREE.PlaneGeometry(100, 7.5, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.water,
    transparent: true,
    opacity: 0.82,
    roughness: 0.2,
    metalness: 0.15,
  });
  disposables.push(waterGeo, waterMat);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -0.05, -14);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  // Decorative Trees & Street Lanterns
  const treeCoords: [number, number][] = [
    [-11, 8], [-12, -2], [11, 8], [12, -2],
    [-36, -18], [-38, 6], [36, -18], [38, 6],
    [-38, 28], [-14, 34], [14, 36], [36, 28],
    [-10, -40], [10, -40], [-36, -34], [36, -34],
  ];
  treeCoords.forEach(([tx, tz], i) => {
    const trunkH = 3 + (i % 2);
    addBox(woodMat, tx, trunkH * 0.5, tz, 1, trunkH, 1, true);
    addBox(leavesMat, tx, trunkH + 1, tz, 3.2, 2.2, 3.2, false);
    addBox(leavesMat, tx, trunkH + 2.4, tz, 2, 1.4, 2, false);
  });

  const lanternCoords: [number, number][] = [
    [-3.2, -5], [3.2, -5], [-3.2, -22], [3.2, -22],
    [-3.2, 15], [3.2, 15], [-16, 14], [16, 14],
    [-3.2, -42], [3.2, -42],
  ];
  lanternCoords.forEach(([lx, lz], idx) => {
    addBox(obsidianMat, lx, 1.5, lz, 0.35, 3, 0.35, true);
    addBox(lanternMat, lx, 3.2, lz, 0.6, 0.6, 0.6, false);
    if (quality !== 'low' && idx % 2 === 0) {
      const pl = new THREE.PointLight('#ff9f43', 1.4, 14, 1.8);
      pl.position.set(lx, 3.4, lz);
      scene.add(pl);
      lanternLights.push(pl);
    }
  });

  // =========================================================
  // LOCATION 1 — SPAWN VILLAGE (0, 0)
  // =========================================================
  addBox(stoneMat, 0, 0.25, 0, 12, 0.5, 12, false);
  // Welcome Billboard Monument at z = -4.5 facing South (+Z)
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
  // LOCATION 2 — PROJECT CITY (5 Distinct Buildings)
  // =========================================================
  // 2A: AEGIS — Sustainable Enviro Tower (-20, -22)
  addBox(stoneMat, -20, 0.4, -22, 8, 0.8, 8, true);
  addBox(emeraldMat, -20, 3.8, -22, 5.6, 6.2, 5.6, true);
  addBox(leavesMat, -20, 7.2, -22, 6.6, 1.0, 6.6, false);
  addBox(emeraldMat, -20, 9.2, -22, 3.6, 3.2, 3.6, false);
  const aegisGlobeGeo = new THREE.IcosahedronGeometry(1.3, 1);
  const aegisGlobeMat = new THREE.MeshStandardMaterial({
    color: '#2dd4bf',
    emissive: '#10b981',
    emissiveIntensity: 0.45,
    wireframe: true,
  });
  disposables.push(aegisGlobeGeo, aegisGlobeMat);
  const aegisGlobe = new THREE.Mesh(aegisGlobeGeo, aegisGlobeMat);
  aegisGlobe.position.set(-20, 12.3, -22);
  scene.add(aegisGlobe);
  animatedProps.push({ mesh: aegisGlobe, speedY: 0.9, bobAmp: 0.25, baseY: 12.3 });

  // 2B: ASCENDR — AI Career Intelligence Lab (20, -22)
  addBox(obsidianMat, 20, 0.4, -22, 8.5, 0.8, 8.5, true);
  addBox(obsidianMat, 20, 3.2, -22, 6.2, 4.8, 6.2, true);
  addBox(brassMat, 17.2, 6.4, -22, 1.2, 2.6, 1.2, false);
  addBox(brassMat, 22.8, 6.4, -22, 1.2, 2.6, 1.2, false);
  const ascendrCoreGeo = new THREE.OctahedronGeometry(1.25, 0);
  const ascendrCoreMat = new THREE.MeshStandardMaterial({
    color: '#d9a441',
    emissive: '#e85d2a',
    emissiveIntensity: 0.65,
  });
  disposables.push(ascendrCoreGeo, ascendrCoreMat);
  const ascendrCore = new THREE.Mesh(ascendrCoreGeo, ascendrCoreMat);
  ascendrCore.position.set(20, 7.8, -22);
  scene.add(ascendrCore);
  animatedProps.push({ mesh: ascendrCore, speedY: 1.2, bobAmp: 0.3, baseY: 7.8 });

  // 2C: WRITEUP PRO — Academic Tech Campus (-28, -6)
  addBox(pathMat, -28, 0.4, -6, 8.4, 0.8, 7.6, true);
  addBox(terracottaMat, -28, 2.8, -6, 6.8, 4.2, 6.0, true);
  addBox(pathMat, -28, 5.4, -6, 7.4, 1.0, 6.6, false);
  addBox(obsidianMat, -28, 7.5, -6, 1.6, 3.4, 1.6, false);

  // 2D: AGENTIC PLACEMENT — Command Center (28, -6)
  addBox(stoneMat, 28, 0.4, -6, 8.2, 0.8, 8.2, true);
  addBox(serverMat, 28, 3.0, -6, 6.4, 4.6, 6.4, true);
  addBox(terracottaMat, 28, 5.7, -6, 5.2, 0.8, 5.2, false);
  const dishGeo = new THREE.ConeGeometry(1.4, 1.2, 6);
  const dishMat = new THREE.MeshStandardMaterial({ color: '#e85d2a', wireframe: true });
  disposables.push(dishGeo, dishMat);
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.position.set(28, 7.4, -6);
  dish.rotation.x = Math.PI;
  scene.add(dish);
  animatedProps.push({ mesh: dish, speedY: 1.4, baseY: 7.4 });

  // 2E: MUMBAIR — Environmental Observatory (0, -32)
  addBox(stoneMat, 0, 0.4, -32, 8.5, 0.8, 8.5, true);
  addBox(stoneMat, 0, 2.8, -32, 6.0, 4.2, 6.0, true);
  addBox(emeraldMat, 0, 5.8, -32, 4.2, 2.0, 4.2, false);
  addBox(brassMat, 0, 7.6, -32, 0.5, 2.2, 0.5, false);

  // =========================================================
  // LOCATION 3 — THE SKILL FORGE (26, 16)
  // =========================================================
  addBox(obsidianMat, 26, 0.35, 16, 10, 0.7, 9, false);
  // Server racks, workbenches, and anvil/processor
  addBox(serverMat, 22.5, 2.1, 13.5, 1.6, 3.0, 1.4, true);
  addBox(serverMat, 29.5, 2.1, 13.5, 1.6, 3.0, 1.4, true);
  addBox(woodMat, 26, 1.2, 16, 3.2, 1.1, 1.8, true);
  addBox(brassMat, 26, 2.0, 16, 1.4, 0.5, 1.0, false);
  addBox(obsidianMat, 23, 2.0, 18.5, 1.2, 2.4, 1.2, true);
  addBox(obsidianMat, 29, 2.0, 18.5, 1.2, 2.4, 1.2, true);

  // =========================================================
  // LOCATION 4 — ACADEMIC CAMPUS (-26, 18)
  // =========================================================
  addBox(pathMat, -26, 0.35, 18, 13, 0.7, 11, false);
  // 3 Distinct Academic Wings: XIE, Ruparel, Antonio da Silva
  addBox(terracottaMat, -26, 3.2, 14, 7.2, 5.0, 3.2, true); // XIE Main Hall
  addBox(brassMat, -26, 6.2, 14, 2.2, 1.4, 2.2, false);
  addBox(stoneMat, -31, 2.3, 19, 3.0, 3.4, 4.2, true); // DG Ruparel Library
  addBox(woodMat, -21, 2.2, 19, 3.0, 3.2, 4.2, true); // Antonio da Silva Clocktower

  // =========================================================
  // LOCATION 5 — ACHIEVEMENT HALL (0, 28)
  // =========================================================
  addBox(pathMat, 0, 0.35, 28, 12, 0.7, 9, false);
  // Colonnade pillars + brass trophy pedestals
  [-4.5, 4.5].forEach((px) => {
    [24.5, 31.5].forEach((pz) => {
      addBox(stoneMat, px, 2.8, pz, 1.0, 4.6, 1.0, true);
    });
  });
  addBox(brassMat, 0, 5.4, 28, 10.6, 0.8, 8.2, false);
  addBox(obsidianMat, -2.2, 1.2, 28, 1.3, 1.2, 1.3, true);
  addBox(brassMat, -2.2, 2.2, 28, 0.7, 0.9, 0.7, false);
  addBox(obsidianMat, 2.2, 1.2, 28, 1.3, 1.2, 1.3, true);
  addBox(brassMat, 2.2, 2.2, 28, 0.7, 0.9, 0.7, false);

  // =========================================================
  // LOCATION 6 — CAREER PORTAL (24, 34)
  // =========================================================
  addBox(obsidianMat, 24, 0.4, 34, 7, 0.8, 7, false);
  const careerRingGeo = new THREE.TorusGeometry(2.6, 0.28, 12, 28);
  const careerRingMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.75,
  });
  disposables.push(careerRingGeo, careerRingMat);
  const careerRing = new THREE.Mesh(careerRingGeo, careerRingMat);
  careerRing.position.set(24, 3.8, 34);
  scene.add(careerRing);
  animatedProps.push({ mesh: careerRing, speedY: 0.9, baseY: 3.8 });

  // =========================================================
  // LOCATION 7 — CONTACT PORTAL (0, -48)
  // =========================================================
  addBox(obsidianMat, 0, 0.4, -48, 8.5, 0.8, 7.5, false);
  addBox(obsidianMat, -2.8, 3.4, -48, 1.2, 5.8, 1.2, true);
  addBox(obsidianMat, 2.8, 3.4, -48, 1.2, 5.8, 1.2, true);
  addBox(terracottaMat, 0, 6.4, -48, 7.2, 1.0, 1.4, false);
  const contactPortalGeo = new THREE.PlaneGeometry(4.4, 5.0);
  const contactPortalMat = new THREE.MeshBasicMaterial({
    color: '#e85d2a',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  disposables.push(contactPortalGeo, contactPortalMat);
  const contactPortalPlane = new THREE.Mesh(contactPortalGeo, contactPortalMat);
  contactPortalPlane.position.set(0, 3.3, -48);
  scene.add(contactPortalPlane);

  // Flush all batched voxel pools into high-performance InstancedMeshes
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

  // Floating 3D Landmark Nameplate Sprites
  WORLD_LANDMARKS.forEach((lm) => {
    const label = lm.title.split('//')[0].trim();
    const sprite = makeNameplateSprite(label, lm.accent);
    const heightMap: Record<string, number> = {
      'spawn-plaza': 7.5,
      'proj-aegis': 14.5,
      'proj-ascendr': 10.6,
      'proj-writeuppro': 10.4,
      'proj-placement': 9.8,
      'proj-mumbair': 10.0,
      'skill-forge': 5.6,
      'academic-campus': 8.8,
      'achievement-hall': 7.6,
      'career-portal': 8.0,
      'contact-portal': 8.4,
    };
    sprite.position.set(lm.x, heightMap[lm.id] ?? 7.5, lm.z);
    scene.add(sprite);
    disposables.push(sprite.material, sprite.material.map!);
  });

  // Collectible Knowledge Tokens (10 glowing diamonds)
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
    mesh.position.set(tok.x, 1.35, tok.z);
    scene.add(mesh);
    tokenMeshes.set(tok.id, mesh);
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

  // Ambient Floating Fireflies / Particles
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
    if (Math.hypot(x, z) <= 6.2) return 0.5;
    if (isOnRoad(x, z)) return 0.11;
    return 0;
  };

  return {
    scene,
    textures,
    colliders,
    waterMesh,
    cloudGroup,
    animatedProps,
    tokenMeshes,
    lanternLights,
    ambientParticles,
    sunLight,
    hemiLight,
    getGroundHeight,
    dispose: () => {
      textures.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
