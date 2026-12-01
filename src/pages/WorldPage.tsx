import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Map as MapIcon,
  Settings2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { buildVoxelWorld, type ColliderBox } from '../world/buildWorld';
import { LandmarkModal } from '../world/LandmarkModal';
import { worldSound } from '../world/sound';
import {
  DISTRICT_LABELS,
  KNOWLEDGE_TOKENS,
  WORLD_LANDMARKS,
  WORLD_QUESTS,
  type KnowledgeToken,
  type WorldDistrictId,
  type WorldLandmark,
} from '../world/voxelData';

type GraphicsQuality = 'low' | 'medium' | 'high';
type SkyMode = 'auto' | 'day' | 'night';

const STORAGE_KEY = 'nimesh_voxel_world_progress_v1';

interface SavedProgress {
  visitedLandmarks: string[];
  collectedTokens: string[];
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { visitedLandmarks: [], collectedTokens: [] };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      visitedLandmarks: Array.isArray(parsed.visitedLandmarks) ? parsed.visitedLandmarks : [],
      collectedTokens: Array.isArray(parsed.collectedTokens) ? parsed.collectedTokens : [],
    };
  } catch {
    return { visitedLandmarks: [], collectedTokens: [] };
  }
}

function resolveCollision(
  x: number,
  z: number,
  y: number,
  radius: number,
  colliders: ColliderBox[]
): { x: number; z: number } {
  let nx = Math.max(-50, Math.min(50, x));
  let nz = Math.max(-50, Math.min(50, z));

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (y >= c.maxY - 0.15) continue; // Player is standing above obstacle top
    const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
    const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        // Push out along shallowest axis
        const penLeft = Math.abs(nx - c.minX);
        const penRight = Math.abs(c.maxX - nx);
        const penTop = Math.abs(nz - c.minZ);
        const penBottom = Math.abs(c.maxZ - nz);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penLeft) nx = c.minX - radius;
        else if (minPen === penRight) nx = c.maxX + radius;
        else if (minPen === penTop) nz = c.minZ - radius;
        else nz = c.maxZ + radius;
      }
    }
  }
  return { x: nx, z: nz };
}

export function WorldPage() {
  const mountRef = useRef<HTMLDivElement>(null);

  const [entered, setEntered] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [webglError, setWebglError] = useState(false);
  const [twoDMode, setTwoDMode] = useState(false);

  const [quality, setQuality] = useState<GraphicsQuality>('medium');
  const [skyMode, setSkyMode] = useState<SkyMode>('auto');
  const [soundOn, setSoundOn] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showQuests, setShowQuests] = useState(true);
  const [isTouchViewport, setIsTouchViewport] = useState(false);

  useEffect(() => {
    const syncTouch = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setIsTouchViewport(coarse || window.innerWidth < 900);
    };
    syncTouch();
    window.addEventListener('resize', syncTouch);
    return () => window.removeEventListener('resize', syncTouch);
  }, []);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModalRef.current) {
        setActiveLandmark(null);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const [saved, setSaved] = useState<SavedProgress>(loadProgress);
  const [activeLandmark, setActiveLandmark] = useState<WorldLandmark | null>(null);
  const [nearbyLandmark, setNearbyLandmark] = useState<WorldLandmark | null>(null);
  const [tokenToast, setTokenToast] = useState<KnowledgeToken | null>(null);
  const [playerPose, setPlayerPose] = useState({ x: 0, z: 6, yaw: 0 });
  const [currentDistrict, setCurrentDistrict] = useState<WorldDistrictId>('spawn');
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Refs shared with 60fps loop
  const activeModalRef = useRef<WorldLandmark | null>(null);
  activeModalRef.current = activeLandmark;
  const enteredRef = useRef(entered);
  enteredRef.current = entered;
  const skyModeRef = useRef(skyMode);
  skyModeRef.current = skyMode;
  const collectedRef = useRef<Set<string>>(new Set(saved.collectedTokens));
  collectedRef.current = new Set(saved.collectedTokens);

  const playerRef = useRef({
    x: 0,
    y: 0.5,
    z: 6,
    vy: 0,
    yaw: 0, // facing North (-Z)
    pitch: -0.06,
    grounded: true,
    stepTimer: 0,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const joystickRef = useRef({ dx: 0, dy: 0 });
  const touchLookRef = useRef<{ id: number | null; lastX: number; lastY: number }>({
    id: null,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    worldSound.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore quota errors
    }
  }, [saved]);

  useEffect(() => {
    document.title = "Nimesh's Digital World — 3D Voxel Portfolio";
    return () => {
      document.title = 'Nimesh Surve — Computer Engineering Student & Full-Stack Builder';
    };
  }, []);

  // Derive quest completion purely from real visited landmarks
  const completedQuests = useMemo(() => {
    const visited = new Set(saved.visitedLandmarks);
    const done = new Set<string>();
    WORLD_LANDMARKS.forEach((lm) => {
      if (visited.has(lm.id)) {
        const q = WORLD_QUESTS.find((item) => item.district === lm.district);
        if (q) done.add(q.id);
      }
    });
    return done;
  }, [saved.visitedLandmarks]);

  const openLandmarkModal = useCallback((lm: WorldLandmark) => {
    worldSound.playInteract();
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    setActiveLandmark(lm);
    setSaved((prev) => {
      if (prev.visitedLandmarks.includes(lm.id)) return prev;
      return {
        ...prev,
        visitedLandmarks: [...prev.visitedLandmarks, lm.id],
      };
    });
  }, []);

  const teleportToLandmark = useCallback((lm: WorldLandmark) => {
    playerRef.current.x = lm.x;
    playerRef.current.z = lm.z + 4.8;
    playerRef.current.y = 0.5;
    playerRef.current.vy = 0;
    playerRef.current.yaw = 0;
    setPlayerPose({ x: lm.x, z: lm.z + 4.8, yaw: 0 });
    openLandmarkModal(lm);
  }, [openLandmarkModal]);

  // Main Three.js Game Loop
  useEffect(() => {
    if (twoDMode) {
      setLoadingProgress(100);
      return;
    }

    const host = mountRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      setTwoDMode(true);
      setLoadingProgress(100);
      return;
    }

    setLoadingProgress(25);
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(
      quality === 'low' ? 1 : quality === 'medium' ? Math.min(1.5, window.devicePixelRatio) : Math.min(2, window.devicePixelRatio)
    );
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const world = buildVoxelWorld(quality);
    setLoadingProgress(75);

    const camera = new THREE.PerspectiveCamera(68, w / h, 0.1, 180);
    const clock = new THREE.Clock();

    // Pointer lock + drag-to-look fallback
    let draggingMouse = false;
    const onCanvasClick = () => {
      if (!enteredRef.current || activeModalRef.current) return;
      if (window.matchMedia('(pointer: fine)').matches && renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }
    };

    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === renderer.domElement);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && enteredRef.current && !activeModalRef.current) {
        draggingMouse = true;
      }
    };
    const onMouseUp = () => {
      draggingMouse = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!enteredRef.current || activeModalRef.current) return;
      if (document.pointerLockElement === renderer.domElement || draggingMouse) {
        playerRef.current.yaw -= e.movementX * 0.0024;
        playerRef.current.pitch = Math.max(
          -1.1,
          Math.min(0.9, playerRef.current.pitch - e.movementY * 0.0021)
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keysRef.current[code] = true;

      if (code === 'Escape' && activeModalRef.current) {
        setActiveLandmark(null);
        return;
      }
      if (!enteredRef.current || activeModalRef.current) return;

      if (code === 'Space' && playerRef.current.grounded) {
        playerRef.current.vy = 7.4;
        playerRef.current.grounded = false;
        worldSound.playJump();
      }

      if (code === 'KeyE') {
        const p = playerRef.current;
        let closest: WorldLandmark | null = null;
        let bestDist = Infinity;
        for (const lm of WORLD_LANDMARKS) {
          const d = Math.hypot(p.x - lm.x, p.z - lm.z);
          if (d <= lm.interactRadius && d < bestDist) {
            bestDist = d;
            closest = lm;
          }
        }
        if (closest) {
          openLandmarkModal(closest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || window.innerWidth;
      const nh = host.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    renderer.domElement.addEventListener('click', onCanvasClick);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(host);

    setLoadingProgress(100);

    let hudTick = 0;
    let rafId = 0;
    const dayColor = new THREE.Color('#8ecae6');
    const duskColor = new THREE.Color('#2b213a');
    const nightColor = new THREE.Color('#0c1220');
    const tempSky = new THREE.Color();

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      // 1. Player Movement + Ground & Collision Physics
      const p = playerRef.current;
      if (enteredRef.current && !activeModalRef.current) {
        const keys = keysRef.current;
        let forwardInput = 0;
        let strafeInput = 0;

        if (keys.KeyW || keys.ArrowUp) forwardInput += 1;
        if (keys.KeyS || keys.ArrowDown) forwardInput -= 1;
        if (keys.KeyA || keys.ArrowLeft) strafeInput -= 1;
        if (keys.KeyD || keys.ArrowRight) strafeInput += 1;

        // Add mobile virtual joystick contribution
        forwardInput -= joystickRef.current.dy;
        strafeInput += joystickRef.current.dx;

        const moveLen = Math.hypot(forwardInput, strafeInput);
        if (moveLen > 0.05) {
          const nf = forwardInput / Math.max(1, moveLen);
          const ns = strafeInput / Math.max(1, moveLen);
          const speed = 10.5 * dt;

          const forwardX = -Math.sin(p.yaw);
          const forwardZ = -Math.cos(p.yaw);
          const rightX = Math.cos(p.yaw);
          const rightZ = -Math.sin(p.yaw);

          const nextX = p.x + (forwardX * nf + rightX * ns) * speed;
          const nextZ = p.z + (forwardZ * nf + rightZ * ns) * speed;

          const resolved = resolveCollision(nextX, nextZ, p.y, 0.72, world.colliders);
          p.x = resolved.x;
          p.z = resolved.z;

          if (p.grounded) {
            p.stepTimer += dt;
            if (p.stepTimer > 0.34) {
              p.stepTimer = 0;
              worldSound.playStep();
            }
          }
        }

        // Vertical gravity & ground height check
        const groundY = world.getGroundHeight(p.x, p.z);
        p.vy -= 21 * dt;
        p.y += p.vy * dt;
        if (p.y <= groundY) {
          p.y = groundY;
          p.vy = 0;
          p.grounded = true;
        } else {
          p.grounded = false;
        }
      }

      // Apply Camera FPS orientation
      camera.position.set(p.x, p.y + 1.72, p.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = p.yaw;
      camera.rotation.x = p.pitch;

      // 2. Environmental Animations & Day/Night Cycle
      if (!reducedMotion) {
        world.textures.water.offset.x = (elapsed * 0.06) % 1;
        world.textures.water.offset.y = (elapsed * 0.03) % 1;

        world.cloudGroup.children.forEach((cloud, idx) => {
          cloud.position.x += (0.55 + (idx % 3) * 0.2) * dt;
          if (cloud.position.x > 64) cloud.position.x = -64;
        });

        world.animatedProps.forEach((prop) => {
          if (prop.speedY) prop.mesh.rotation.y += prop.speedY * dt;
          if (prop.bobAmp) prop.mesh.position.y = prop.baseY + Math.sin(elapsed * 2.1) * prop.bobAmp;
        });

        world.ambientParticles.rotation.y = elapsed * 0.025;

        // Collectible tokens spin & bob + proximity auto-collect
        world.tokenMeshes.forEach((mesh, tokenId) => {
          if (collectedRef.current.has(tokenId)) {
            mesh.visible = false;
            return;
          }
          mesh.visible = true;
          mesh.rotation.y = elapsed * 2.2;
          mesh.position.y = 1.35 + Math.sin(elapsed * 2.8 + mesh.position.x) * 0.2;

          if (enteredRef.current && Math.hypot(p.x - mesh.position.x, p.z - mesh.position.z) < 2.2) {
            collectedRef.current.add(tokenId);
            mesh.visible = false;
            worldSound.playToken();
            const tokenMeta = KNOWLEDGE_TOKENS.find((t) => t.id === tokenId);
            if (tokenMeta) {
              setTokenToast(tokenMeta);
              window.setTimeout(() => {
                setTokenToast((cur) => (cur?.id === tokenMeta.id ? null : cur));
              }, 5200);
            }
            setSaved((prev) =>
              prev.collectedTokens.includes(tokenId)
                ? prev
                : { ...prev, collectedTokens: [...prev.collectedTokens, tokenId] }
            );
          }
        });
      }

      // Sky & Sun Day/Night interpolation
      const cycleMode = skyModeRef.current;
      const sunAngle =
        cycleMode === 'day'
          ? 0.9
          : cycleMode === 'night'
            ? -0.6
            : Math.sin(elapsed * 0.045) * 1.1; // smooth slow day/night loop
      const dayFactor = THREE.MathUtils.clamp((sunAngle + 0.35) / 1.25, 0, 1);

      if (dayFactor > 0.5) {
        tempSky.lerpColors(duskColor, dayColor, (dayFactor - 0.5) * 2);
      } else {
        tempSky.lerpColors(nightColor, duskColor, dayFactor * 2);
      }
      world.scene.background = tempSky;
      if (world.scene.fog instanceof THREE.FogExp2) {
        world.scene.fog.color.copy(tempSky);
      }
      world.sunLight.intensity = 0.22 + dayFactor * 1.45;
      world.sunLight.position.set(
        Math.cos(sunAngle) * 45,
        Math.max(12, Math.sin(sunAngle) * 52 + 24),
        28
      );
      world.hemiLight.intensity = 0.35 + dayFactor * 0.65;
      world.lanternLights.forEach((l) => {
        l.intensity = 2.0 - dayFactor * 1.4;
      });

      // 3. Throttled HUD updates (~10Hz to avoid React re-render pressure)
      hudTick += dt;
      if (hudTick > 0.1) {
        hudTick = 0;
        setPlayerPose({ x: p.x, z: p.z, yaw: p.yaw });

        let nearest: WorldLandmark | null = null;
        let nearestDist = Infinity;
        for (const lm of WORLD_LANDMARKS) {
          const d = Math.hypot(p.x - lm.x, p.z - lm.z);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = lm;
          }
        }
        if (nearest) {
          setCurrentDistrict(nearest.district);
          setNearbyLandmark(nearestDist <= nearest.interactRadius ? nearest : null);
        }
      }

      renderer.render(world.scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      resizeObs.disconnect();
      world.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [quality, twoDMode, openLandmarkModal]);

  // Mobile Joystick Touch Handlers
  const handleJoystickMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.42;
    const dx = Math.max(-1, Math.min(1, (touch.clientX - cx) / maxR));
    const dy = Math.max(-1, Math.min(1, (touch.clientY - cy) / maxR));
    joystickRef.current = { dx, dy };
  };

  const handleJoystickEnd = () => {
    joystickRef.current = { dx: 0, dy: 0 };
  };

  // Mobile Touch Camera Look
  const handleTouchLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.changedTouches[0];
    if (!t) return;
    touchLookRef.current = { id: t.identifier, lastX: t.clientX, lastY: t.clientY };
  };

  const handleTouchLookMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const cur = touchLookRef.current;
    if (cur.id === null) return;
    const t = Array.from(e.changedTouches).find((item) => item.identifier === cur.id);
    if (!t) return;
    const dx = t.clientX - cur.lastX;
    const dy = t.clientY - cur.lastY;
    cur.lastX = t.clientX;
    cur.lastY = t.clientY;
    playerRef.current.yaw -= dx * 0.0055;
    playerRef.current.pitch = Math.max(-1.0, Math.min(0.85, playerRef.current.pitch - dy * 0.0045));
  };

  const handleTouchLookEnd = () => {
    touchLookRef.current.id = null;
  };

  const handleMobileJump = () => {
    if (playerRef.current.grounded) {
      playerRef.current.vy = 7.4;
      playerRef.current.grounded = false;
      worldSound.playJump();
    }
  };

  const explorationPercent = Math.round(
    ((completedQuests.size + saved.collectedTokens.length) /
      (WORLD_QUESTS.length + KNOWLEDGE_TOKENS.length)) *
      100
  );

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0B0D10] text-[#F4F1EA] select-none">
      {/* 3D Canvas Host */}
      {!twoDMode && <div ref={mountRef} className="absolute inset-0 h-full w-full" />}

      {/* Mobile Touch Camera Zone (Right half when entered) */}
      {!twoDMode && entered && !activeLandmark && (
        <div
          onTouchStart={handleTouchLookStart}
          onTouchMove={handleTouchLookMove}
          onTouchEnd={handleTouchLookEnd}
          className="absolute inset-y-0 right-0 z-10 w-1/2 lg:hidden"
        />
      )}

      {/* 2D Simplified Interactive Fallback / Overview Mode */}
      {twoDMode && (
        <div className="atelier-grid relative z-20 flex h-full w-full flex-col overflow-y-auto px-5 pb-12 pt-32 sm:px-10 sm:pt-32">
          <div className="mx-auto w-full max-w-6xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.2em] text-[#E85D2A]">
                  {webglError ? '2D FALLBACK MODE (WEBGL UNAVAILABLE)' : '2D DISTRICT EXPLORER'}
                </p>
                <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">
                  NIMESH&apos;S DIGITAL WORLD
                </h1>
              </div>
              {!webglError && (
                <button
                  type="button"
                  onClick={() => {
                    setTwoDMode(false);
                    setEntered(true);
                  }}
                  className="rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10]"
                >
                  RETURN TO 3D WORLD
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WORLD_LANDMARKS.map((lm) => {
                const visited = saved.visitedLandmarks.includes(lm.id);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => openLandmarkModal(lm)}
                    className="flex flex-col justify-between rounded-2xl border border-[#F4F1EA]/15 bg-[#14181F] p-5 text-left transition hover:border-[#E85D2A]"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span style={{ color: lm.accent }}>{lm.district.toUpperCase()}</span>
                        {visited && <span className="text-[#6ee7b7]">VISITED ✓</span>}
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold">{lm.title}</h3>
                      <p className="mt-1 text-xs text-[#F4F1EA]/70">{lm.subtitle}</p>
                    </div>
                    <span className="mt-4 font-mono text-[11px] text-[#D9A441]">
                      CLICK TO INSPECT →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Pre-Entry Control Guide & Loading Briefing */}
      {!entered && !twoDMode && (
        <div className="atelier-grid absolute inset-0 z-40 flex items-center justify-center bg-[#0B0D10]/92 p-5 backdrop-blur-lg">
          <div className="w-full max-w-2xl rounded-3xl border border-[#F4F1EA]/15 bg-[#14181F] p-6 shadow-2xl sm:p-9">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#E85D2A]">
                INTERACTIVE 3D VOXEL EXPERIENCE
              </span>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F4F1EA]/75 hover:text-[#E85D2A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                EXIT
              </Link>
            </div>

            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              NIMESH&apos;S <span className="text-[#E85D2A]">DIGITAL WORLD</span>
            </h1>
            <p className="mt-1 font-serif text-lg italic text-[#D9A441]">
              &ldquo;Explore my journey, one block at a time.&rdquo;
            </p>

            {/* Control Guide */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
                  DESKTOP CONTROLS
                </p>
                <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-[#F4F1EA]/85">
                  <li>
                    <span className="text-[#D9A441]">W A S D</span> — Move around
                  </li>
                  <li>
                    <span className="text-[#D9A441]">MOUSE / CLICK</span> — Look around
                  </li>
                  <li>
                    <span className="text-[#D9A441]">E</span> — Interact with landmarks
                  </li>
                  <li>
                    <span className="text-[#D9A441]">SPACE</span> — Jump
                  </li>
                  <li>
                    <span className="text-[#D9A441]">ESC</span> — Close panels / unlock
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                  MOBILE &amp; QUESTS
                </p>
                <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-[#F4F1EA]/85">
                  <li>• Left Virtual Joystick to walk</li>
                  <li>• Drag right screen to look</li>
                  <li>• Tap Interact prompt on arrival</li>
                  <li>• Complete 6 Quests &amp; collect 10 Tokens</li>
                </ul>
              </div>
            </div>

            {/* Loading bar */}
            <div className="mt-6">
              <div className="mb-1.5 flex justify-between font-mono text-[10px] text-[#F4F1EA]/70">
                <span>VOXEL CHUNKS &amp; TEXTURES</span>
                <span>{loadingProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B0D10]">
                <div
                  className="h-full bg-gradient-to-r from-[#E85D2A] to-[#D9A441] transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={loadingProgress < 100}
                onClick={() => setEntered(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10] transition hover:bg-[#D9A441] disabled:opacity-50"
              >
                ENTER 3D WORLD →
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setTwoDMode(true);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#F4F1EA] transition hover:border-[#D9A441]"
              >
                <MapIcon className="h-4 w-4 text-[#D9A441]" />
                2D QUICK EXPLORER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* IN-GAME HUD                                               */}
      {/* ========================================================= */}
      {entered && (
        <>
          {/* Unified Responsive Top HUD Bar */}
          <div className="pointer-events-none fixed inset-x-3 top-3 z-30 flex flex-col gap-2 sm:inset-x-4 sm:top-4 sm:flex-row sm:items-start sm:justify-between">
            {/* Action Buttons (First on Mobile, Right on Desktop) */}
            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 sm:order-2 sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowQuests((q) => !q);
                  setShowSettings(false);
                }}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/85 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#D9A441] backdrop-blur-md transition hover:border-[#E85D2A] sm:px-3.5 sm:py-2 sm:text-[11px]"
              >
                QUESTS {completedQuests.size}/{WORLD_QUESTS.length}
              </button>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setTwoDMode((m) => !m)}
                  title="Toggle 2D District Map"
                  className="flex h-8 items-center gap-1.5 rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/85 px-2.5 font-mono text-[10px] backdrop-blur-md transition hover:border-[#E85D2A] sm:h-9 sm:px-3 sm:text-[11px]"
                >
                  <MapIcon className="h-3.5 w-3.5 text-[#D9A441]" />
                  <span className="hidden sm:inline">{twoDMode ? '3D' : 'MAP'}</span>
                </button>

                <button
                  type="button"
                  aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
                  onClick={() => setSoundOn((s) => !s)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/85 backdrop-blur-md transition hover:border-[#E85D2A] sm:h-9 sm:w-9"
                >
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#D9A441] sm:h-4 sm:w-4" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#F4F1EA]/50 sm:h-4 sm:w-4" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Graphics & Sky Settings"
                  onClick={() => {
                    setShowSettings((s) => !s);
                    setShowQuests(false);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10]/85 backdrop-blur-md transition hover:border-[#E85D2A] sm:h-9 sm:w-9"
                >
                  <Settings2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>

                <Link
                  to="/"
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#E85D2A] px-3 font-mono text-[10px] font-semibold text-[#0B0D10] transition hover:bg-[#D9A441] sm:h-9 sm:px-3.5 sm:text-[11px]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  PORTFOLIO
                </Link>
              </div>
            </div>

            {/* Location & Live Minimap (Second on Mobile, Left on Desktop) */}
            <div className="flex items-start gap-3 sm:order-1">
              {!twoDMode && (
                <div className="pointer-events-auto relative hidden h-28 w-28 overflow-hidden rounded-2xl border border-[#F4F1EA]/20 bg-[#0B0D10]/85 p-1 shadow-xl backdrop-blur-md sm:block">
                  <svg viewBox="-56 -56 112 112" className="h-full w-full">
                    <line x1="0" y1="-50" x2="0" y2="32" stroke="rgba(244,241,234,0.18)" strokeWidth="3" />
                    <line x1="-28" y1="-22" x2="28" y2="-22" stroke="rgba(244,241,234,0.18)" strokeWidth="3" />
                    <line x1="-28" y1="18" x2="28" y2="18" stroke="rgba(244,241,234,0.18)" strokeWidth="3" />
                    <line x1="-48" y1="-14" x2="48" y2="-14" stroke="rgba(56,189,248,0.4)" strokeWidth="4" />

                    {WORLD_LANDMARKS.map((lm) => (
                      <circle
                        key={lm.id}
                        cx={lm.x}
                        cy={lm.z}
                        r={saved.visitedLandmarks.includes(lm.id) ? 3.2 : 2.5}
                        fill={saved.visitedLandmarks.includes(lm.id) ? '#6ee7b7' : lm.accent}
                      />
                    ))}

                    <g
                      transform={`translate(${playerPose.x.toFixed(1)}, ${playerPose.z.toFixed(
                        1
                      )}) rotate(${((-playerPose.yaw * 180) / Math.PI).toFixed(0)})`}
                    >
                      <polygon points="0,-6 4,4 0,2 -4,4" fill="#FFFFFF" />
                    </g>
                  </svg>
                </div>
              )}

              <div className="pointer-events-auto rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10]/82 px-3.5 py-2 backdrop-blur-md sm:px-4 sm:py-2.5">
                <p className="font-mono text-[9px] font-semibold tracking-[0.2em] text-[#E85D2A]">
                  LOCATION
                </p>
                <p className="font-display text-base font-bold leading-tight sm:text-lg">
                  {DISTRICT_LABELS[currentDistrict]}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#F4F1EA]/65">
                  Progress {explorationPercent}% · Tokens {saved.collectedTokens.length}/
                  {KNOWLEDGE_TOKENS.length}
                </p>
              </div>
            </div>
          </div>

          {/* Quests Checklist Panel */}
          {showQuests && !twoDMode && (
            <div className="fixed right-4 top-16 z-30 hidden w-72 rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10]/82 p-4 backdrop-blur-md md:block">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                <span>EXPLORATION QUESTS</span>
                <span>
                  {completedQuests.size}/{WORLD_QUESTS.length}
                </span>
              </div>
              <ul className="space-y-2 text-xs">
                {WORLD_QUESTS.map((q) => {
                  const done = completedQuests.has(q.id);
                  const target = WORLD_LANDMARKS.find((lm) => lm.district === q.district);
                  return (
                    <li key={q.id}>
                      <button
                        type="button"
                        onClick={() => target && teleportToLandmark(target)}
                        className="flex w-full items-start gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-[#F4F1EA]/8"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            done ? 'text-[#6ee7b7]' : 'text-[#F4F1EA]/30'
                          }`}
                        />
                        <div>
                          <p className={`font-medium ${done ? 'line-through opacity-60' : ''}`}>
                            {q.code}: {q.title}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Settings Popover */}
          {showSettings && (
            <div className="fixed right-4 top-16 z-40 w-64 rounded-2xl border border-[#F4F1EA]/20 bg-[#14181F] p-4 shadow-2xl">
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
                WORLD SETTINGS
              </p>

              <div className="mt-3">
                <p className="font-mono text-[10px] text-[#F4F1EA]/65">GRAPHICS QUALITY</p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`rounded-lg py-1.5 font-mono text-[10px] uppercase ${
                        quality === q
                          ? 'bg-[#E85D2A] font-semibold text-[#0B0D10]'
                          : 'bg-[#0B0D10] text-[#F4F1EA]/75'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <p className="font-mono text-[10px] text-[#F4F1EA]/65">DAY / NIGHT CYCLE</p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(['auto', 'day', 'night'] as SkyMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSkyMode(mode)}
                      className={`rounded-lg py-1.5 font-mono text-[10px] uppercase ${
                        skyMode === mode
                          ? 'bg-[#D9A441] font-semibold text-[#0B0D10]'
                          : 'bg-[#0B0D10] text-[#F4F1EA]/75'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Center Crosshair (Desktop when active) */}
          {!twoDMode && !activeLandmark && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
            >
              <div className="h-2 w-2 rounded-full border border-[#F4F1EA]/80 bg-[#E85D2A]/80" />
            </div>
          )}

          {/* Desktop Pointer-Lock Hint */}
          {!twoDMode && !activeLandmark && !isPointerLocked && (
            <div className="pointer-events-none fixed bottom-20 left-1/2 z-20 hidden -translate-x-1/2 rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10]/75 px-4 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F4F1EA]/70 lg:block">
              CLICK WORLD TO LOCK MOUSE LOOK (OR DRAG) · WASD MOVE · SPACE JUMP · E INTERACT
            </div>
          )}

          {/* Contextual Interaction Prompt */}
          {!twoDMode && nearbyLandmark && !activeLandmark && (
            <div
              className={`fixed left-1/2 z-30 -translate-x-1/2 ${
                isTouchViewport ? 'bottom-32' : 'bottom-6'
              }`}
            >
              <button
                type="button"
                onClick={() => openLandmarkModal(nearbyLandmark)}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-[#D9A441] bg-[#0B0D10]/92 px-5 py-2.5 font-mono text-xs font-semibold tracking-[0.1em] text-[#F4F1EA] shadow-2xl transition hover:bg-[#E85D2A] hover:text-[#0B0D10] sm:px-6 sm:py-3"
              >
                <Compass className="h-4 w-4 shrink-0 text-[#E85D2A]" />
                {isTouchViewport
                  ? nearbyLandmark.prompt.replace('Press E to ', 'Tap to ')
                  : nearbyLandmark.prompt}
              </button>
            </div>
          )}

          {/* Knowledge Token Discovery Toast */}
          {tokenToast && (
            <div className="fixed left-1/2 top-20 z-40 w-[90%] max-w-md -translate-x-1/2 rounded-2xl border border-[#D9A441] bg-[#0B0D10]/95 p-4 shadow-2xl backdrop-blur-md">
              <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                <Sparkles className="h-3.5 w-3.5 text-[#E85D2A]" />
                KNOWLEDGE TOKEN DISCOVERED ({saved.collectedTokens.length}/{KNOWLEDGE_TOKENS.length})
              </div>
              <p className="mt-1 font-display text-lg font-bold text-[#F4F1EA]">
                {tokenToast.title}
              </p>
              <p className="mt-0.5 text-xs text-[#F4F1EA]/80">{tokenToast.fact}</p>
            </div>
          )}

          {/* Mobile Virtual Joystick & Jump Controls */}
          {!twoDMode && !activeLandmark && isTouchViewport && (
            <div className="fixed inset-x-4 bottom-5 z-20 flex items-end justify-between lg:hidden">
              {/* Left Virtual Joystick */}
              <div
                onTouchStart={handleJoystickMove}
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
                aria-label="Virtual movement joystick"
                className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F4F1EA]/25 bg-[#0B0D10]/65 backdrop-blur-md"
              >
                <div className="h-9 w-9 rounded-full bg-[#E85D2A]/85 shadow-lg" />
              </div>

              {/* Right Jump Button */}
              <button
                type="button"
                onClick={handleMobileJump}
                className="flex h-14 w-20 items-center justify-center rounded-full border border-[#F4F1EA]/25 bg-[#0B0D10]/75 font-mono text-xs font-semibold text-[#F4F1EA] backdrop-blur-md active:bg-[#E85D2A]"
              >
                JUMP
              </button>
            </div>
          )}
        </>
      )}

      {/* Landmark Information Modal */}
      {activeLandmark && (
        <LandmarkModal landmark={activeLandmark} onClose={() => setActiveLandmark(null)} />
      )}
    </div>
  );
}
