"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { CREST_POINTS } from "@/lib/academy/crest";
import { academyScroll } from "@/lib/academy/scroll-state";

/**
 * The crest, extruded from the film's own outline.
 *
 * This is one of the two WebGL moments in the experience: a heavy gold mark
 * turning slowly, ringed by a crimson orbit and a few satellites, all of which
 * answer to scroll progress and the pointer.
 */

function useCrestGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    CREST_POINTS.forEach(([x, y], i) => {
      // scale the -1..1 outline into a ~2.1 unit tall mark
      const px = x * 0.92;
      const py = y * 1.05;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    });
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      curveSegments: 2,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 2,
      steps: 1,
    });
    geometry.center();
    return geometry;
  }, []);
}

function Crest() {
  const geometry = useCrestGeometry();
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const { progress, pointerX, pointerY } = academyScroll;
    const d = Math.min(delta, 0.05);

    // the mark turns with the page and leans toward the pointer
    const targetY = progress * 2.1 + pointerX * 0.34;
    const targetX = -pointerY * 0.24 + Math.sin(progress * 3.1) * 0.08;
    g.rotation.y += (targetY - g.rotation.y) * d * 3.2;
    g.rotation.x += (targetX - g.rotation.x) * d * 3.2;
    g.position.y = Math.sin(progress * 6.4) * 0.05;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#D9B978"
          metalness={0.55}
          roughness={0.3}
          clearcoat={0.85}
          clearcoatRoughness={0.28}
          emissive="#6a4a12"
          emissiveIntensity={0.16}
          envMapIntensity={1.7}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[geometry, 24]} />
        <lineBasicMaterial color="#f6e3b0" transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

function Orbit() {
  const ring = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (ring.current) {
      ring.current.rotation.z += d * 0.12;
      ring.current.rotation.x = -0.42 + academyScroll.pointerY * 0.1;
      ring.current.rotation.y = 0.18 + academyScroll.pointerX * 0.12;
    }
    if (dots.current) dots.current.rotation.y += d * 0.24;
  });

  const satellites = useMemo(
    () =>
      [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2;
        return {
          key: i,
          position: [Math.cos(a) * 1.42, Math.sin(a) * 1.42, Math.sin(a * 2) * 0.12] as [
            number,
            number,
            number,
          ],
          size: i % 2 === 0 ? 0.035 : 0.022,
        };
      }),
    [],
  );

  return (
    <group>
      <group ref={ring}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.4, 0.0035, 8, 240]} />
          <meshBasicMaterial color="#a61229" transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0.6]} scale={1.16}>
          <torusGeometry args={[1.4, 0.0018, 6, 200]} />
          <meshBasicMaterial color="#c9a35f" transparent opacity={0.36} />
        </mesh>
      </group>
      <group ref={dots}>
        {satellites.map((s) => (
          <mesh key={s.key} position={s.position}>
            <sphereGeometry args={[s.size, 14, 14]} />
            <meshBasicMaterial color={s.key % 2 === 0 ? "#a61229" : "#c9a35f"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Rig() {
  useFrame(({ camera }) => {
    const { pointerX, pointerY, progress } = academyScroll;
    const targetX = pointerX * 0.22;
    const targetY = -pointerY * 0.16;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z = 4.3 - progress * 0.5;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function EmblemScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.8]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 4.3], fov: 38 }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3.2, 4.5, 4]} intensity={2.4} color="#fff3dd" />
      <directionalLight position={[-4, -1.6, 2.4]} intensity={1.5} color="#a61229" />
      <pointLight position={[0, -3, 1.6]} intensity={5} color="#e4591f" distance={9} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={5} position={[0, 5, -4]} scale={[14, 10, 1]} color="#fffaf0" />
        <Lightformer intensity={2.4} position={[-7, 1, 3]} scale={[9, 6, 1]} color="#a61229" />
        <Lightformer intensity={2} position={[7, -1, 3]} scale={[9, 6, 1]} color="#efd9a8" />
        <Lightformer intensity={1.4} position={[0, -6, 2]} scale={[10, 4, 1]} color="#f7f2e7" />
      </Environment>

      <Crest />
      <Orbit />
      <Rig />
    </Canvas>
  );
}
