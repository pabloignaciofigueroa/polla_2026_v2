import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";

function Podium({ hovered }: { hovered: boolean }) {
  const group = useRef<THREE.Group>(null);
  const firstRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (group.current) {
      // rotación base 0.16 rad/s (más lento = más dramático). Acelera con hover.
      const speed = hovered ? 0.42 : 0.16;
      group.current.rotation.y += dt * speed;
    }
    if (firstRef.current) {
      // El 1º crece levemente al hover (lerp del scale.y).
      const target = hovered ? 1.06 : 1;
      const cur = firstRef.current.scale.y;
      firstRef.current.scale.y = cur + (target - cur) * Math.min(1, dt * 4);
    }
  });

  const goldMat = (
    <meshStandardMaterial color={0xffd700} metalness={1} roughness={0.2} emissive={0x5a4710} emissiveIntensity={0.3} />
  );

  return (
    <group ref={group} position={[0, -1.4, 0]}>
      {/* 1st */}
      <mesh ref={firstRef} position={[0, 1.2, 0]}>
        <boxGeometry args={[1.3, 2.4, 1.3]} />
        {goldMat}
      </mesh>
      {/* 2nd */}
      <mesh position={[-1.6, 0.8, 0]}>
        <boxGeometry args={[1.3, 1.6, 1.3]} />
        <meshStandardMaterial color={0xc0c0c0} metalness={1} roughness={0.3} />
      </mesh>
      {/* 3rd */}
      <mesh position={[1.6, 0.55, 0]}>
        <boxGeometry args={[1.3, 1.1, 1.3]} />
        <meshStandardMaterial color={0xcd7f32} metalness={1} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function PodiumScene() {
  const [hovered, setHovered] = useState(false);
  const reducedRef = useRef(false);
  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <div
      onPointerEnter={() => !reducedRef.current && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ width: "100%", height: 240 }}
    >
      <Canvas
        camera={{ position: [0, 1.5, 7], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ width: "100%", height: 240 }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 4]} intensity={1.3} color={0xffe88a} />
        <Suspense fallback={null}>
          <Podium hovered={hovered} />
          <Environment preset="warehouse" />
        </Suspense>
      </Canvas>
    </div>
  );
}
