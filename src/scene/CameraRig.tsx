import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import { MathUtils, Vector3, type Group, type PerspectiveCamera } from "three";
import type { Controls } from "../game/Controls";

export function CameraRig({ target, controls }: { target: RefObject<Group | null>; controls: Controls }) {
  const camera = useThree((state) => state.camera);
  const perspectiveCamera = camera as PerspectiveCamera;
  const lookAt = useMemo(() => new Vector3(), []);
  const desired = useMemo(() => new Vector3(), []);

  useFrame((_, delta) => {
    const player = target.current;
    if (!player) return;
    const yaw = player.rotation.y + Math.PI + controls.yawOffset;
    const distance = 6.8;
    desired.set(
      player.position.x + Math.sin(yaw) * distance,
      player.position.y + 2.7 + controls.pitch * 4,
      player.position.z + Math.cos(yaw) * distance
    );
    camera.position.lerp(desired, 1 - Math.exp(-delta * 4.2));
    lookAt.set(player.position.x, player.position.y + 1.15, player.position.z);
    camera.lookAt(lookAt);
    perspectiveCamera.fov = MathUtils.lerp(perspectiveCamera.fov, 48, 1 - Math.exp(-delta * 3));
    perspectiveCamera.updateProjectionMatrix();
  });
  return null;
}
