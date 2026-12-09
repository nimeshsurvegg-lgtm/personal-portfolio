import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Eye,
  Flag,
  HelpCircle,
  Map as MapIcon,
  MessageSquare,
  Music,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { buildVoxelWorld, type ColliderBox } from '../world/buildWorld';
import { LandmarkModal } from '../world/LandmarkModal';
import { createVoxelPlayerAvatar, updateVoxelPlayerAvatar } from '../world/playerAvatar';
import { worldSound } from '../world/sound';
import {
  DISTRICT_LABELS,
  HIDDEN_DISCOVERIES,
  KNOWLEDGE_TOKENS,
  UNIVERSE_WELCOME,
  WORLD_ACHIEVEMENTS,
  WORLD_CHECKPOINTS,
  WORLD_LANDMARKS,
  WORLD_NPCS,
  WORLD_QUESTS,
  type WorldAchievement,
  type WorldDistrictId,
  type WorldLandmark,
  type WorldNpc,
} from '../world/voxelData';

type GraphicsQuality = 'low' | 'medium' | 'high';
type SkyMode = 'auto' | 'sunrise' | 'day' | 'sunset' | 'night';
type CameraMode = 'third' | 'first';
type GamePhase = 'title' | 'swoop' | 'playing';

const STORAGE_KEY = 'nimesh_phone_world_progress_v1';

interface SavedProgress {
  hasSave: boolean;
  pos: { x: number; y: number; z: number; yaw: number };
  lastCheckpointId: string;
  visitedLandmarks: string[];
  collectedTokens: string[];
  unlockedDiscoveries: string[];
  metNpcs: string[];
  achievements: string[];
  skillChallengeDone: boolean;
  openedLinks: string[];
}

const DEFAULT_SPAWN = { x: 0, y: 0.55, z: 33, yaw: Math.PI };

function defaultProgress(): SavedProgress {
  return {
    hasSave: false,
    pos: { ...DEFAULT_SPAWN },
    lastCheckpointId: 'cp-spawn',
    visitedLandmarks: [],
    collectedTokens: [],
    unlockedDiscoveries: [],
    metNpcs: [],
    achievements: [],
    skillChallengeDone: false,
    openedLinks: [],
  };
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      hasSave: Boolean(parsed.hasSave),
      pos: parsed.pos && typeof parsed.pos.x === 'number' ? parsed.pos : { ...DEFAULT_SPAWN },
      lastCheckpointId:
        typeof parsed.lastCheckpointId === 'string' ? parsed.lastCheckpointId : 'cp-spawn',
      visitedLandmarks: Array.isArray(parsed.visitedLandmarks) ? parsed.visitedLandmarks : [],
      collectedTokens: Array.isArray(parsed.collectedTokens) ? parsed.collectedTokens : [],
      unlockedDiscoveries: Array.isArray(parsed.unlockedDiscoveries)
        ? parsed.unlockedDiscoveries
        : [],
      metNpcs: Array.isArray(parsed.metNpcs) ? parsed.metNpcs : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      skillChallengeDone: Boolean(parsed.skillChallengeDone),
      openedLinks: Array.isArray(parsed.openedLinks) ? parsed.openedLinks : [],
    };
  } catch {
    return defaultProgress();
  }
}

function resolveCollision(
  x: number,
  z: number,
  y: number,
  radius: number,
  colliders: ColliderBox[]
): { x: number; z: number } {
  let nx = Math.max(-28, Math.min(28, x));
  let nz = Math.max(-39, Math.min(39, z));

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (y >= c.maxY - 0.15) continue;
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

function yawToCompass(yaw: number): { cardinal: string; deg: number } {
  // yaw = PI looks North (-Z), yaw = 0 looks South (+Z)
  const degRaw = (((Math.PI - yaw) * 180) / Math.PI) % 360;
  const deg = (degRaw + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(deg / 45) % 8;
  return { cardinal: dirs[idx], deg: Math.round(deg) };
}

export function WorldPage() {
  const mountRef = useRef<HTMLDivElement>(null);

  const initialSave = useMemo(() => loadProgress(), []);

  const [gamePhase, setGamePhase] = useState<GamePhase>('title');
  const [loadPercent, setLoadPercent] = useState(12);
  const [loadLabel, setLoadLabel] = useState('Starting Nimesh Phone OS...');
  const [webglError, setWebglError] = useState(false);
  const [twoDMode, setTwoDMode] = useState(false);

  const [quality, setQuality] = useState<GraphicsQuality>('medium');
  const [skyMode, setSkyMode] = useState<SkyMode>('auto');
  const [skyStatusLabel, setSkyStatusLabel] = useState('DAY');
  const [cameraMode, setCameraMode] = useState<CameraMode>('third');
  const [sfxOn, setSfxOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [sfxVol, setSfxVol] = useState(70);
  const [musicVol, setMusicVol] = useState(38);

  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [subOverlay, setSubOverlay] = useState<
    'none' | 'controls' | 'settings' | 'credits' | 'achievements' | 'atlas'
  >('none');
  const [showQuests, setShowQuests] = useState(true);
  const [trackedQuestId, setTrackedQuestId] = useState('q1');
  const previousCompletedQuestsRef = useRef<string[] | null>(null);
  const [isTouchViewport, setIsTouchViewport] = useState(false);
  const [mobileSprint, setMobileSprint] = useState(false);

  // Progression state
  const [hasSave, setHasSave] = useState(initialSave.hasSave);
  const [visitedLandmarks, setVisitedLandmarks] = useState<string[]>(initialSave.visitedLandmarks);
  const [collectedTokens, setCollectedTokens] = useState<string[]>(initialSave.collectedTokens);
  const [unlockedDiscoveries, setUnlockedDiscoveries] = useState<string[]>(
    initialSave.unlockedDiscoveries
  );
  const [metNpcs, setMetNpcs] = useState<string[]>(initialSave.metNpcs);
  const [achievements, setAchievements] = useState<string[]>(initialSave.achievements);
  const [lastCheckpointId, setLastCheckpointId] = useState<string>(initialSave.lastCheckpointId);
  const [skillChallengeDone, setSkillChallengeDone] = useState<boolean>(
    initialSave.skillChallengeDone
  );
  const [openedLinks, setOpenedLinks] = useState<string[]>(initialSave.openedLinks);

  // Active UI prompts / panels
  const [nearbyLandmark, setNearbyLandmark] = useState<WorldLandmark | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<WorldNpc | null>(null);
  const [activeLandmark, setActiveLandmark] = useState<WorldLandmark | null>(null);
  const [npcDialogue, setNpcDialogue] = useState<{ npc: WorldNpc; lineIndex: number } | null>(null);
  const [bannerToast, setBannerToast] = useState<{
    tag: string;
    title: string;
    body: string;
  } | null>(null);

  // Player live transform & HUD telemetry
  const playerRef = useRef({
    x: initialSave.pos.x,
    y: initialSave.pos.y,
    z: initialSave.pos.z,
    vy: 0,
    yaw: initialSave.pos.yaw,
    pitch: -0.22,
    grounded: true,
    sprinting: false,
  });
  const [playerHud, setPlayerHud] = useState({
    x: initialSave.pos.x,
    z: initialSave.pos.z,
    yaw: initialSave.pos.yaw,
    district: 'spawn' as WorldDistrictId,
  });

  // Refs synced to frame loop
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;
  const pauseRef = useRef(pauseMenuOpen);
  pauseRef.current = pauseMenuOpen;
  const activeModalRef = useRef(activeLandmark);
  activeModalRef.current = activeLandmark;
  const npcDialogueRef = useRef(npcDialogue);
  npcDialogueRef.current = npcDialogue;
  const nearbyLandmarkRef = useRef(nearbyLandmark);
  nearbyLandmarkRef.current = nearbyLandmark;
  const nearbyNpcRef = useRef(nearbyNpc);
  nearbyNpcRef.current = nearbyNpc;
  const skyModeRef = useRef(skyMode);
  skyModeRef.current = skyMode;
  const cameraModeRef = useRef(cameraMode);
  cameraModeRef.current = cameraMode;
  const collectedTokensRef = useRef(new Set(collectedTokens));
  collectedTokensRef.current = new Set(collectedTokens);
  const unlockedDiscoveriesRef = useRef(new Set(unlockedDiscoveries));
  unlockedDiscoveriesRef.current = new Set(unlockedDiscoveries);
  const lastCheckpointRef = useRef(lastCheckpointId);
  lastCheckpointRef.current = lastCheckpointId;
  const swoopRef = useRef<{ active: boolean; elapsed: number; startPos: THREE.Vector3 }>({
    active: false,
    elapsed: 0,
    startPos: new THREE.Vector3(36, 22, 36),
  });

  // Control refs
  const keysRef = useRef<Record<string, boolean>>({});
  const joystickRef = useRef({ dx: 0, dz: 0, active: false });
  const touchLookRef = useRef<{ active: boolean; id: number; lastX: number; lastY: number }>({
    active: false,
    id: -1,
    lastX: 0,
    lastY: 0,
  });
  const mobileSprintRef = useRef(mobileSprint);
  mobileSprintRef.current = mobileSprint;

  useEffect(() => {
    const syncTouch = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setIsTouchViewport(window.innerWidth < 768 || (coarse && window.innerWidth < 860));
    };
    syncTouch();
    window.addEventListener('resize', syncTouch);
    return () => window.removeEventListener('resize', syncTouch);
  }, []);

  // Sync audio state
  useEffect(() => {
    worldSound.sfxEnabled = sfxOn;
    worldSound.musicEnabled = musicOn;
    worldSound.sfxVolume = sfxVol / 100;
    worldSound.musicVolume = musicVol / 100;
  }, [sfxOn, musicOn, sfxVol, musicVol]);

  // Cleanup audio when navigating away
  useEffect(() => {
    return () => {
      worldSound.stopAll();
    };
  }, []);

  // Persist save state
  useEffect(() => {
    try {
      const payload: SavedProgress = {
        hasSave,
        pos: {
          x: Number(playerRef.current.x.toFixed(2)),
          y: Number(playerRef.current.y.toFixed(2)),
          z: Number(playerRef.current.z.toFixed(2)),
          yaw: Number(playerRef.current.yaw.toFixed(2)),
        },
        lastCheckpointId,
        visitedLandmarks,
        collectedTokens,
        unlockedDiscoveries,
        metNpcs,
        achievements,
        skillChallengeDone,
        openedLinks,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hasSave,
    lastCheckpointId,
    visitedLandmarks,
    collectedTokens,
    unlockedDiscoveries,
    metNpcs,
    achievements,
    skillChallengeDone,
    openedLinks,
    playerHud.x,
    playerHud.z,
  ]);

  const showToast = useCallback((tag: string, title: string, body: string) => {
    setBannerToast({ tag, title, body });
  }, []);

  useEffect(() => {
    if (!bannerToast) return;
    const t = window.setTimeout(() => setBannerToast(null), 4600);
    return () => window.clearTimeout(t);
  }, [bannerToast]);

  const unlockAchievement = useCallback(
    (ach: WorldAchievement) => {
      setAchievements((prev) => {
        if (prev.includes(ach.id)) return prev;
        worldSound.playAchievement();
        showToast('ACHIEVEMENT UNLOCKED', ach.title, ach.description);
        return [...prev, ach.id];
      });
    },
    [showToast]
  );

  // Quest completion derivation
  const completedQuests = useMemo(() => {
    const done = new Set<string>();
    const projectCount = visitedLandmarks.filter((id) => id.startsWith('proj-')).length;
    if (visitedLandmarks.includes('spawn-plaza') || metNpcs.includes('npc-byte')) done.add('q1');
    if (projectCount >= 3) done.add('q2');
    if (collectedTokens.length >= 6) done.add('q3');
    if (visitedLandmarks.includes('skill-kingdom') || skillChallengeDone) done.add('q4');
    if (visitedLandmarks.includes('journey-path') || metNpcs.includes('npc-mira')) done.add('q5');
    if (openedLinks.includes('linkedin') && openedLinks.includes('github')) done.add('q6');
    return done;
  }, [visitedLandmarks, collectedTokens, unlockedDiscoveries, metNpcs, skillChallengeDone, openedLinks]);

  const questProgress = useMemo(
    (): Record<string, { current: number; target: number }> => {
      const projectCount = visitedLandmarks.filter((id) => id.startsWith('proj-')).length;
      return {
        q1: { current: completedQuests.has('q1') ? 1 : 0, target: 1 },
        q2: { current: Math.min(projectCount, 3), target: 3 },
        q3: { current: Math.min(collectedTokens.length, 6), target: 6 },
        q4: { current: completedQuests.has('q4') ? 1 : 0, target: 1 },
        q5: { current: completedQuests.has('q5') ? 1 : 0, target: 1 },
        q6: { current: Math.min(openedLinks.length, 2), target: 2 },
      };
    },
    [visitedLandmarks, collectedTokens.length, openedLinks.length, completedQuests]
  );

  const experiencePoints = useMemo(
    () =>
      collectedTokens.length * 25 +
      WORLD_QUESTS.reduce((total, quest) => total + (completedQuests.has(quest.id) ? quest.rewardXp : 0), 0),
    [collectedTokens.length, completedQuests]
  );
  const playerLevel = Math.floor(experiencePoints / 250) + 1;
  const levelProgress = ((experiencePoints % 250) / 250) * 100;
  const trackedQuest = WORLD_QUESTS.find((quest) => quest.id === trackedQuestId) ?? WORLD_QUESTS[0];

  // Evaluate achievements whenever milestones change
  useEffect(() => {
    if (visitedLandmarks.length >= 1) unlockAchievement(WORLD_ACHIEVEMENTS[0]);
    const projVisits = visitedLandmarks.filter((id) => id.startsWith('proj-')).length;
    if (projVisits >= 3) unlockAchievement(WORLD_ACHIEVEMENTS[1]);
    if (collectedTokens.length >= 6) unlockAchievement(WORLD_ACHIEVEMENTS[2]);
    if (unlockedDiscoveries.length >= 1) unlockAchievement(WORLD_ACHIEVEMENTS[3]);
    if (completedQuests.size >= WORLD_QUESTS.length) unlockAchievement(WORLD_ACHIEVEMENTS[4]);
  }, [visitedLandmarks, collectedTokens, unlockedDiscoveries, completedQuests, unlockAchievement]);

  useEffect(() => {
    const previous = previousCompletedQuestsRef.current;
    const current = Array.from(completedQuests);
    if (previous !== null) {
      const newlyCompleted = WORLD_QUESTS.find(
        (quest) => current.includes(quest.id) && !previous.includes(quest.id)
      );
      if (newlyCompleted) {
        showToast(
          'MISSION COMPLETE',
          newlyCompleted.title,
          `+${newlyCompleted.rewardXp} XP · ${newlyCompleted.description}`
        );
      }
    }
    previousCompletedQuestsRef.current = current;
  }, [completedQuests, showToast]);

  const noteProfileLinkOpen = useCallback((channel: 'linkedin' | 'github') => {
    setOpenedLinks((prev) => (prev.includes(channel) ? prev : [...prev, channel]));
    showToast('PROFILE LINK OPENED', channel === 'linkedin' ? 'LinkedIn' : 'GitHub', 'You can follow or connect from the profile page.');
  }, [showToast]);

  const openLandmark = useCallback((lm: WorldLandmark) => {
    worldSound.playInteract();
    if (document.pointerLockElement) document.exitPointerLock();
    setActiveLandmark(lm);
    setVisitedLandmarks((prev) => (prev.includes(lm.id) ? prev : [...prev, lm.id]));
  }, []);

  const talkToNpc = useCallback((npc: WorldNpc) => {
    worldSound.playNpc();
    if (document.pointerLockElement) document.exitPointerLock();
    setMetNpcs((prev) => (prev.includes(npc.id) ? prev : [...prev, npc.id]));
    setNpcDialogue({ npc, lineIndex: 0 });
  }, []);

  const advanceOrCloseDialogue = useCallback(() => {
    setNpcDialogue((prev) => {
      if (!prev) return null;
      if (prev.lineIndex + 1 < prev.npc.lines.length) {
        worldSound.playNpc();
        return { ...prev, lineIndex: prev.lineIndex + 1 };
      }
      return null;
    });
  }, []);

  const triggerContextAction = useCallback(() => {
    if (npcDialogueRef.current) {
      advanceOrCloseDialogue();
      return;
    }
    if (nearbyNpcRef.current) {
      talkToNpc(nearbyNpcRef.current);
      return;
    }
    if (nearbyLandmarkRef.current) {
      openLandmark(nearbyLandmarkRef.current);
    }
  }, [advanceOrCloseDialogue, openLandmark, talkToNpc]);

  const handleTriggerJump = useCallback(() => {
    if (playerRef.current.grounded) {
      playerRef.current.vy = 8.4;
      playerRef.current.grounded = false;
      worldSound.playJump();
    }
  }, []);

  const startWorld = useCallback((resetProgress: boolean) => {
    worldSound.unlockAndStartAmbience();
    if (resetProgress) {
      const fresh = defaultProgress();
      setVisitedLandmarks([]);
      setCollectedTokens([]);
      setUnlockedDiscoveries([]);
      setMetNpcs([]);
      setAchievements([]);
      setLastCheckpointId('cp-spawn');
      setSkillChallengeDone(false);
      setOpenedLinks([]);
      setTrackedQuestId('q1');
      playerRef.current = {
        ...DEFAULT_SPAWN,
        vy: 0,
        pitch: -0.22,
        grounded: true,
        sprinting: false,
      };
      setPlayerHud({
        x: fresh.pos.x,
        z: fresh.pos.z,
        yaw: fresh.pos.yaw,
        district: 'spawn',
      });
    }
    setHasSave(true);
    setPauseMenuOpen(false);
    setSubOverlay('none');
    swoopRef.current.active = true;
    swoopRef.current.elapsed = 0;
    setGamePhase('swoop');
  }, []);

  const respawnAtCheckpoint = useCallback(() => {
    const cp = WORLD_CHECKPOINTS.find((c) => c.id === lastCheckpointRef.current) ?? WORLD_CHECKPOINTS[0];
    playerRef.current.x = cp.x;
    playerRef.current.y = cp.y + 0.1;
    playerRef.current.z = cp.z + 2.2;
    playerRef.current.vy = 0;
    playerRef.current.yaw = Math.PI;
    playerRef.current.grounded = true;
    setPauseMenuOpen(false);
    showToast('RESPAWNED', cp.label, 'Returned to your last activated checkpoint.');
  }, [showToast]);

  const teleportToDistrict = useCallback(
    (x: number, z: number, districtLabel: string) => {
      playerRef.current.x = x;
      playerRef.current.z = z;
      playerRef.current.y = 1.25;
      playerRef.current.vy = 0;
      playerRef.current.yaw = Math.PI;
      setPlayerHud((prev) => ({ ...prev, x, z }));
      showToast('FAST TRAVEL', districtLabel, 'Arrived at destination.');
    },
    [showToast]
  );

  // =========================================================
  // THREE.JS RENDERER & REAL-TIME ADVENTURE LOOP
  // =========================================================
  useEffect(() => {
    if (twoDMode) return;
    const container = mountRef.current;
    if (!container) return;

    setLoadPercent(28);
    setLoadLabel('Compiling WebGL Context...');

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: quality !== 'low', powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      setTwoDMode(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    setLoadPercent(62);
    setLoadLabel('Loading your apps...');

    const world = buildVoxelWorld(quality);
    const avatar = createVoxelPlayerAvatar();
    world.scene.add(avatar.root);

    setLoadPercent(100);
    setLoadLabel('World Ready');

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.1,
      190
    );

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Input Listeners
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keysRef.current[code] = true;

      if (gamePhaseRef.current === 'title') return;

      if (code === 'Escape' || code === 'KeyP') {
        if (activeModalRef.current) {
          setActiveLandmark(null);
        } else if (npcDialogueRef.current) {
          setNpcDialogue(null);
        } else {
          if (document.pointerLockElement) document.exitPointerLock();
          setPauseMenuOpen((prev) => !prev);
          setSubOverlay('none');
        }
        return;
      }

      if (pauseRef.current || activeModalRef.current) return;

      if (code === 'Space') {
        if (npcDialogueRef.current) {
          e.preventDefault();
          advanceOrCloseDialogue();
        } else if (playerRef.current.grounded) {
          e.preventDefault();
          playerRef.current.vy = 8.4;
          playerRef.current.grounded = false;
          worldSound.playJump();
        }
      }

      if (code === 'KeyE') {
        triggerContextAction();
      }

      if (code === 'KeyV') {
        setCameraMode((prev) => (prev === 'third' ? 'first' : 'third'));
      }

      if (code === 'KeyM') {
        if (document.pointerLockElement) document.exitPointerLock();
        setSubOverlay((prev) => (prev === 'atlas' ? 'none' : 'atlas'));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onMouseDown = (e: MouseEvent) => {
      if (gamePhaseRef.current !== 'playing' || activeModalRef.current || pauseRef.current || npcDialogueRef.current)
        return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!isTouchViewport && document.pointerLockElement !== renderer.domElement) {
        try {
          const maybePromise = renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
          maybePromise?.catch?.(() => {});
        } catch {
          // Pointer lock optional; click-drag and ArrowLeft/ArrowRight remain active
        }
      }
    };

    const onMouseUp = () => {
      dragging = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (gamePhaseRef.current !== 'playing' || activeModalRef.current || pauseRef.current || npcDialogueRef.current)
        return;
      let dx = 0;
      let dy = 0;
      if (document.pointerLockElement === renderer.domElement) {
        dx = e.movementX;
        dy = e.movementY;
      } else if (dragging) {
        dx = e.clientX - lastX;
        dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        return;
      }
      playerRef.current.yaw -= dx * 0.003;
      playerRef.current.pitch = Math.max(
        -0.85,
        Math.min(0.65, playerRef.current.pitch - dy * 0.0026)
      );
    };

    const onTouchStart = (e: TouchEvent) => {
      if (gamePhaseRef.current !== 'playing' || activeModalRef.current || pauseRef.current) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (!touchLookRef.current.active) {
          touchLookRef.current = { active: true, id: t.identifier, lastX: t.clientX, lastY: t.clientY };
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchLookRef.current.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchLookRef.current.id) {
          const dx = t.clientX - touchLookRef.current.lastX;
          const dy = t.clientY - touchLookRef.current.lastY;
          touchLookRef.current.lastX = t.clientX;
          touchLookRef.current.lastY = t.clientY;
          playerRef.current.yaw -= dx * 0.0046;
          playerRef.current.pitch = Math.max(
            -0.85,
            Math.min(0.6, playerRef.current.pitch - dy * 0.0036)
          );
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchLookRef.current.id) {
          touchLookRef.current.active = false;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });
    renderer.domElement.addEventListener('touchend', onTouchEnd);

    let rafId = 0;
    let prevTime = performance.now();
    let hudTimer = 0;
    let stepTimer = 0;
    let lastAtmosLabel = 'DAY';
    const openedDoorSet = new Set<string>();
    const lookTarget = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const elapsed = now * 0.001;

      // Animate Environment (always running cleanly behind Title & Pause too)
      world.textures.water.offset.x += dt * 0.16;
      world.textures.water.offset.y += dt * 0.09;

      world.cloudGroup.children.forEach((c, idx) => {
        c.position.x += dt * (0.45 + (idx % 3) * 0.15);
        if (c.position.x > 26) c.position.x = -26;
      });

      world.windFoliage.forEach((f) => {
        f.mesh.rotation.z = f.baseRotZ + Math.sin(elapsed * 1.6 + f.phase) * 0.045;
      });

      world.animatedProps.forEach((prop) => {
        if (prop.speedY) prop.mesh.rotation.y += dt * prop.speedY;
        if (prop.bobAmp) prop.mesh.position.y = prop.baseY + Math.sin(elapsed * 2 + prop.baseY) * prop.bobAmp;
        if (prop.orbitRadius && prop.orbitSpeed) {
          const theta = elapsed * prop.orbitSpeed;
          prop.mesh.position.x = (prop.orbitCenterX ?? 0) + Math.cos(theta) * prop.orbitRadius;
          prop.mesh.position.z = (prop.orbitCenterZ ?? 0) + Math.sin(theta) * prop.orbitRadius;
        }
      });

      world.npcRigs.forEach((rig, idx) => {
        rig.badge.rotation.y += dt * 1.8;
        rig.badge.position.y = rig.baseY + Math.sin(elapsed * 2.8 + idx) * 0.12;
        const p = playerRef.current;
        if (Math.hypot(p.x - rig.group.position.x, p.z - rig.group.position.z) < 9) {
          rig.group.rotation.y = Math.atan2(p.x - rig.group.position.x, p.z - rig.group.position.z);
        }
      });

      world.tokenMeshes.forEach((mesh, id) => {
        if (collectedTokensRef.current.has(id)) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
          mesh.rotation.y += dt * 2.1;
          mesh.position.y = (KNOWLEDGE_TOKENS.find((t) => t.id === id)?.y ?? 1.35) + Math.sin(elapsed * 3 + mesh.position.x) * 0.18;
        }
      });

      world.discoveryMeshes.forEach((mesh, id) => {
        if (unlockedDiscoveriesRef.current.has(id)) {
          mesh.rotation.y += dt * 0.8;
          mesh.scale.setScalar(0.55);
        } else {
          mesh.rotation.y += dt * 2.4;
          mesh.rotation.x += dt * 1.2;
        }
      });

      const atmos = world.applyAtmosphere(skyModeRef.current, elapsed);
      if (atmos.label !== lastAtmosLabel) {
        lastAtmosLabel = atmos.label;
        setSkyStatusLabel(atmos.label);
      }

      const p = playerRef.current;

      // Animate Enterable Portal Doors when near
      world.portalDoors.forEach((door) => {
        const near = Math.hypot(p.x - door.x, p.z - door.z) < 5.6;
        if (near && !openedDoorSet.has(door.landmarkId)) {
          openedDoorSet.add(door.landmarkId);
          worldSound.playPortalDoor();
        } else if (!near && Math.hypot(p.x - door.x, p.z - door.z) > 7.5) {
          openedDoorSet.delete(door.landmarkId);
        }
        door.progress += ((near ? 1 : 0) - door.progress) * Math.min(1, dt * 6);
        door.mesh.position.y = door.closedY + (door.openY - door.closedY) * door.progress;
      });

      // PHASE 1: Title Orbital Flyover
      if (gamePhaseRef.current === 'title') {
        const orbitAngle = elapsed * 0.14;
        const cx = Math.sin(orbitAngle) * 48;
        const cz = Math.cos(orbitAngle) * 48;
        camera.position.set(cx, 24 + Math.sin(elapsed * 0.35) * 1.4, cz);
        camera.lookAt(0, 2.5, -4);
        swoopRef.current.startPos.copy(camera.position);

        avatar.root.visible = true;
        avatar.root.position.set(p.x, world.getGroundHeight(p.x, p.z), p.z);
        updateVoxelPlayerAvatar(avatar, {
          speed: 0,
          sprinting: false,
          grounded: true,
          elapsed,
          targetYaw: p.yaw,
        });

        renderer.render(world.scene, camera);
        return;
      }

      // PHASE 2 & 3: Active Exploration (Movement, Gravity, Collision, Pickups)
      const isPaused = pauseRef.current || Boolean(activeModalRef.current) || Boolean(npcDialogueRef.current);
      let moveSpeed = 0;

      if (!isPaused && gamePhaseRef.current === 'playing') {
        const k = keysRef.current;
        const joy = joystickRef.current;
        let forward = 0;
        let strafe = 0;

        // Keyboard / trackpad-friendly left & right camera turning (ArrowLeft / ArrowRight / Q)
        const turnSpeed = 2.25;
        if (k['ArrowLeft'] || k['KeyQ']) p.yaw += turnSpeed * dt;
        if (k['ArrowRight']) p.yaw -= turnSpeed * dt;

        if (k['KeyW'] || k['ArrowUp']) forward += 1;
        if (k['KeyS'] || k['ArrowDown']) forward -= 1;
        if (k['KeyA']) strafe -= 1;
        if (k['KeyD']) strafe += 1;
        if (joy.active) {
          forward += -joy.dz;
          strafe += joy.dx;
        }

        const isSprinting = Boolean(k['ShiftLeft'] || k['ShiftRight'] || mobileSprintRef.current);
        p.sprinting = isSprinting && (Math.abs(forward) > 0.05 || Math.abs(strafe) > 0.05);

        const len = Math.hypot(forward, strafe);
        if (len > 0.01) {
          const nf = forward / Math.max(1, len);
          const ns = strafe / Math.max(1, len);
          const speedLimit = p.sprinting ? 14.8 : 9.2;
          const stepSpeed = speedLimit * dt;

          const sinY = Math.sin(p.yaw);
          const cosY = Math.cos(p.yaw);
          const dx = (sinY * nf - cosY * ns) * stepSpeed;
          const dz = (cosY * nf + sinY * ns) * stepSpeed;

          const nextGroundH = world.getGroundHeight(p.x + dx, p.z + dz);
          const canStepUp = nextGroundH - p.y <= 0.78;
          const resolved = resolveCollision(
            canStepUp ? p.x + dx : p.x,
            canStepUp ? p.z + dz : p.z,
            p.y,
            0.46,
            world.colliders
          );

          moveSpeed = Math.hypot(resolved.x - p.x, resolved.z - p.z) / Math.max(0.001, dt);
          p.x = resolved.x;
          p.z = resolved.z;

          if (p.grounded && moveSpeed > 1.5) {
            stepTimer += dt;
            const stepInterval = p.sprinting ? 0.24 : 0.36;
            if (stepTimer > stepInterval) {
              stepTimer = 0;
              worldSound.playStep(p.sprinting);
            }
          }
        }
      }

      // Gravity + Ground snapping
      p.vy -= 22 * dt;
      p.y += p.vy * dt;
      const groundH = world.getGroundHeight(p.x, p.z);
      if (p.y <= groundH) {
        p.y = groundH;
        p.vy = 0;
        p.grounded = true;
      } else {
        p.grounded = false;
      }

      // Water rush proximity audio near waterfall (-12, -14)
      worldSound.updateWaterProximity(Math.hypot(p.x + 23, p.z + 34));

      // Update Voxel Avatar
      avatar.root.position.set(p.x, p.y, p.z);
      avatar.root.visible = cameraModeRef.current === 'third';
      updateVoxelPlayerAvatar(avatar, {
        speed: moveSpeed,
        sprinting: p.sprinting,
        grounded: p.grounded,
        elapsed,
        targetYaw: p.yaw,
      });

      // Dynamic FOV feel when sprinting
      const targetFov = p.sprinting ? 72 : 65;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
        camera.updateProjectionMatrix();
      }

      // Camera target calculation (1st-person or 3rd-person orbit chase cam)
      const fwdX = Math.sin(p.yaw);
      const fwdZ = Math.cos(p.yaw);
      if (cameraModeRef.current === 'first') {
        desiredCamPos.set(p.x, p.y + 1.68, p.z);
        lookTarget.set(
          p.x + fwdX * Math.cos(p.pitch) * 10,
          p.y + 1.68 + Math.sin(p.pitch) * 10,
          p.z + fwdZ * Math.cos(p.pitch) * 10
        );
      } else {
        const camDist = 5.4;
        const camHeight = 2.6 - p.pitch * 2.2;
        desiredCamPos.set(
          p.x - fwdX * camDist,
          Math.max(p.y + 0.9, p.y + camHeight),
          p.z - fwdZ * camDist
        );
        lookTarget.set(p.x + fwdX * 3.5, p.y + 1.45 + p.pitch * 2.5, p.z + fwdZ * 3.5);
      }

      // Smooth swoop transition when entering world
      if (gamePhaseRef.current === 'swoop') {
        swoopRef.current.elapsed += dt;
        const t = Math.min(1, swoopRef.current.elapsed / 0.85);
        const eased = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(swoopRef.current.startPos, desiredCamPos, eased);
        camera.lookAt(lookTarget);
        if (t >= 1) {
          swoopRef.current.active = false;
          setGamePhase('playing');
        }
      } else {
        camera.position.copy(desiredCamPos);
        camera.lookAt(lookTarget);
      }

      // Proximity checks for Landmarks, NPCs, Tokens, Checkpoints, Discoveries (throttled ~10fps)
      hudTimer += dt;
      if (hudTimer >= 0.1) {
        hudTimer = 0;

        // 1. Checkpoints
        WORLD_CHECKPOINTS.forEach((cp) => {
          const pad = world.checkpointMeshes.get(cp.id);
          const isActive = lastCheckpointRef.current === cp.id;
          if (pad) {
            const mat = pad.material as THREE.MeshStandardMaterial;
            mat.emissiveIntensity = isActive ? 1.15 : 0.3;
          }
          if (Math.hypot(p.x - cp.x, p.z - cp.z) < 2.2 && lastCheckpointRef.current !== cp.id) {
            setLastCheckpointId(cp.id);
            worldSound.playCheckpoint();
            showToast('CHECKPOINT ACTIVATED', cp.label, 'Progress & respawn point updated.');
          }
        });

        // 2. Tokens
        for (const tok of KNOWLEDGE_TOKENS) {
          if (!collectedTokensRef.current.has(tok.id) && Math.hypot(p.x - tok.x, p.z - tok.z) < 2.2) {
            setCollectedTokens((prev) => (prev.includes(tok.id) ? prev : [...prev, tok.id]));
            worldSound.playToken();
            showToast('KNOWLEDGE TOKEN', tok.title, tok.fact);
            break;
          }
        }

        // 3. Hidden Discoveries
        for (const disc of HIDDEN_DISCOVERIES) {
          if (
            !unlockedDiscoveriesRef.current.has(disc.id) &&
            Math.hypot(p.x - disc.x, p.z - disc.z) < 2.5
          ) {
            setUnlockedDiscoveries((prev) => (prev.includes(disc.id) ? prev : [...prev, disc.id]));
            worldSound.playAchievement();
            showToast('HIDDEN DISCOVERY', disc.title, disc.note);
            break;
          }
        }

        // 4. Nearest Landmark & Nearest NPC
        let bestLm: WorldLandmark | null = null;
        let bestLmDist = Infinity;
        for (const lm of WORLD_LANDMARKS) {
          const d = Math.hypot(p.x - lm.x, p.z - lm.z);
          if (d <= lm.interactRadius && d < bestLmDist) {
            bestLmDist = d;
            bestLm = lm;
          }
        }
        setNearbyLandmark(bestLm);

        let bestNpc: WorldNpc | null = null;
        let bestNpcDist = Infinity;
        for (const npc of WORLD_NPCS) {
          const d = Math.hypot(p.x - npc.x, p.z - npc.z);
          if (d <= 3.6 && d < bestNpcDist) {
            bestNpcDist = d;
            bestNpc = npc;
          }
        }
        setNearbyNpc(bestNpc);

        // 5. Determine active Region
        let region: WorldDistrictId = 'spawn';
        if (p.z < -25) region = 'contact';
        else if (p.z < 8) region = 'projects';
        else if (p.x > 12 && p.z > 10) region = 'skills';
        else if (p.x < -12 && p.z > 10) region = 'journey';

        setPlayerHud({ x: p.x, z: p.z, yaw: p.yaw, district: region });
      }

      renderer.render(world.scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('touchstart', onTouchStart);
      renderer.domElement.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('touchend', onTouchEnd);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      avatar.dispose();
      world.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [
    quality,
    twoDMode,
    isTouchViewport,
    advanceOrCloseDialogue,
    triggerContextAction,
    showToast,
  ]);

  const compassInfo = yawToCompass(playerHud.yaw);

  // =========================================================
  // 2D QUICK EXPLORER FALLBACK (Accessibility & No-WebGL)
  // =========================================================
  if (twoDMode) {
    return (
      <div
        key="two-d-explorer"
        className="fixed inset-0 z-50 overflow-y-auto bg-[#0B0D10] px-5 py-8 text-[#F4F1EA] sm:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F1EA]/12 pb-6">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-[#E85D2A]">
                2D QUICK EXPLORER // ACCESSIBILITY MODE
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
                INSIDE NIMESH’S PHONE
              </h1>
              <p className="mt-1 font-serif text-lg italic text-[#D9A441]">
                Explore every region, NPC lore, and landmark directly in 2D.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {!webglError && (
                <button
                  type="button"
                  onClick={() => setTwoDMode(false)}
                  className="rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-[#D9A441]"
                >
                  RETURN TO 3D WORLD
                </button>
              )}
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 px-5 py-2.5 font-mono text-xs transition hover:border-[#E85D2A]"
              >
                <ArrowLeft className="h-4 w-4" />
                BACK TO PORTFOLIO
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WORLD_LANDMARKS.map((lm) => {
              const visited = visitedLandmarks.includes(lm.id);
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => openLandmark(lm)}
                  className="group flex flex-col justify-between rounded-2xl border border-[#F4F1EA]/15 bg-[#14181F] p-5 text-left transition hover:border-[#E85D2A]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        style={{ color: lm.accent }}
                        className="font-mono text-[10px] font-semibold tracking-[0.18em]"
                      >
                        {DISTRICT_LABELS[lm.district].toUpperCase()}
                      </span>
                      {visited && <CheckCircle2 className="h-4 w-4 text-[#6ee7b7]" />}
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold group-hover:text-[#E85D2A]">
                      {lm.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#F4F1EA]/70">{lm.subtitle}</p>
                  </div>
                  <span className="mt-4 font-mono text-[11px] text-[#D9A441]">OPEN REGION →</span>
                </button>
              );
            })}
          </div>
        </div>
        {activeLandmark && (
          <LandmarkModal
            landmark={activeLandmark}
            onClose={() => setActiveLandmark(null)}
            onChallengeComplete={() => setSkillChallengeDone(true)}
            onProfileLinkVisit={noteProfileLinkOpen}
          />
        )}
      </div>
    );
  }

  return (
    <div
      key="three-d-world"
      className="relative h-screen w-full overflow-hidden bg-[#0B0D10] text-[#F4F1EA] select-none"
    >
      {/* WebGL Mount */}
      <div ref={mountRef} className="h-full w-full cursor-crosshair" />

      {/* ========================================================= */}
      {/* CINEMATIC 3D GAME TITLE SCREEN (Live Orbital Backdrop)   */}
      {/* ========================================================= */}
      {gamePhase === 'title' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-t from-[#0B0D10]/90 via-[#0B0D10]/45 to-[#0B0D10]/75 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl rounded-3xl border border-[#F4F1EA]/15 bg-[#14181F]/88 p-6 shadow-2xl backdrop-blur-xl sm:p-10">
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-[#D9A441]">
              <span>PHONE WORLD // PROFILE TASKS</span>
              <span>{loadPercent < 100 ? `${loadPercent}%` : 'PHONE READY'}</span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0D10]">
              <div
                style={{ width: `${loadPercent}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#E85D2A] to-[#D9A441] transition-all duration-300"
              />
            </div>
            <p className="mt-1.5 font-mono text-[10px] text-[#F4F1EA]/60">{loadLabel}</p>

            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-5xl">
              {UNIVERSE_WELCOME.heading}
            </h1>
            <p className="mt-2 font-serif text-lg italic text-[#D9A441] sm:text-xl">
              {UNIVERSE_WELCOME.subheading}
            </p>

            <p className="mt-4 text-xs leading-relaxed text-[#F4F1EA]/78 sm:text-sm">
              Walk around the phone screen, open the Profile app, explore project apps, collect fact chips,
              and visit Skills, Timeline, and Connect. Press E near an app to open it.
            </p>

            {/* Primary Play Actions */}
            <div className="mt-7 flex flex-wrap gap-3">
              {hasSave ? (
                <>
                  <button
                    type="button"
                    onClick={() => startWorld(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-6 py-3 font-mono text-xs font-bold tracking-[0.14em] text-[#0B0D10] shadow-lg transition hover:bg-[#D9A441]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    CONTINUE EXPLORING
                  </button>
                  <button
                    type="button"
                    onClick={() => startWorld(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 bg-[#0B0D10] px-5 py-3 font-mono text-xs font-semibold transition hover:border-[#D9A441]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    NEW JOURNEY
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startWorld(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-7 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-[#0B0D10] shadow-lg transition hover:bg-[#D9A441]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  PLAY // ENTER WORLD
                </button>
              )}

              <button
                type="button"
                onClick={() => setTwoDMode(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] px-5 py-3 font-mono text-xs transition hover:border-[#E85D2A]"
              >
                <MapIcon className="h-4 w-4 text-[#D9A441]" />
                2D QUICK EXPLORER
              </button>
            </div>

            {/* Secondary Title Menu Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F1EA]/12 pt-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSubOverlay(subOverlay === 'controls' ? 'none' : 'controls')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3.5 py-1.5 font-mono text-[11px] hover:border-[#E85D2A]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#D9A441]" />
                  CONTROLS
                </button>
                <button
                  type="button"
                  onClick={() => setSubOverlay(subOverlay === 'settings' ? 'none' : 'settings')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3.5 py-1.5 font-mono text-[11px] hover:border-[#E85D2A]"
                >
                  <Settings2 className="h-3.5 w-3.5 text-[#E85D2A]" />
                  SETTINGS
                </button>
                <button
                  type="button"
                  onClick={() => setSubOverlay(subOverlay === 'credits' ? 'none' : 'credits')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3.5 py-1.5 font-mono text-[11px] hover:border-[#E85D2A]"
                >
                  <Award className="h-3.5 w-3.5 text-[#38BDF8]" />
                  CREDITS
                </button>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#F4F1EA]/70 hover:text-[#E85D2A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                BACK TO PORTFOLIO
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ACTIVE IN-GAME HUD                                        */}
      {/* ========================================================= */}
      {gamePhase !== 'title' && (
        <>
          {/* Top Navigation Strip (Non-wrapping across Mobile & Desktop) */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-nowrap items-start justify-between gap-2 p-2.5 sm:p-4">
            <div className="pointer-events-auto flex flex-col items-start gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (document.pointerLockElement) document.exitPointerLock();
                    setPauseMenuOpen(true);
                  }}
                  aria-label="Pause Menu"
                  className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/88 px-2.5 py-1.5 font-mono text-[10px] backdrop-blur-md transition hover:border-[#E85D2A] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[11px]"
                >
                  <Pause className="h-3.5 w-3.5 text-[#E85D2A]" />
                  <span>PAUSE</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCameraMode((m) => (m === 'third' ? 'first' : 'third'))}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/88 px-2.5 py-1.5 font-mono text-[10px] backdrop-blur-md transition hover:border-[#D9A441] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[11px]"
                  title="Toggle 3rd / 1st Person (V)"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D9A441]" />
                  <span className="hidden sm:inline">
                    {cameraMode === 'third' ? '3RD PERSON [V]' : '1ST PERSON [V]'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMusicOn((m) => !m)}
                  aria-label="Toggle Music"
                  className="rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/88 p-1.5 backdrop-blur-md transition hover:border-[#D9A441] sm:p-2"
                  title="Toggle Ambient Music"
                >
                  <Music className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${musicOn ? 'text-[#6ee7b7]' : 'text-[#F4F1EA]/40'}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setSfxOn((s) => !s)}
                  aria-label="Toggle Sound Effects"
                  className="rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/88 p-1.5 backdrop-blur-md transition hover:border-[#E85D2A] sm:p-2"
                  title="Toggle Sound Effects"
                >
                  {sfxOn ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#D9A441] sm:h-4 sm:w-4" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#F4F1EA]/45 sm:h-4 sm:w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (document.pointerLockElement) document.exitPointerLock();
                    setSubOverlay((s) => (s === 'atlas' ? 'none' : 'atlas'));
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/40 bg-[#14181F]/88 px-2.5 py-1.5 font-mono text-[10px] text-[#38BDF8] backdrop-blur-md transition hover:border-[#E85D2A] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[11px]"
                  title="Open Phone Home Screen Map (M)"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">ATLAS [M]</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubOverlay('achievements')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/88 px-2.5 py-1.5 font-mono text-[10px] backdrop-blur-md transition hover:border-[#D9A441] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[11px]"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#D9A441]" />
                  <span>
                    {achievements.length}/{WORLD_ACHIEVEMENTS.length}
                  </span>
                </button>

                <Link
                  to="/"
                  className="inline-flex items-center gap-1 rounded-full border border-[#E85D2A]/45 bg-[#14181F]/88 px-2.5 py-1.5 font-mono text-[10px] text-[#F4F1EA] backdrop-blur-md transition hover:bg-[#E85D2A] hover:text-[#0B0D10] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[11px]"
                  title="Return to Main Portfolio"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">PORTFOLIO</span>
                </Link>
              </div>

              {/* Compact Mobile Region Pill cleanly tucked under top buttons */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F4F1EA]/12 bg-[#14181F]/85 px-2.5 py-1 font-mono text-[10px] backdrop-blur-md md:hidden">
                <Compass className="h-3 w-3 text-[#E85D2A]" />
                <span className="font-bold text-[#F4F1EA]">{compassInfo.cardinal}</span>
                <span className="text-[#D9A441]">
                  {DISTRICT_LABELS[playerHud.district].toUpperCase()}
                </span>
              </div>

              {/* Neon mission log with live objectives */}
              <div className="mt-1 hidden w-72 sm:block">
                <div className="rounded-2xl border border-[#38BDF8]/40 bg-[#071224]/90 p-3.5 shadow-[0_0_28px_rgba(56,189,248,0.12)] backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => setShowQuests((q) => !q)}
                    className="flex w-full items-center justify-between font-mono text-[11px] font-bold tracking-[0.14em] text-[#38BDF8]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Flag className="h-3.5 w-3.5 text-[#A78BFA]" />
                      MISSIONS ({completedQuests.size}/{WORLD_QUESTS.length})
                    </span>
                    <span>{showQuests ? '−' : '+'}</span>
                  </button>

                  {showQuests && (
                    <div className="mt-2.5 max-h-[54vh] space-y-1.5 overflow-y-auto pr-1">
                      {WORLD_QUESTS.map((quest) => {
                        const done = completedQuests.has(quest.id);
                        const tracked = trackedQuestId === quest.id;
                        const progress = questProgress[quest.id];
                        const percent = Math.min(100, (progress.current / progress.target) * 100);
                        const cardTone = done
                          ? 'border-emerald-400/25 bg-emerald-950/45 text-emerald-100'
                          : tracked
                            ? 'border-cyan-300/70 bg-cyan-950/45 text-white shadow-[0_0_16px_rgba(34,211,238,0.12)]'
                            : 'border-white/5 bg-[#0B1020]/80 text-[#F4F1EA]/85 hover:border-violet-300/40';
                        const progressTone = done
                          ? 'bg-emerald-300'
                          : tracked
                            ? 'bg-gradient-to-r from-cyan-400 to-violet-400'
                            : 'bg-violet-400/80';
                        return (
                          <button
                            key={quest.id}
                            type="button"
                            aria-pressed={tracked}
                            onClick={() => {
                              setTrackedQuestId(quest.id);
                              if (!done) showToast('MISSION TRACKED', quest.title, quest.description);
                            }}
                            className={'block w-full rounded-xl border px-2.5 py-2 text-left transition ' + cardTone}
                          >
                            <div className="flex items-center justify-between gap-2 font-mono text-[9px]">
                              <span className={tracked ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>{quest.code}</span>
                              {done ? (
                                <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                              ) : (
                                <span className="text-amber-300">+{quest.rewardXp} XP</span>
                              )}
                            </div>
                            <p className="mt-0.5 font-semibold leading-tight">{quest.title}</p>
                            <p className="mt-0.5 text-[9px] leading-snug text-white/65">{quest.description}</p>
                            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/50">
                              <div style={{ width: percent + '%' }} className={'h-full rounded-full transition-[width] duration-500 ' + progressTone} />
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[8px] text-white/55">
                              <span>{quest.objective}</span>
                              <span>{progress.current}/{progress.target}</span>
                            </div>
                          </button>
                        );
                      })}
                      <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 pt-2 font-mono text-[9px]">
                        <div className="rounded-lg bg-black/35 px-2 py-1 text-amber-300">
                          TOKENS {collectedTokens.length}/{KNOWLEDGE_TOKENS.length}
                        </div>
                        <div className="rounded-lg bg-black/35 px-2 py-1 text-cyan-300">
                          SECRETS {unlockedDiscoveries.length}/{HIDDEN_DISCOVERIES.length}
                        </div>
                        <div className="rounded-lg bg-black/35 px-2 py-1 text-violet-300">
                          LV. {playerLevel}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Top-Center Compass & Region (Desktop / Tablet) */}
            <div className="hidden shrink-0 flex-col items-center rounded-2xl border border-[#F4F1EA]/15 bg-[#14181F]/88 px-4 py-1.5 backdrop-blur-md md:flex">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <Compass className="h-3.5 w-3.5 text-[#E85D2A]" />
                <span className="font-bold text-[#F4F1EA]">{compassInfo.cardinal}</span>
                <span className="text-[#F4F1EA]/50">{compassInfo.deg}°</span>
                <span className="text-[#F4F1EA]/30">|</span>
                <span className="font-semibold text-[#D9A441]">
                  {DISTRICT_LABELS[playerHud.district].toUpperCase()}
                </span>
                <span className="text-[#F4F1EA]/30">|</span>
                <span className="text-[10px] text-[#38BDF8]">{skyStatusLabel}</span>
              </div>
            </div>

            {/* Top-Right Minimap (Pinned Right cleanly on Mobile & Desktop) */}
            <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-[#F4F1EA]/20 bg-[#14181F]/90 shadow-lg backdrop-blur-md sm:h-32 sm:w-32">
                {/* Neon route band across the project archipelago */}
                <div
                  style={{ top: `${((-14 + 54) / 108) * 100}%` }}
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-violet-500/35 via-cyan-300/65 to-violet-500/35"
                />
                {/* Landmarks */}
                {WORLD_LANDMARKS.map((lm) => {
                  const mx = ((lm.x + 54) / 108) * 100;
                  const mz = ((lm.z + 54) / 108) * 100;
                  const visited = visitedLandmarks.includes(lm.id);
                  const missionTarget = trackedQuest.district === lm.district && !visited;
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      title={`Fast travel: ${lm.title}`}
                      onClick={() => teleportToDistrict(lm.x, lm.z + 4.5, lm.title.split('//')[0])}
                      style={{ left: `${mx}%`, top: `${mz}%`, backgroundColor: lm.accent }}
                      className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition hover:scale-150 ${
                        missionTarget
                          ? 'z-10 scale-125 animate-pulse ring-2 ring-cyan-200 opacity-100'
                          : visited
                            ? 'ring-1 ring-white/50 opacity-100'
                            : 'ring-1 ring-white/35 opacity-65'
                      }`}
                    />
                  );
                })}
                {/* Checkpoints */}
                {WORLD_CHECKPOINTS.map((cp) => (
                  <div
                    key={cp.id}
                    style={{
                      left: `${((cp.x + 54) / 108) * 100}%`,
                      top: `${((cp.z + 54) / 108) * 100}%`,
                    }}
                    className={`absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 ${
                      lastCheckpointId === cp.id ? 'bg-[#6ee7b7]' : 'bg-[#6ee7b7]/35'
                    }`}
                  />
                ))}
                {/* Player Dot */}
                <div
                  style={{
                    left: `${((playerHud.x + 54) / 108) * 100}%`,
                    top: `${((playerHud.z + 54) / 108) * 100}%`,
                  }}
                  className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#E85D2A] shadow"
                />
                <span className="absolute bottom-1 right-1.5 hidden font-mono text-[8px] text-[#F4F1EA]/55 sm:block">
                  CLICK PIN TO WARP
                </span>
              </div>
            </div>
          </div>

          {gamePhase === 'playing' && !pauseMenuOpen && (
            <div className="pointer-events-none fixed bottom-3 left-1/2 z-10 hidden w-[min(92vw,440px)] -translate-x-1/2 md:block">
              <div className="rounded-2xl border border-cyan-300/35 bg-[#071224]/90 px-4 py-2.5 shadow-[0_0_24px_rgba(56,189,248,0.14)] backdrop-blur-xl">
                <div className="flex items-center justify-between gap-3 font-mono text-[10px] font-bold tracking-[0.12em]">
                  <span className="text-cyan-300">EXPLORER · LV {playerLevel}</span>
                  <span className="text-amber-300">{experiencePoints} XP</span>
                  <span className="text-violet-300">{completedQuests.size}/{WORLD_QUESTS.length} MISSIONS</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/55">
                  <div style={{ width: levelProgress + '%' }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-300 transition-[width] duration-500" />
                </div>
                <p className="mt-1.5 truncate font-mono text-[9px] text-white/65">
                  TRACKING: <span className="font-bold text-cyan-200">{trackedQuest.title}</span>
                </p>
              </div>
            </div>
          )}

          {/* Center-Top Discovery / Achievement / Checkpoint Toast */}
          {bannerToast && (
            <div className="pointer-events-none fixed inset-x-0 top-28 z-30 flex justify-center px-4 sm:top-16">
              <div className="max-w-md rounded-2xl border border-[#D9A441]/50 bg-[#14181F]/95 px-5 py-3 text-center shadow-2xl backdrop-blur-lg">
                <p className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#E85D2A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {bannerToast.tag}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#F4F1EA]">
                  {bannerToast.title}
                </p>
                <p className="mt-0.5 text-xs text-[#F4F1EA]/75">{bannerToast.body}</p>
              </div>
            </div>
          )}

          {/* Contextual Interact Prompt */}
          {!activeLandmark && !npcDialogue && (nearbyNpc || nearbyLandmark) && (
            <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2 sm:bottom-8">
              <button
                type="button"
                onClick={triggerContextAction}
                className="flex items-center gap-2 rounded-full border border-[#E85D2A] bg-[#14181F]/95 px-5 py-2.5 font-mono text-xs font-semibold text-[#F4F1EA] shadow-xl backdrop-blur-md transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
              >
                {nearbyNpc ? (
                  <>
                    <MessageSquare className="h-4 w-4 text-[#D9A441]" />
                    <span>
                      Press E · Talk to {nearbyNpc.name} ({nearbyNpc.role})
                    </span>
                  </>
                ) : (
                  <span>{nearbyLandmark?.prompt}</span>
                )}
              </button>
            </div>
          )}

          {/* Bottom Controls Hint (Desktop) */}
          {!isTouchViewport && (
            <div className="pointer-events-none fixed bottom-3 left-4 z-10 hidden rounded-full border border-[#F4F1EA]/12 bg-[#14181F]/80 px-4 py-1.5 font-mono text-[10px] text-[#F4F1EA]/75 backdrop-blur-md lg:block">
              WASD Move · Mouse Look · SHIFT Sprint · SPACE Jump · E Open App · M Home Screen · V Camera · ESC Pause
            </div>
          )}

          {/* NPC Multi-Line Dialogue Box */}
          {npcDialogue && (
            <div className="fixed inset-x-0 bottom-6 z-40 mx-auto max-w-2xl px-4">
              <div className="rounded-3xl border border-[#D9A441]/50 bg-[#14181F]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span
                      style={{ color: npcDialogue.npc.accent }}
                      className="font-mono text-[10px] font-bold tracking-[0.2em]"
                    >
                      {npcDialogue.npc.role.toUpperCase()}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
                      {npcDialogue.npc.name}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-[#F4F1EA]/55">
                    {npcDialogue.lineIndex + 1} / {npcDialogue.npc.lines.length}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/90 sm:text-base">
                  {npcDialogue.npc.lines[npcDialogue.lineIndex]}
                </p>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNpcDialogue(null)}
                    className="rounded-full border border-[#F4F1EA]/20 px-4 py-1.5 font-mono text-[11px] hover:border-[#E85D2A]"
                  >
                    CLOSE
                  </button>
                  <button
                    type="button"
                    onClick={advanceOrCloseDialogue}
                    className="rounded-full bg-[#E85D2A] px-5 py-1.5 font-mono text-[11px] font-bold text-[#0B0D10] hover:bg-[#D9A441]"
                  >
                    {npcDialogue.lineIndex + 1 < npcDialogue.npc.lines.length
                      ? 'NEXT [E]'
                      : 'FINISH [E]'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile / Touch Virtual Controls */}
          {isTouchViewport && !activeLandmark && !pauseMenuOpen && !npcDialogue && (
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex items-end justify-between px-4">
              {/* Virtual Analog Joystick */}
              <div
                onTouchStart={(e) => {
                  const t = e.changedTouches[0];
                  joystickRef.current = { dx: 0, dz: 0, active: true };
                  (e.currentTarget as HTMLDivElement).dataset.cx = String(t.clientX);
                  (e.currentTarget as HTMLDivElement).dataset.cy = String(t.clientY);
                }}
                onTouchMove={(e) => {
                  const t = e.changedTouches[0];
                  const cx = Number((e.currentTarget as HTMLDivElement).dataset.cx || t.clientX);
                  const cy = Number((e.currentTarget as HTMLDivElement).dataset.cy || t.clientY);
                  const maxR = 38;
                  joystickRef.current.dx = Math.max(-1, Math.min(1, (t.clientX - cx) / maxR));
                  joystickRef.current.dz = Math.max(-1, Math.min(1, (t.clientY - cy) / maxR));
                }}
                onTouchEnd={() => {
                  joystickRef.current = { dx: 0, dz: 0, active: false };
                }}
                className="pointer-events-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#F4F1EA]/25 bg-[#14181F]/70 backdrop-blur-md"
              >
                <div className="h-9 w-9 rounded-full bg-[#E85D2A]/85 shadow-lg" />
              </div>

              {/* Action Buttons */}
              <div className="pointer-events-auto flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileSprint((s) => !s)}
                  className={`rounded-full border px-3.5 py-2.5 font-mono text-[11px] font-bold backdrop-blur-md ${
                    mobileSprint
                      ? 'border-[#E85D2A] bg-[#E85D2A] text-[#0B0D10]'
                      : 'border-[#F4F1EA]/25 bg-[#14181F]/80 text-[#F4F1EA]'
                  }`}
                >
                  RUN
                </button>
                <button
                  type="button"
                  onClick={handleTriggerJump}
                  className="rounded-full border border-[#F4F1EA]/25 bg-[#14181F]/85 px-4 py-3 font-mono text-xs font-bold text-[#D9A441] backdrop-blur-md"
                >
                  JUMP
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ========================================================= */}
      {/* PAUSE MENU OVERLAY (ESC / P)                              */}
      {/* ========================================================= */}
      {pauseMenuOpen && gamePhase !== 'title' && subOverlay === 'none' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B0D10]/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-6 text-center shadow-2xl sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#D9A441]">GAME PAUSED</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold">EXPLORATION MENU</h2>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPauseMenuOpen(false)}
                className="rounded-full bg-[#E85D2A] py-3 font-mono text-xs font-bold text-[#0B0D10] hover:bg-[#D9A441]"
              >
                RESUME EXPLORING
              </button>
              <button
                type="button"
                onClick={respawnAtCheckpoint}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] py-2.5 font-mono text-xs hover:border-[#6ee7b7]"
              >
                RETURN TO LAST CHECKPOINT
              </button>
              <button
                type="button"
                onClick={() => setSubOverlay('controls')}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] py-2.5 font-mono text-xs hover:border-[#D9A441]"
              >
                CONTROLS GUIDE
              </button>
              <button
                type="button"
                onClick={() => setSubOverlay('settings')}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] py-2.5 font-mono text-xs hover:border-[#D9A441]"
              >
                SETTINGS &amp; AUDIO
              </button>
              <button
                type="button"
                onClick={() => setTwoDMode(true)}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] py-2.5 font-mono text-xs hover:border-[#38BDF8]"
              >
                SWITCH TO 2D EXPLORER
              </button>
              <button
                type="button"
                onClick={() => startWorld(true)}
                className="rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] py-2.5 font-mono text-xs hover:border-[#E85D2A]"
              >
                RESTART JOURNEY
              </button>
              <Link
                to="/"
                className="mt-1 rounded-full border border-[#F4F1EA]/12 py-2.5 font-mono text-xs text-[#F4F1EA]/70 hover:text-[#E85D2A]"
              >
                EXIT TO MAIN PORTFOLIO
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SHARED OVERLAYS: CONTROLS / SETTINGS / CREDITS / TROPHIES */}
      {/* ========================================================= */}
      {subOverlay !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/82 p-4 backdrop-blur-md">
          <div
            className={`w-full rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-6 shadow-2xl ${
              subOverlay === 'atlas' ? 'max-w-2xl' : 'max-w-lg'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#F4F1EA]/12 pb-3">
              <h3 className="font-display text-2xl font-bold uppercase">{subOverlay}</h3>
              <button
                type="button"
                onClick={() => setSubOverlay('none')}
                className="rounded-full border border-[#F4F1EA]/20 px-3 py-1 font-mono text-xs hover:border-[#E85D2A]"
              >
                CLOSE
              </button>
            </div>

            {subOverlay === 'controls' && (
              <div className="mt-4 space-y-2.5 font-mono text-xs text-[#F4F1EA]/85">
                <p>
                  <span className="text-[#E85D2A]">W A S D / ↑ ↓:</span> Move forward, backward,
                  or strafe left/right
                </p>
                <p>
                  <span className="text-[#E85D2A]">← → ARROWS / Q / MOUSE:</span> Turn left &amp;
                  right / look around (360°)
                </p>
                <p>
                  <span className="text-[#E85D2A]">SHIFT:</span> Sprint with dynamic camera FOV
                </p>
                <p>
                  <span className="text-[#E85D2A]">SPACE:</span> Jump (climb stairs &amp; ledges)
                </p>
                <p>
                  <span className="text-[#E85D2A]">MOUSE / TOUCH DRAG:</span> Look around (360°
                  camera)
                </p>
                <p>
                  <span className="text-[#E85D2A]">E:</span> Inspect Landmark / Talk to NPCs
                </p>
                <p>
                  <span className="text-[#E85D2A]">V:</span> Toggle 3rd-Person Voxel Avatar ↔
                  1st-Person View
                </p>
                <p>
                  <span className="text-[#E85D2A]">M:</span> Open the Phone Home Screen Map
                </p>
                <p>
                  <span className="text-[#E85D2A]">ESC / P:</span> Open Pause &amp; Checkpoint Menu
                </p>
              </div>
            )}

            {subOverlay === 'atlas' && (
              <div className="mt-4 max-h-[65vh] space-y-2.5 overflow-y-auto pr-1">
                <p className="font-mono text-[11px] text-[#F4F1EA]/75">
                  Select any landmark below to teleport directly to its entrance plaza, or walk
                  between regions freely on foot.
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {WORLD_LANDMARKS.map((lm) => {
                    const visited = visitedLandmarks.includes(lm.id);
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => {
                          setSubOverlay('none');
                          teleportToDistrict(lm.x, lm.z + 5.2, lm.title.split('//')[0].trim());
                        }}
                        className="flex flex-col justify-between rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10] p-3.5 text-left transition hover:border-[#E85D2A]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            style={{ color: lm.accent }}
                            className="font-mono text-[9px] font-bold tracking-[0.16em]"
                          >
                            {DISTRICT_LABELS[lm.district].toUpperCase()}
                          </span>
                          {visited && <CheckCircle2 className="h-3.5 w-3.5 text-[#6ee7b7]" />}
                        </div>
                        <p className="mt-1 font-display text-sm font-bold text-[#F4F1EA]">
                          {lm.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#F4F1EA]/65">{lm.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {subOverlay === 'settings' && (
              <div className="mt-4 space-y-4 font-mono text-xs">
                <div>
                  <label className="text-[#D9A441]">GRAPHICS QUALITY</label>
                  <div className="mt-1.5 flex gap-2">
                    {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuality(q)}
                        className={`flex-1 rounded-xl border py-2 uppercase ${
                          quality === q
                            ? 'border-[#E85D2A] bg-[#E85D2A]/20 text-[#F4F1EA]'
                            : 'border-[#F4F1EA]/15 bg-[#0B0D10]'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[#D9A441]">ATMOSPHERE / TIME OF DAY</label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {(['auto', 'sunrise', 'day', 'sunset', 'night'] as SkyMode[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSkyMode(s)}
                        className={`rounded-xl border py-1.5 text-[10px] uppercase ${
                          skyMode === s
                            ? 'border-[#D9A441] bg-[#D9A441]/20 text-[#F4F1EA]'
                            : 'border-[#F4F1EA]/15 bg-[#0B0D10]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-3">
                    <div className="flex items-center justify-between">
                      <span>MUSIC</span>
                      <button
                        type="button"
                        onClick={() => setMusicOn((m) => !m)}
                        className="text-[#6ee7b7]"
                      >
                        {musicOn ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={musicVol}
                      onChange={(e) => setMusicVol(Number(e.target.value))}
                      className="mt-2 w-full accent-[#D9A441]"
                    />
                  </div>

                  <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-3">
                    <div className="flex items-center justify-between">
                      <span>SOUND FX</span>
                      <button
                        type="button"
                        onClick={() => setSfxOn((s) => !s)}
                        className="text-[#E85D2A]"
                      >
                        {sfxOn ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sfxVol}
                      onChange={(e) => setSfxVol(Number(e.target.value))}
                      className="mt-2 w-full accent-[#E85D2A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {subOverlay === 'credits' && (
              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#F4F1EA]/85">
                <p>
                  <strong className="text-[#D9A441]">Creator &amp; Engineer:</strong> Nimesh Surve
                  (Xavier Institute of Engineering, Mumbai)
                </p>
                <p>
                  <strong className="text-[#D9A441]">3D &amp; Audio Engine:</strong> Custom Three.js
                  procedural voxel builder + Web Audio API generative synthesizer (original assets,
                  zero copyrighted game content).
                </p>
                <p>
                  <strong className="text-[#D9A441]">Stack:</strong> React 19, TypeScript, Vite 6,
                  GSAP, Resend SDK.
                </p>
              </div>
            )}

            {subOverlay === 'achievements' && (
              <div className="mt-4 space-y-2.5">
                {WORLD_ACHIEVEMENTS.map((ach) => {
                  const unlocked = achievements.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`rounded-2xl border p-3 ${
                        unlocked
                          ? 'border-[#D9A441]/50 bg-[#0B0D10] text-[#F4F1EA]'
                          : 'border-[#F4F1EA]/10 bg-[#0B0D10]/50 text-[#F4F1EA]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>{ach.title}</span>
                        <span>{unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
                      </div>
                      <p className="mt-1 text-xs">{ach.description}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Landmark Inspection / Resend Contact Modal */}
      {activeLandmark && (
        <LandmarkModal
          landmark={activeLandmark}
          onClose={() => setActiveLandmark(null)}
          onChallengeComplete={() => setSkillChallengeDone(true)}
          onProfileLinkVisit={noteProfileLinkOpen}
        />
      )}
    </div>
  );
}
