"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const ACCENT = "#58a6ff";
const ACCENT2 = "#3fb950";
const BODY = "#e6edf3";
const DARK = "#0d1420";

function Gear({
  position,
  radius = 0.9,
  teeth = 10,
  speed = 0.6,
  color = ACCENT,
}: {
  position: [number, number, number];
  radius?: number;
  teeth?: number;
  speed?: number;
  color?: string;
}) {
  const ref = useRef<THREE.Group>(null);
  const toothGeo = useMemo(() => new THREE.BoxGeometry(radius * 0.26, radius * 0.26, 0.22), [radius]);
  const teethMeshes = useMemo(() => {
    return Array.from({ length: teeth }).map((_, i) => {
      const angle = (i / teeth) * Math.PI * 2;
      const r = radius * 1.08;
      return (
        <mesh
          key={i}
          geometry={toothGeo}
          position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
          rotation={[0, 0, angle]}
        />
      );
    });
  }, [teeth, radius, toothGeo]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed;
  });

  return (
    <group ref={ref} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, 0.22, 32]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.35} emissive={color} emissiveIntensity={0.15} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.32, radius * 0.32, 0.3, 24]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      <group rotation={[Math.PI / 2, 0, 0]}>{teethMeshes}</group>
    </group>
  );
}

function Wheel({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x += delta * 4;
  });
  return (
    <mesh ref={ref} position={position} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.32, 0.32, 0.24, 20]} />
      <meshStandardMaterial color="#0d1420" roughness={0.6} />
    </mesh>
  );
}

const PARTICLE_COUNT = 14;

/** Small puff-of-exhaust / spark trail behind the car — purely cosmetic. */
function ExhaustTrail({ carRef, active }: { carRef: React.RefObject<THREE.Group | null>; active: boolean }) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const state = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({ life: 0, x: 0, y: -0.3, z: 0 }))
  );
  const spawnTimer = useRef(0);
  const nextSlot = useRef(0);

  useFrame((_, delta) => {
    const carX = carRef.current ? carRef.current.position.x : 0;
    spawnTimer.current += delta;
    if (active && carRef.current && spawnTimer.current > 0.045) {
      spawnTimer.current = 0;
      const i = nextSlot.current;
      nextSlot.current = (i + 1) % PARTICLE_COUNT;
      state.current[i] = {
        life: 0.55,
        x: carX - 1.1 + (Math.random() - 0.5) * 0.1,
        y: -0.22 + Math.random() * 0.1,
        z: (Math.random() - 0.5) * 0.6,
      };
    }
    state.current.forEach((p, i) => {
      const mesh = meshRefs.current[i];
      if (!mesh) return;
      if (p.life <= 0) {
        mesh.visible = false;
        return;
      }
      p.life -= delta;
      p.x -= delta * 0.5;
      p.y += delta * 0.35;
      mesh.visible = true;
      mesh.position.set(p.x, p.y, p.z);
      const t = Math.max(0, p.life / 0.55);
      mesh.scale.setScalar(0.05 + (1 - t) * 0.12);
      (mesh.material as THREE.MeshBasicMaterial).opacity = t * 0.5;
    });
  });

  return (
    <group>
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#9fb4c9" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Car({ x }: { x: number }) {
  return (
    <group position={[x, -0.25, 0]}>
      {/* body */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[2.1, 0.45, 0.9]} />
        <meshStandardMaterial color={BODY} metalness={0.3} roughness={0.4} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.1, 0.58, 0]}>
        <boxGeometry args={[1.1, 0.4, 0.8]} />
        <meshStandardMaterial color={ACCENT} metalness={0.2} roughness={0.3} emissive={ACCENT} emissiveIntensity={0.25} />
      </mesh>
      {/* wheels */}
      <Wheel position={[-0.7, -0.1, 0.5]} />
      <Wheel position={[0.7, -0.1, 0.5]} />
      <Wheel position={[-0.7, -0.1, -0.5]} />
      <Wheel position={[0.7, -0.1, -0.5]} />
      {/* headlight glow */}
      <mesh position={[1.05, 0.25, 0.3]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color={ACCENT2} emissive={ACCENT2} emissiveIntensity={2} />
      </mesh>
      <mesh position={[1.05, 0.25, -0.3]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color={ACCENT2} emissive={ACCENT2} emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

export function CarScene({
  variant,
  elapsedRef,
}: {
  variant: "intro" | "ambient";
  elapsedRef?: React.MutableRefObject<number>;
}) {
  const carRef = useRef<THREE.Group>(null);
  const startX = variant === "intro" ? -6 : 0;
  const xRef = useRef(startX);
  const settled = useRef(false);

  useFrame((state, delta) => {
    if (elapsedRef) elapsedRef.current += delta;
    if (variant === "intro") {
      const target = 0;
      xRef.current += (target - xRef.current) * Math.min(1, delta * 1.8);
      if (carRef.current) carRef.current.position.x = xRef.current;

      // a slow cinematic dolly-in while the car arrives, settling once it's close
      if (!settled.current) {
        const dist = Math.abs(target - xRef.current);
        const cam = state.camera;
        cam.position.z += (5.05 - cam.position.z) * Math.min(1, delta * 1.4);
        cam.position.y += (1.05 - cam.position.y) * Math.min(1, delta * 1.4);
        cam.lookAt(0, 0.15, 0);
        if (dist < 0.03) settled.current = true;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 2]} intensity={1.1} />
      <pointLight position={[-3, 2, 2]} intensity={0.6} color={ACCENT} />

      <Gear position={[-2.1, 1.3, -1.5]} radius={0.95} teeth={12} speed={0.5} color={ACCENT} />
      <Gear position={[2.3, -0.6, -1.8]} radius={0.6} teeth={9} speed={-0.8} color={ACCENT2} />
      <Gear position={[2.6, 1.6, -2]} radius={0.4} teeth={8} speed={1.1} color={ACCENT} />

      <group ref={carRef} position={[startX, 0, 0]}>
        <Car x={0} />
      </group>
      <ExhaustTrail carRef={carRef} active={variant === "intro"} />
    </>
  );
}
