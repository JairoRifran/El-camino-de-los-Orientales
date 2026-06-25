import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, PointLight } from "three";

export function Fire() {
  const flames = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (flames.current) flames.current.scale.y = 0.9 + Math.sin(t * 8) * .12;
    if (light.current) light.current.intensity = 3.4 + Math.sin(t * 11) * .45;
  });
  return (
    <group>
      <group ref={flames} position={[0, .46, 0]} scale={1.12}>
        <mesh>
          <coneGeometry args={[.28, .82, 9]} />
          <meshStandardMaterial color="#ff9a35" emissive="#ff5a12" emissiveIntensity={2.8} />
        </mesh>
        <mesh position={[0, -.08, 0]} scale={.58}>
          <coneGeometry args={[.28, .82, 9]} />
          <meshStandardMaterial color="#ffd36a" emissive="#ff8a20" emissiveIntensity={3} />
        </mesh>
      </group>
      <pointLight ref={light} castShadow color="#ffae57" intensity={3.8} distance={11} position={[0, 1.15, 0]} />
    </group>
  );
}
