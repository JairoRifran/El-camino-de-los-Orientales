export function HistoricalProps() {
  return (
    <group position={[6.2, 0.1, 1.5]} rotation={[0, -0.45, 0]}>
      <mesh castShadow position={[0, 0.65, 0]}>
        <boxGeometry args={[2.5, 0.18, 1.15]} />
        <meshStandardMaterial color="#4a3020" roughness={1} />
      </mesh>
      {[-1, 1].map((x) => (
        <mesh key={x} castShadow position={[x, 0.45, 0.68]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.085, 8, 20]} />
          <meshStandardMaterial color="#332218" roughness={1} />
        </mesh>
      ))}
      <mesh castShadow position={[-1.8, 0.6, 0]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[1.7, 0.09, 0.1]} />
        <meshStandardMaterial color="#4b311f" />
      </mesh>
    </group>
  );
}
