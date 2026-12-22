"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";

function FloatingHanger() {
  const groupRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.35;
    groupRef.current.rotation.x = state.pointer.y * 0.25;
    groupRef.current.rotation.z = -state.pointer.x * 0.15;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.12;
  });

  return (
    <group ref={groupRef}>
      {/* Hanger Hook */}
      <mesh position={[0, 1.15, 0]}>
        <torusGeometry args={[0.16, 0.035, 16, 32, Math.PI * 1.3]} />
        <meshStandardMaterial color="#D95D24" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Hanger Shoulders */}
      <mesh position={[-0.55, 0.72, 0]} rotation={[0, 0, 0.42]}>
        <cylinderGeometry args={[0.035, 0.035, 1.25, 16]} />
        <meshStandardMaterial color="#F5F0E6" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0.55, 0.72, 0]} rotation={[0, 0, -0.42]}>
        <cylinderGeometry args={[0.035, 0.035, 1.25, 16]} />
        <meshStandardMaterial color="#F5F0E6" metalness={0.4} roughness={0.35} />
      </mesh>
      {/* Draped Fabric */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[1.45, 1.35, 0.12]} />
        <meshStandardMaterial color="#7C3AED" roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function Admin3DScene() {
  return (
    <div className="h-full w-full">
      <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} />
        <pointLight position={[-3, -2, 3]} intensity={0.6} color="#D95D24" />
        <FloatingHanger />
      </Canvas>
    </div>
  );
}
