import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";

/**
 * Trofeo procedural: cuerpo + copa + base, todo construido con primitivas.
 * Rota suave en idle, con luz ambiental + spotlights dorados.
 * Reacciona al cursor con un cabeceo suave (lerp).
 */

function Trophy() {
  const groupRef = useRef<THREE.Group>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    g.rotation.y += dt * 0.35;
    if (reduced.current) return;
    const targetTiltX = mouseRef.current.y * 0.18;
    const targetTiltZ = mouseRef.current.x * 0.12;
    g.rotation.x += (targetTiltX - g.rotation.x) * dt * 2.4;
    g.rotation.z += (targetTiltZ - g.rotation.z) * dt * 2.4;
  });

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        metalness: 1,
        roughness: 0.15,
        emissive: 0x4a2f00,
        emissiveIntensity: 0.25,
      }),
    [],
  );

  const darkGoldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x8b6914,
        metalness: 1,
        roughness: 0.4,
      }),
    [],
  );

  const baseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x2a1407,
        metalness: 0.5,
        roughness: 0.5,
      }),
    [],
  );

  return (
    <group ref={groupRef} position={[0, -1.5, 0]} scale={0.78}>
      {/* Base */}
      <mesh material={baseMat} position={[0, 0, 0]}>
        <cylinderGeometry args={[1.4, 1.6, 0.5, 32]} />
      </mesh>
      <mesh material={darkGoldMat} position={[0, 0.32, 0]}>
        <cylinderGeometry args={[1.42, 1.42, 0.08, 32]} />
      </mesh>

      {/* Tallo */}
      <mesh material={goldMat} position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.18, 0.35, 0.9, 24]} />
      </mesh>

      {/* Copa principal */}
      <mesh material={goldMat} position={[0, 1.95, 0]}>
        <cylinderGeometry args={[1.05, 0.55, 1.6, 32]} />
      </mesh>

      {/* Borde superior */}
      <mesh material={darkGoldMat} position={[0, 2.75, 0]}>
        <torusGeometry args={[1.05, 0.1, 16, 48]} />
      </mesh>

      {/* Asas */}
      <mesh material={goldMat} position={[1.05, 1.95, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.5, 0.13, 12, 36, Math.PI]} />
      </mesh>
      <mesh material={goldMat} position={[-1.05, 1.95, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.5, 0.13, 12, 36, Math.PI]} />
      </mesh>

      {/* Esfera decorativa superior (el "mundo") */}
      <mesh material={goldMat} position={[0, 3.05, 0]}>
        <sphereGeometry args={[0.32, 32, 32]} />
      </mesh>

      {/* Estrellas alrededor del cuello */}
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            material={darkGoldMat}
            position={[Math.cos(angle) * 0.95, 1.4, Math.sin(angle) * 0.95]}
          >
            <sphereGeometry args={[0.06, 8, 8]} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function TrophyScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.2, 8.5], fov: 32 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 6, 5]} intensity={1.9} color={0xfff2c0} castShadow />
      <directionalLight position={[-4, 3, 2]} intensity={1.1} color={0xffd166} />
      <pointLight position={[0, -2, 4]} intensity={0.85} color={0xff7a1a} />
      <pointLight position={[0, 4, 3]} intensity={0.7} color={0xffe082} />
      <Suspense fallback={null}>
        <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.35}>
          <Trophy />
        </Float>
        <Environment preset="sunset" />
      </Suspense>
    </Canvas>
  );
}
