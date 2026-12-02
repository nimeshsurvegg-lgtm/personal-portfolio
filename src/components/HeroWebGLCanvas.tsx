import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';

interface HeroWebGLCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uPulse;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vec3 pos = position;
    float ptrDist = length(pos.xy - uMouse * 1.6);
    float magnet = exp(-ptrDist * 1.4) * (0.14 + uVelocity * 0.38 + uPulse * 0.35);
    float ripple = sin(pos.x * 5.2 - uTime * 2.1 + uMouse.y * 3.5) *
                   cos(pos.y * 4.6 + uTime * 1.7 + uMouse.x * 3.5) * 0.065;
    float shock = sin(ptrDist * 9.0 - uTime * 6.0) * exp(-ptrDist * 1.8) * uPulse * 0.2;
    float disp = (ripple + magnet + shock) * (1.0 + uScroll * 0.6);

    vec3 displaced = pos + normal * disp;
    vLocalPos = displaced;
    vWave = magnet + shock;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uPulse;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.4);

    // Sharp cybernetic scanlines & contour lattice reacting to cursor sweep
    float scan = smoothstep(0.65, 0.98, sin(vLocalPos.y * 26.0 - uTime * 3.2 + uMouse.x * 5.0));
    float contour = smoothstep(0.75, 0.99, cos(vLocalPos.x * 18.0 + vLocalPos.z * 18.0 + uTime * 1.8));

    vec3 lightDir = normalize(vec3(uMouse.x * 2.6, uMouse.y * 2.4, 2.2));
    float diffuse = max(dot(normal, lightDir), 0.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 36.0);

    vec3 obsidian = vec3(0.04, 0.05, 0.08);
    vec3 ember = vec3(0.91, 0.36, 0.16);
    vec3 brass = vec3(0.85, 0.64, 0.25);
    vec3 cyan = vec3(0.22, 0.74, 0.97);

    vec3 energyTint = mix(ember, brass, fresnel);
    energyTint = mix(energyTint, cyan, clamp(uVelocity * 0.45 + uPulse * 0.7 + contour * 0.35, 0.0, 0.85));

    vec3 color = mix(obsidian, energyTint, clamp(fresnel * 1.25 + diffuse * 0.25, 0.0, 1.0));
    color += energyTint * scan * (0.28 + uVelocity * 0.35);
    color += cyan * spec * (0.75 + uVelocity * 0.65);
    color += brass * vWave * 0.85;

    gl_FragColor = vec4(color, 0.95);
  }
`;

/**
 * Interactive Three.js Torus-Knot Holo-Core, dual counter-rotating gyroscopic rings,
 * and pointer-reactive 3D magnetic particle grid synchronized to cursor motion, clicks, and scroll.
 */
export function HeroWebGLCanvas({ scrollProgressRef }: HeroWebGLCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.8);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Sculpted Holographic TorusKnot Core + Sharp Precision Wireframe Cage
    const coreGeo = new THREE.TorusKnotGeometry(1.06, 0.28, 170, 28, 2, 3);
    const coreUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uPulse: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };
    const coreMat = new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd9a441,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const wireMesh = new THREE.Mesh(coreGeo, wireMat);
    wireMesh.scale.setScalar(1.025);
    rig.add(wireMesh);

    // 2. Dual Counter-Rotating Gyroscopic Orbital Rings + Satellite Nodes
    const ring1Geo = new THREE.TorusGeometry(1.92, 0.016, 10, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xe85d2a,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.34;

    const ring2Geo = new THREE.TorusGeometry(2.38, 0.014, 10, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI * 0.28;

    const satGeo = new THREE.OctahedronGeometry(0.085, 0);
    const satMat1 = new THREE.MeshBasicMaterial({ color: 0xf4f1ea });
    const satMat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const sat1 = new THREE.Mesh(satGeo, satMat1);
    sat1.position.set(1.92, 0, 0);
    ring1.add(sat1);
    const sat2 = new THREE.Mesh(satGeo, satMat2);
    sat2.position.set(-2.38, 0, 0);
    ring2.add(sat2);

    rig.add(ring1, ring2);

    // 3. Magnetic Interactive 3D Particle Matrix (1,150 points)
    const particleCount = 1150;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const emberColor = new THREE.Color('#E85D2A');
    const brassColor = new THREE.Color('#D9A441');
    const cyanColor = new THREE.Color('#38BDF8');

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.0 + Math.random() * 3.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const px = radius * Math.sin(phi) * Math.cos(theta);
      const py = radius * Math.sin(phi) * Math.sin(theta);
      const pz = radius * Math.cos(phi);

      basePositions[i * 3] = px;
      basePositions[i * 3 + 1] = py;
      basePositions[i * 3 + 2] = pz;
      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      const pick = Math.random();
      const c = pick < 0.35 ? emberColor : pick < 0.72 ? brassColor : cyanColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    rig.add(particles);

    const mouseTarget = { x: 0, y: 0, prevX: 0, prevY: 0, vel: 0, pulse: 0 };
    const mouseSmooth = { x: 0, y: 0, vel: 0, pulse: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const speed = Math.hypot(nx - mouseTarget.prevX, ny - mouseTarget.prevY);
      mouseTarget.prevX = nx;
      mouseTarget.prevY = ny;
      mouseTarget.x = nx;
      mouseTarget.y = ny;
      mouseTarget.vel = Math.min(1.6, Math.max(mouseTarget.vel, speed * 11));
    };

    const onPointerDown = () => {
      mouseTarget.pulse = 1.0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const scrollP = scrollProgressRef.current;

      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.09;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.09;
      mouseSmooth.vel += (mouseTarget.vel - mouseSmooth.vel) * 0.14;
      mouseSmooth.pulse += (mouseTarget.pulse - mouseSmooth.pulse) * 0.16;
      mouseTarget.vel *= 0.9;
      mouseTarget.pulse *= 0.91;

      coreUniforms.uTime.value = reducedMotion ? 0 : elapsed;
      coreUniforms.uScroll.value = scrollP;
      coreUniforms.uVelocity.value = reducedMotion ? 0 : mouseSmooth.vel;
      coreUniforms.uPulse.value = reducedMotion ? 0 : mouseSmooth.pulse;
      coreUniforms.uMouse.value.set(mouseSmooth.x, mouseSmooth.y);

      if (!reducedMotion) {
        const spinBoost = 1 + mouseSmooth.vel * 0.65;
        coreMesh.rotation.y = elapsed * 0.22 + mouseSmooth.x * 0.95 + scrollP * 2.4;
        coreMesh.rotation.x = elapsed * 0.14 + mouseSmooth.y * 0.72 + scrollP * 1.1;
        wireMesh.rotation.copy(coreMesh.rotation);

        ring1.rotation.z = elapsed * 0.48 * spinBoost + mouseSmooth.x * 0.8;
        ring1.rotation.x = Math.PI * 0.34 + mouseSmooth.y * 0.55;
        ring2.rotation.z = -elapsed * 0.36 * spinBoost - mouseSmooth.y * 0.7;
        ring2.rotation.y = Math.PI * 0.28 + mouseSmooth.x * 0.6;
        ring1.scale.setScalar(1 + mouseSmooth.pulse * 0.18 + mouseSmooth.vel * 0.06);
        ring2.scale.setScalar(1 + mouseSmooth.pulse * 0.24 - mouseSmooth.vel * 0.04);

        const worldMx = mouseSmooth.x * 3.2;
        const worldMy = mouseSmooth.y * 2.3;
        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          const bx = basePositions[idx];
          const by = basePositions[idx + 1];
          const bz = basePositions[idx + 2];

          const dx = positions[idx] - worldMx;
          const dy = positions[idx + 1] - worldMy;
          const d = Math.hypot(dx, dy);

          let tx = bx;
          let ty = by;
          let tz = bz;
          if (d < 1.65) {
            const push = (1 - d / 1.65) * (0.95 + mouseSmooth.vel * 0.8 + mouseSmooth.pulse * 0.9);
            tx += (dx / (d || 1)) * push;
            ty += (dy / (d || 1)) * push;
            tz += push * 0.7;
          }

          positions[idx] += (tx - positions[idx]) * 0.09;
          positions[idx + 1] += (ty - positions[idx + 1]) * 0.09;
          positions[idx + 2] += (tz - positions[idx + 2]) * 0.09;
        }
        posAttr.needsUpdate = true;
        particles.rotation.y = elapsed * 0.05 + mouseSmooth.x * 0.25;
        particles.rotation.x = mouseSmooth.y * 0.18;
      }

      const scale = 1 + scrollP * 0.42;
      rig.scale.setScalar(scale);
      camera.position.z = 5.8 - scrollP * 1.4;
      camera.position.x = mouseSmooth.x * 0.55;
      camera.position.y = mouseSmooth.y * 0.4;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      resizeObserver.disconnect();
      coreGeo.dispose();
      coreMat.dispose();
      wireMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      satGeo.dispose();
      satMat1.dispose();
      satMat2.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(232,93,42,0.22),rgba(11,13,16,0.96)_65%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-95"
    />
  );
}
