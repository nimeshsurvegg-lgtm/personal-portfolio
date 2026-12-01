import * as THREE from 'three';

export interface VoxelPlayerAvatar {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  companion: THREE.Mesh;
  dispose: () => void;
}

export interface AvatarAnimState {
  speed: number;
  sprinting: boolean;
  grounded: boolean;
  elapsed: number;
  targetYaw: number;
}

/**
 * Builds an original articulated voxel explorer character with animated limbs,
 * expedition visor goggles, and a hovering brass companion cube.
 */
export function createVoxelPlayerAvatar(): VoxelPlayerAvatar {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const disposables: { dispose: () => void }[] = [];

  const jacketMat = new THREE.MeshStandardMaterial({ color: '#1b2330', roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#e85d2a', roughness: 0.45 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d9a441',
    metalness: 0.6,
    roughness: 0.35,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#d8a484', roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#11151d', roughness: 0.8 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.8,
  });

  disposables.push(jacketMat, trimMat, brassMat, skinMat, pantsMat, visorMat);

  // Legs (pivot at hip y = 0.72)
  const legGeo = new THREE.BoxGeometry(0.26, 0.72, 0.28);
  legGeo.translate(0, -0.36, 0);
  disposables.push(legGeo);

  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.16, 0.72, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.16, 0.72, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  // Torso
  const torsoGeo = new THREE.BoxGeometry(0.62, 0.74, 0.34);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.set(0, 1.09, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);
  disposables.push(torsoGeo);

  // Ember Chest Emblem
  const badgeGeo = new THREE.BoxGeometry(0.22, 0.22, 0.38);
  const badge = new THREE.Mesh(badgeGeo, trimMat);
  badge.position.set(0, 1.18, 0);
  bodyGroup.add(badge);
  disposables.push(badgeGeo);

  // Arms (pivot at shoulder y = 1.42)
  const armGeo = new THREE.BoxGeometry(0.22, 0.66, 0.24);
  armGeo.translate(0, -0.3, 0);
  disposables.push(armGeo);

  const leftArm = new THREE.Mesh(armGeo, jacketMat);
  leftArm.position.set(-0.44, 1.42, 0);
  leftArm.castShadow = true;
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, jacketMat);
  rightArm.position.set(0.44, 1.42, 0);
  rightArm.castShadow = true;
  bodyGroup.add(rightArm);

  // Head + Goggles
  const headGeo = new THREE.BoxGeometry(0.5, 0.48, 0.48);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0, 1.72, 0);
  head.castShadow = true;
  bodyGroup.add(head);
  disposables.push(headGeo);

  const visorGeo = new THREE.BoxGeometry(0.46, 0.14, 0.12);
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.04, -0.22);
  head.add(visor);
  disposables.push(visorGeo);

  const capGeo = new THREE.BoxGeometry(0.54, 0.14, 0.52);
  const cap = new THREE.Mesh(capGeo, trimMat);
  cap.position.set(0, 0.24, 0);
  head.add(cap);
  disposables.push(capGeo);

  // Floating brass companion diamond over shoulder
  const compGeo = new THREE.OctahedronGeometry(0.14, 0);
  const companion = new THREE.Mesh(compGeo, brassMat);
  companion.position.set(0.68, 1.95, 0.25);
  bodyGroup.add(companion);
  disposables.push(compGeo);

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    companion,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function updateVoxelPlayerAvatar(
  avatar: VoxelPlayerAvatar,
  state: AvatarAnimState
) {
  const { speed, sprinting, grounded, elapsed, targetYaw } = state;

  // Smooth shortest-angle orientation
  let diff = targetYaw - avatar.root.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  avatar.root.rotation.y += diff * 0.2;

  const moving = speed > 0.2;
  if (!grounded) {
    // Jump pose
    avatar.leftLeg.rotation.x = 0.55;
    avatar.rightLeg.rotation.x = -0.35;
    avatar.leftArm.rotation.x = -0.8;
    avatar.rightArm.rotation.x = -0.8;
    avatar.bodyGroup.rotation.x = 0.08;
  } else if (moving) {
    const strideFreq = sprinting ? 14 : 9;
    const amp = sprinting ? 0.85 : 0.55;
    const swing = Math.sin(elapsed * strideFreq) * amp;
    avatar.leftLeg.rotation.x = swing;
    avatar.rightLeg.rotation.x = -swing;
    avatar.leftArm.rotation.x = -swing * 0.85;
    avatar.rightArm.rotation.x = swing * 0.85;
    avatar.bodyGroup.rotation.x = sprinting ? 0.14 : 0.05;
    avatar.bodyGroup.position.y = Math.abs(Math.sin(elapsed * strideFreq)) * 0.06;
  } else {
    // Idle breathing
    const breath = Math.sin(elapsed * 2.2);
    avatar.leftLeg.rotation.x *= 0.82;
    avatar.rightLeg.rotation.x *= 0.82;
    avatar.leftArm.rotation.x = breath * 0.05;
    avatar.rightArm.rotation.x = -breath * 0.05;
    avatar.bodyGroup.rotation.x *= 0.85;
    avatar.bodyGroup.position.y = breath * 0.02;
  }

  // Hovering companion animation
  avatar.companion.rotation.y = elapsed * (sprinting ? 4.0 : 1.8);
  avatar.companion.position.y = 1.95 + Math.sin(elapsed * 3.1) * 0.1;
}
