import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";

import type { RouletteSlot, SlotType } from "./RouletteWheel";

type Props = {
  slots: RouletteSlot[];
  onSpinEnd: (result: RouletteSlot) => void;
  spinning: boolean;
  onSpinStart: () => void;
  disabled: boolean;
};

const TAU = Math.PI * 2;
const norm = (a: number) => {
  a = a % TAU;
  return a < 0 ? a + TAU : a;
};
const shortestAngleDelta = (from: number, to: number) => {
  const a = norm(from);
  const b = norm(to);
  let d = b - a;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

const SLOT_COLORS_3D: Record<SlotType, string> = {
  rock: "#7a1f1f",
  paper: "#2e5170",
  scissors: "#1f5a35",
  joker: "#d6a335",
};

function WheelScene({ slots, onSpinEnd, spinning, onSpinStart, disabled }: Props) {
  const total = slots.length;
  const slotAngle = TAU / total;

  const wheelGroup = useRef<THREE.Group>(null);
  const ballGroup = useRef<THREE.Group>(null);

  // Animation state refs
  const anim = useRef<{
    start: number;
    duration: number;
    startWheel: number;
    finalWheel: number;
    startBall: number;
    // Ball angle on the track
    ballOrbit: number;
    targetIndex: number;
    phase3BaseBall: number | null;
  } | null>(null);

  // Precompute pocket transforms
  const pocketData = useMemo(() => {
    const rOuter = 1.45;
    const rInner = 1.0;
    const width = 0.22;
    const height = 0.07;
    const depth = 0.55;

    return slots.map((s, i) => {
      const a = (i + 0.5) * slotAngle;
      // pockets sit on the wheel face near the rim
      const r = (rOuter + rInner) / 2;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      const rotY = a;
      return {
        index: i,
        type: s.type,
        position: new THREE.Vector3(x, 0.071, z),
        rotationY: rotY,
        size: new THREE.Vector3(width, height, depth),
      };
    });
  }, [slots, slotAngle]);

  const startSpin = useCallback(() => {
    if (disabled || spinning) return;
    onSpinStart();

    const targetIndex = Math.floor(Math.random() * total);
    const fullRotations = (5 + Math.random() * 3) * TAU;

    // Pointer is "north" (positive Z axis in our setup). We want the chosen pocket center to end at +Z.
    const targetCenter = (targetIndex + 0.5) * slotAngle;
    const finalWheel = -targetCenter + fullRotations;

    // Ball starts somewhere on track and orbits opposite direction
    const startBall = anim.current?.ballOrbit ?? 0;

    anim.current = {
      start: performance.now(),
      duration: 4200 + Math.random() * 1400,
      startWheel: wheelGroup.current?.rotation.y ?? 0,
      finalWheel,
      startBall,
      ballOrbit: startBall,
      targetIndex,
      phase3BaseBall: null,
    };
  }, [disabled, spinning, onSpinStart, slotAngle, total]);

  useEffect(() => {
    // Expose click-to-spin via window hook if needed while testing
    // (no-op)
  }, []);

  useFrame(() => {
    const st = anim.current;
    if (!st || !wheelGroup.current || !ballGroup.current) return;

    const now = performance.now();
    const t = Math.min((now - st.start) / st.duration, 1);
    const w = easeOutCubic(t);
    const wheel = st.startWheel + (st.finalWheel - st.startWheel) * w;
    wheelGroup.current.rotation.y = wheel;

    // Ball: 3 phases
    const p1 = 0.62;
    const p2 = 0.86;

    // Track radii
    const rOuter = 1.72;
    const rPocket = 1.28;

    let ballAngle = st.ballOrbit;
    let r = rOuter;
    let y = 0.18;

    if (t < p1) {
      // Fast orbit opposite direction
      const speed = 14.5; // rad/sec-ish feel
      ballAngle = st.startBall - speed * (t * st.duration / 1000);
      r = rOuter;
      y = 0.18;
    } else if (t < p2) {
      // Decelerate and start drifting inward
      const tt = (t - p1) / (p2 - p1);
      const slow = easeOutQuint(tt);
      const base = st.startBall - 14.5 * (p1 * st.duration / 1000);
      const extra = -5.0 * slow; // less orbiting
      ballAngle = base + extra;
      r = THREE.MathUtils.lerp(rOuter, rPocket + 0.12, slow);
      y = THREE.MathUtils.lerp(0.18, 0.13, slow);
    } else {
      // Settle into the chosen pocket without teleport: blend from current to target
      const tt = (t - p2) / (1 - p2);

      // Stable final pocket world angle: wheel rotation + pocket local angle (center)
      const pocketLocal = (st.targetIndex + 0.5) * slotAngle;
      const finalPocketWorld = st.finalWheel + pocketLocal;

      if (st.phase3BaseBall === null) {
        st.phase3BaseBall = norm(ballAngle);
      }
      const base = st.phase3BaseBall;
      const d = shortestAngleDelta(base, finalPocketWorld);
      ballAngle = base + d * easeOutQuint(tt);

      // Drop and a tiny rattle
      const drop = easeOutQuint(tt);
      r = THREE.MathUtils.lerp(rPocket + 0.12, rPocket, drop);
      y = THREE.MathUtils.lerp(0.13, 0.095, drop);
      const rattle = (1 - drop) * 0.06 * Math.sin(tt * 18);
      ballAngle += rattle;
    }

    st.ballOrbit = ballAngle;

    // Position ball in world (it does NOT rotate with the wheel while on outer track)
    const x = Math.sin(ballAngle) * r;
    const z = Math.cos(ballAngle) * r;
    ballGroup.current.position.set(x, y, z);

    // Little spin for specular movement
    ballGroup.current.rotation.y += 0.06;

    if (t >= 1) {
      // Snap & finish
      wheelGroup.current.rotation.y = norm(st.finalWheel);
      anim.current = null;
      onSpinEnd(slots[st.targetIndex]);
    }
  });

  return (
    <group>
      {/* Table felt plane */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#2b0e12" roughness={1} metalness={0} />
      </mesh>

      {/* Wheel */}
      <group ref={wheelGroup} position={[0, 0.02, 0]}>
        {/* Base wood */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.55, 1.62, 0.14, 96]} />
          <meshStandardMaterial color="#2a1310" roughness={0.85} metalness={0.05} />
        </mesh>

        {/* Metallic rim */}
        <mesh castShadow receiveShadow position={[0, 0.09, 0]}>
          <cylinderGeometry args={[1.78, 1.78, 0.08, 128, 1, true]} />
          <meshStandardMaterial
            color="#bfc4c9"
            metalness={1}
            roughness={0.22}
            envMapIntensity={1.2}
          />
        </mesh>

        {/* Inner cone */}
        <mesh castShadow receiveShadow position={[0, 0.095, 0]}>
          <cylinderGeometry args={[0.55, 1.05, 0.16, 96]} />
          <meshStandardMaterial
            color="#d1a24b"
            metalness={0.6}
            roughness={0.25}
            envMapIntensity={1.0}
          />
        </mesh>

        {/* Pocket ring face */}
        <mesh castShadow receiveShadow position={[0, 0.11, 0]}>
          <cylinderGeometry args={[1.50, 1.10, 0.06, 128, 1, true]} />
          <meshStandardMaterial color="#141416" roughness={0.9} metalness={0.1} />
        </mesh>

        {/* Pockets */}
        {pocketData.map((p) => (
          <group
            key={p.index}
            position={[p.position.x, p.position.y, p.position.z]}
            rotation={[0, p.rotationY, 0]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[p.size.x, p.size.y, p.size.z]} />
              <meshStandardMaterial
                color={SLOT_COLORS_3D[p.type]}
                roughness={0.55}
                metalness={0.08}
              />
            </mesh>
            {/* Divider fret (thin metal) */}
            <mesh castShadow receiveShadow position={[p.size.x * 0.62, 0.02, 0]}>
              <boxGeometry args={[0.03, 0.11, p.size.z * 1.08]} />
              <meshStandardMaterial color="#c9c4ba" metalness={1} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ball */}
      <group ref={ballGroup}>
        <mesh castShadow>
          <sphereGeometry args={[0.07, 32, 32]} />
          <meshStandardMaterial
            color="#f3f4f6"
            metalness={0.95}
            roughness={0.12}
            envMapIntensity={1.2}
          />
        </mesh>
      </group>

      {/* Pointer */}
      <mesh position={[0, 0.30, 1.92]} castShadow>
        <coneGeometry args={[0.07, 0.18, 24]} />
        <meshStandardMaterial color="#d6a335" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Lights */}
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[3, 5, 2]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-2.5, 2.5, 2.5]} intensity={0.9} color="#ffdfb5" />
      <pointLight position={[2.0, 1.8, -2.5]} intensity={0.6} color="#ffd08a" />

      <Environment preset="city" />

      {/* Invisible click target */}
      <mesh
        position={[0, 0.18, 0]}
        onClick={startSpin}
      >
        <cylinderGeometry args={[2.2, 2.2, 0.7, 64]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}

export default function RouletteWheel3D(props: Props) {
  return (
    <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2.4, 3.3], fov: 38, near: 0.1, far: 50 }}
      >
        <color attach="background" args={["#090506"]} />
        <Float speed={0.2} rotationIntensity={0.15} floatIntensity={0.1}>
          <WheelScene {...props} />
        </Float>
      </Canvas>
    </div>
  );
}
