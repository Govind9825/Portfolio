"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneState } from "@/lib/page-config";
import { buildLayout } from "./scene-states";

type Props = { state: SceneState; count: number; still: boolean };

const MAX_EDGES = 1200;
const tmp = new THREE.Object3D();
const glow = new THREE.Color();

/**
 * Instanced glowing nodes + line edges. Positions damp toward the active
 * layout every frame, so a state change morphs instead of jumping.
 */
export function NodeGraph({ state, count, still }: Props) {
  const group = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.LineSegments>(null);

  const layout = useMemo(() => buildLayout(state, count), [state, count]);
  const current = useMemo(() => Float32Array.from(buildLayout("network", count).positions), [count]);
  const phase = useMemo(() => Float32Array.from({ length: count }, (_, i) => (i * 2.399) % (Math.PI * 2)), [count]);
  const linePos = useMemo(() => new Float32Array(MAX_EDGES * 2 * 3), []);
  const colorTarget = useMemo(() => new THREE.Color(), []);

  // HDR colour (>1) so bloom picks up nodes but not the page.
  useEffect(() => {
    colorTarget.set(layout.color).multiplyScalar(2.2);
  }, [layout.color, colorTarget]);

  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((s, dt) => {
    const g = group.current;
    const mesh = nodes.current;
    const seg = lines.current;
    if (!g || !mesh || !seg) return;
    const d = Math.min(dt, 0.05);
    const t = s.clock.elapsedTime;
    const k = still ? 1 : 1 - Math.exp(-d * 2.6); // damping toward target

    // Morph positions.
    const target = layout.positions;
    for (let i = 0; i < count * 3; i++) current[i] += (target[i] - current[i]) * k;

    for (let i = 0; i < count; i++) {
      const pulse = still ? 1 : 1 + Math.sin(t * 1.4 + phase[i]) * 0.25;
      tmp.position.set(current[i * 3], current[i * 3 + 1], current[i * 3 + 2]);
      tmp.scale.setScalar(pulse);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Edges follow the moving nodes.
    const e = layout.edges;
    const edgeCount = Math.min(e.length / 2, MAX_EDGES);
    for (let m = 0; m < edgeCount; m++) {
      const a = e[m * 2] * 3;
      const b = e[m * 2 + 1] * 3;
      linePos[m * 6] = current[a];
      linePos[m * 6 + 1] = current[a + 1];
      linePos[m * 6 + 2] = current[a + 2];
      linePos[m * 6 + 3] = current[b];
      linePos[m * 6 + 4] = current[b + 1];
      linePos[m * 6 + 5] = current[b + 2];
    }
    const geo = seg.geometry;
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    geo.setDrawRange(0, edgeCount * 2);

    // Colour + opacity ease.
    const nodeMat = mesh.material as THREE.MeshBasicMaterial;
    nodeMat.color.lerp(colorTarget, k);
    const lineMat = seg.material as THREE.LineBasicMaterial;
    glow.copy(colorTarget).multiplyScalar(0.45);
    lineMat.color.lerp(glow, k);
    lineMat.opacity += (layout.edgeOpacity - lineMat.opacity) * k;

    // Mouse parallax + idle spin + scroll drift.
    if (!still) {
      const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);
      const ry = t * layout.spin + pointer.current.x * 0.35 + scroll * 0.6;
      const rx = pointer.current.y * 0.2 + scroll * 0.25;
      g.rotation.y += (ry - g.rotation.y) * (1 - Math.exp(-d * 3));
      g.rotation.x += (rx - g.rotation.x) * (1 - Math.exp(-d * 3));
      g.position.y = scroll * 0.6;
    }
  });

  return (
    <group ref={group}>
      <instancedMesh ref={nodes} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial toneMapped={false} color="#ffb547" />
      </instancedMesh>
      <lineSegments ref={lines} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePos, 3]} />
        </bufferGeometry>
        <lineBasicMaterial transparent opacity={0} toneMapped={false} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
