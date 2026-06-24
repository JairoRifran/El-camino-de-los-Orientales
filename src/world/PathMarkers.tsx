export function PathMarkers({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <group position={[-5, 0, -8]}>
      <mesh position={[0, .9, 0]} castShadow>
        <cylinderGeometry args={[.06, .09, 1.8, 8]} />
        <meshStandardMaterial color="#4a3020" />
      </mesh>
      <mesh position={[0, 1.65, 0]}>
        <sphereGeometry args={[.14, 12, 8]} />
        <meshStandardMaterial color="#d4a655" emissive="#7d4d15" emissiveIntensity={1.4} />
      </mesh>
      <pointLight color="#d9a250" intensity={2.2} distance={5} position={[0, 1.7, 0]} />
    </group>
  );
}
