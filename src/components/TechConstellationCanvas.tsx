import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { TechItem } from '../data/techStack';

interface TechConstellationCanvasProps {
  items: TechItem[];
  activeId: string;
  onSelect: (item: TechItem) => void;
}

/**
 * Interactive Three.js 3D node constellation visualizing Nimesh's verified skills
 * arranged across 3 orbital rings with pointer parallax and clickable 3D nodes.
 */
export function TechConstellationCanvas({
  items,
  activeId,
  onSelect,
}: TechConstellationCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelect);

  itemsRef.current = items;
  activeIdRef.current = activeId;
  onSelectRef.current = onSelect;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = container.clientWidth || 500;
    const h = container.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 6.2);

    const constellation = new THREE.Group();
    scene.add(constellation);

    // Draw subtle orbital ring guides
    [1.35, 2.25, 3.15].forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 0.008, r + 0.008, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0xe85d2a : 0xd9a441,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.36;
      constellation.add(ring);
    });

    // Build interactive 3D spheres for each verified technology
    const nodeEntries: { mesh: THREE.Mesh; item: TechItem; basePos: THREE.Vector3 }[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.14, 18, 18);

    const currentItems = itemsRef.current;
    currentItems.forEach((item, idx) => {
      const radius = item.orbitRing === 1 ? 1.35 : item.orbitRing === 2 ? 2.25 : 3.15;
      const angle = (idx / currentItems.length) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.58;
      const y = Math.sin(angle * 2.0) * 0.55;

      const mat = new THREE.MeshBasicMaterial({
        color: item.id === activeIdRef.current ? 0xe85d2a : 0xf4f1ea,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(x, y, z);
      constellation.add(mesh);
      nodeEntries.push({ mesh, item, basePos: new THREE.Vector3(x, y, z) });
    });

    // Connect adjacent constellation nodes
    const lineVerts: number[] = [];
    for (let i = 0; i < nodeEntries.length; i++) {
      const a = nodeEntries[i].basePos;
      const b = nodeEntries[(i + 1) % nodeEntries.length].basePos;
      const c = nodeEntries[(i + 3) % nodeEntries.length].basePos;
      lineVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      lineVerts.push(a.x, a.y, a.z, c.x, c.y, c.z);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xd9a441,
      transparent: true,
      opacity: 0.2,
    });
    constellation.add(new THREE.LineSegments(lineGeo, lineMat));

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const tilt = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      tilt.x = pointerNdc.x * 0.24;
      tilt.y = pointerNdc.y * 0.16;
    };

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(nodeEntries.map((n) => n.mesh));
      if (hits[0]) {
        const found = nodeEntries.find((n) => n.mesh === hits[0].object);
        if (found) onSelectRef.current(found.item);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth || 500;
      const nh = container.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObs.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        constellation.rotation.y = t * 0.14 + tilt.x;
        constellation.rotation.x = 0.15 + tilt.y;
      }

      nodeEntries.forEach(({ mesh, item }) => {
        const isActive = item.id === activeIdRef.current;
        const targetScale = isActive ? 1.65 : 1.0;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.color.setHex(
          isActive ? 0xe85d2a : item.orbitRing === 1 ? 0xd9a441 : 0xf4f1ea
        );
      });

      renderer.render(scene, camera);
      if (!reducedMotion) rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      resizeObs.disconnect();
      sphereGeo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      nodeEntries.forEach((n) => (n.mesh.material as THREE.Material).dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [items]);

  return (
    <div
      ref={hostRef}
      data-cursor="EXPLORE"
      aria-label="Interactive 3D skill constellation — click any glowing node to inspect"
      className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] sm:h-[340px]"
    />
  );
}
