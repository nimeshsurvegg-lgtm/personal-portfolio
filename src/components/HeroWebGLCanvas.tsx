import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';

interface HeroWebGLCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;
  varying float vNoise;

  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  void main() {
    vec3 pos = position;
    float pointerDist = length(pos.xy - uMouse * 1.45);
    float pointerWave = exp(-pointerDist * 1.15) * (0.22 + uVelocity * 0.45);
    float wave = gyroid(pos * 2.15 + vec3(uTime * 0.48, uTime * 0.32, uScroll * 3.0));
    float ripple = sin(pos.y * 4.8 - uTime * 1.7 + uMouse.x * 2.8) * 0.08;
    float displacement = (wave * 0.16 + ripple + pointerWave) * (1.0 + uScroll * 0.72);
    vec3 displaced = pos + normal * displacement;

    vNoise = wave + pointerWave * 1.4;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.2);

    // Dynamic pointer-controlled specular spotlight
    vec3 lightDir = normalize(vec3(uMouse.x * 2.4, uMouse.y * 2.2, 2.0));
    float diffuse = max(dot(normal, lightDir), 0.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 22.0);

    vec3 obsidian = vec3(0.05, 0.06, 0.08);
    vec3 ember = vec3(0.91, 0.36, 0.16);
    vec3 brass = vec3(0.85, 0.64, 0.25);

    float band = smoothstep(-0.35, 0.85, vNoise + sin(uTime * 0.6 + uScroll * 2.0) * 0.18);
    vec3 rimColor = mix(ember, brass, band);
    vec3 finalColor = mix(obsidian, rimColor, clamp(fresnel * 1.12 + diffuse * 0.28 + band * 0.16, 0.0, 1.0));
    finalColor += brass * spec * (0.55 + uVelocity * 0.6);

    gl_FragColor = vec4(finalColor, 0.96);
  }
`;

/**
 * Interactive Three.js + GLSL shader sculpture with pointer-driven specular lighting,
 * velocity wave distortion, and 3D radial particle repulsion synchronized to scroll.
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
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    const group = new THREE.Group();
    scene.add(group);

    // Core morphing GLSL shader mesh
    const coreGeo = new THREE.IcosahedronGeometry(1.38, 5);
    const coreUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };
    const coreMat = new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Outer geodesic wireframe lattice
    const cageGeo = new THREE.IcosahedronGeometry(1.98, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xd9a441,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    group.add(cageMesh);

    // Interactive 3D orbital particle field with spring recovery
    const particleCount = 950;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const emberColor = new THREE.Color('#E85D2A');
    const brassColor = new THREE.Color('#D9A441');
    const stoneColor = new THREE.Color('#F4F1EA');

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.15 + Math.random() * 2.75;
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
      const c = pick < 0.3 ? emberColor : pick < 0.65 ? brassColor : stoneColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    particleGeo.setAttribute('position', posAttr);
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    const mouseTarget = { x: 0, y: 0, prevX: 0, prevY: 0, vel: 0 };
    const mouseSmooth = { x: 0, y: 0, vel: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const speed = Math.hypot(nx - mouseTarget.prevX, ny - mouseTarget.prevY);
      mouseTarget.prevX = nx;
      mouseTarget.prevY = ny;
      mouseTarget.x = nx;
      mouseTarget.y = ny;
      mouseTarget.vel = Math.min(1.5, Math.max(mouseTarget.vel, speed * 9));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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

      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.08;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.08;
      mouseSmooth.vel += (mouseTarget.vel - mouseSmooth.vel) * 0.12;
      mouseTarget.vel *= 0.9;

      coreUniforms.uTime.value = reducedMotion ? 0 : elapsed;
      coreUniforms.uScroll.value = scrollP;
      coreUniforms.uVelocity.value = reducedMotion ? 0 : mouseSmooth.vel;
      coreUniforms.uMouse.value.set(mouseSmooth.x, mouseSmooth.y);

      if (!reducedMotion) {
        coreMesh.rotation.y = elapsed * 0.16 + mouseSmooth.x * 0.55 + scrollP * 2.2;
        coreMesh.rotation.x = elapsed * 0.11 + mouseSmooth.y * 0.38 + scrollP * 1.1;
        cageMesh.rotation.y = -elapsed * 0.09 - mouseSmooth.x * 0.25 - scrollP * 1.4;
        cageMesh.rotation.z = elapsed * 0.07;

        // 3D particle repulsion around projected pointer vector
        const worldMx = mouseSmooth.x * 3.1;
        const worldMy = mouseSmooth.y * 2.2;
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
          if (d < 1.35) {
            const push = (1 - d / 1.35) * (0.9 + mouseSmooth.vel * 0.65);
            tx += (dx / (d || 1)) * push;
            ty += (dy / (d || 1)) * push;
            tz += push * 0.6;
          }

          positions[idx] += (tx - positions[idx]) * 0.08;
          positions[idx + 1] += (ty - positions[idx + 1]) * 0.08;
          positions[idx + 2] += (tz - positions[idx + 2]) * 0.08;
        }
        posAttr.needsUpdate = true;
      }

      const scale = 1 + scrollP * 0.45;
      group.scale.setScalar(scale);
      cageMesh.scale.setScalar(1 + scrollP * 0.35 + mouseSmooth.vel * 0.05);
      camera.position.z = 5.4 - scrollP * 1.35;
      camera.position.x = mouseSmooth.x * 0.32;
      camera.position.y = mouseSmooth.y * 0.22;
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
      resizeObserver.disconnect();
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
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
