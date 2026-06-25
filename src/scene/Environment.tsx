import { Environment as DreiEnvironment, useTexture } from "@react-three/drei";
import { EquirectangularReflectionMapping } from "three";
import { LIGHTING, TEXTURE_PATHS } from "../config/scene-config";

export function Environment() {
  const sky = useTexture(TEXTURE_PATHS.sky);
  sky.mapping = EquirectangularReflectionMapping;
  return (
    <>
      <fog attach="fog" args={["#978873", 23, 62]} />
      <DreiEnvironment map={sky} background environmentIntensity={LIGHTING.environmentIntensity} />
    </>
  );
}
