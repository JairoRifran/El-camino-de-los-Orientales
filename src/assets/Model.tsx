import { useGLTF } from "@react-three/drei";

export function Model({ path, scale = 1 }: { path: string; scale?: number }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene} scale={scale} />;
}
