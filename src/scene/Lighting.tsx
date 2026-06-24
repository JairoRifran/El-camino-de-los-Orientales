import { LIGHTING } from "../config/scene-config";

export function Lighting() {
  return (
    <>
      <ambientLight color="#9b8a6e" intensity={0.38} />
      <directionalLight
        castShadow
        color="#ffd69a"
        intensity={3.2}
        position={LIGHTING.sunPosition}
        shadow-mapSize-width={LIGHTING.shadowMapSize}
        shadow-mapSize-height={LIGHTING.shadowMapSize}
        shadow-bias={LIGHTING.shadowBias}
        shadow-normalBias={LIGHTING.shadowNormalBias}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-24, 24, 24, -24, LIGHTING.shadowNear, LIGHTING.shadowFar]}
        />
      </directionalLight>
    </>
  );
}
