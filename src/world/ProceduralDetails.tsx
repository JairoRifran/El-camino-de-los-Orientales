import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useTexture } from "@react-three/drei";
import {
  Object3D,
  type InstancedMesh,
} from "three";
import { SCENE, TEXTURE_PATHS } from "../config/scene-config";
import { sampleImageData, useTextureImageData } from "../utils/image-data";

type Detail = {
  x: number;
  z: number;
  yaw: number;
  scale: number;
  tint: number;
};

function seededDetails(count: number, salt: number): Detail[] {
  return Array.from({ length: count }, (_, i) => {
    const a = Math.sin((i + 1) * (12.9898 + salt)) * 43758.5453;
    const b = Math.sin((i + 1) * (78.233 + salt)) * 23421.631;
    const c = Math.sin((i + 1) * (41.117 + salt)) * 19543.127;
    return {
      x: (a - Math.floor(a) - 0.5) * 36,
      z: (b - Math.floor(b) - 0.5) * 36,
      yaw: (c - Math.floor(c)) * Math.PI * 2,
      scale: 0.65 + (a - Math.floor(a)) * 0.75,
      tint: b - Math.floor(b),
    };
  }).filter(({ x, z }) => Math.hypot(x - 3.7, z + 0.4) > 3.2);
}

function isOutsidePath(detail: Detail, pathMaskData: ImageData | null) {
  if (!pathMaskData) return true;
  const mask = sampleImageData(
    pathMaskData,
    detail.x / SCENE.GROUND_SIZE + 0.5,
    detail.z / SCENE.GROUND_SIZE + 0.5
  );
  return mask < 0.25;
}

function useDetailMatrices(
  ref: RefObject<InstancedMesh | null>,
  details: Detail[],
  branch: boolean
) {
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();

    details.forEach((detail, i) => {
      dummy.position.set(detail.x, branch ? 0.055 : 0.07, detail.z);
      dummy.rotation.set(
        branch ? Math.PI / 2 + (detail.tint - 0.5) * 0.16 : 0,
        detail.yaw,
        branch ? (detail.tint - 0.5) * 0.35 : 0
      );
      dummy.scale.setScalar(detail.scale);
      if (!branch) dummy.scale.y *= 0.48;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [branch, details, ref]);
}

export function ProceduralDetails() {
  const pathMask = useTexture(TEXTURE_PATHS.pathMask);
  const pathMaskData = useTextureImageData(pathMask);
  const rocks = useMemo(
    () => seededDetails(46, 0.7).filter((detail) => isOutsidePath(detail, pathMaskData)),
    [pathMaskData]
  );
  const branches = useMemo(
    () => seededDetails(24, 2.3).filter((detail) => isOutsidePath(detail, pathMaskData)),
    [pathMaskData]
  );
  const rockRef = useRef<InstancedMesh>(null);
  const branchRef = useRef<InstancedMesh>(null);
  useDetailMatrices(rockRef, rocks, false);
  useDetailMatrices(branchRef, branches, true);

  return (
    <group>
      <instancedMesh ref={rockRef} args={[undefined, undefined, rocks.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color="#625b4e" roughness={0.98} />
      </instancedMesh>
      <instancedMesh ref={branchRef} args={[undefined, undefined, branches.length]} castShadow>
        <cylinderGeometry args={[0.025, 0.045, 0.8, 7]} />
        <meshStandardMaterial color="#4a3525" roughness={1} />
      </instancedMesh>
    </group>
  );
}
