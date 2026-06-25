import { LIGHTING } from "../config/scene-config";

export function Lighting() {
  return (
    <>
      <ambientLight color="#a39278" intensity={0.42} />
      <directionalLight
        castShadow
        color="#ffd69a"
        intensity={2.85}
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
