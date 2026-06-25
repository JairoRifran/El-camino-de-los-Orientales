import { Fire } from "../effects/Fire";
import { Smoke } from "../effects/Smoke";
import { HistoricalProps } from "./HistoricalProps";

export function CampamentoOriental() {
  return (
    <group>
      <group position={[3.7, 0, -0.4]}>
        <Fire />
        <Smoke />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} castShadow position={[Math.cos(angle) * .56, .12, Math.sin(angle) * .56]}>
              <dodecahedronGeometry args={[.18, 0]} />
              <meshStandardMaterial color="#5b5145" roughness={1} />
            </mesh>
          );
        })}
      </group>
      <group position={[2.4, 0, 1.4]} rotation={[0, -0.25, 0]}>
        <mesh castShadow position={[0, .08, 0]}>
          <boxGeometry args={[.72, .1, .5]} />
          <meshStandardMaterial color="#6e4b2d" roughness={1} />
        </mesh>
        <mesh castShadow position={[0, .16, 0]}>
          <boxGeometry args={[.62, .035, .42]} />
          <meshStandardMaterial
            color="#b59a6a"
            emissive="#5a4526"
            emissiveIntensity={0.18}
            roughness={.95}
          />
        </mesh>
      </group>
      <group position={[-1.5, 0, -4.5]}>
        <mesh castShadow position={[-1.1, 1.1, 0]} rotation={[0, 0, -.58]}>
          <cylinderGeometry args={[.07, .1, 2.7, 8]} />
          <meshStandardMaterial color="#49301f" />
        </mesh>
        <mesh castShadow position={[1.1, 1.1, 0]} rotation={[0, 0, .58]}>
          <cylinderGeometry args={[.07, .1, 2.7, 8]} />
          <meshStandardMaterial color="#49301f" />
        </mesh>
        <mesh position={[0, 1.35, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[2.55, 1.3]} />
          <meshStandardMaterial color="#8a785a" roughness={1} side={2} />
        </mesh>
      </group>
      <HistoricalProps />
    </group>
  );
}
