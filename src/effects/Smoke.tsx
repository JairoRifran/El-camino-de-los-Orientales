import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

export function Smoke() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.children.forEach((puff, i) => {
      const cycle = (clock.elapsedTime * .22 + i / 5) % 1;
      puff.position.y = .8 + cycle * 3.2;
      puff.position.x = Math.sin(cycle * 5 + i) * .18 + cycle * .45;
      puff.scale.setScalar(.18 + cycle * .6);
    });
  });
  return (
    <group ref={ref}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[.5, 10, 8]} />
          <meshStandardMaterial color="#7d7468" transparent opacity={.16} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
