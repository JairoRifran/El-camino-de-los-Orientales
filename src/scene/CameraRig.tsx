import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { MathUtils, Vector3, type Group, type PerspectiveCamera } from "three";
import type { Controls } from "../game/Controls";

const CAMERA_DISTANCE = 6.4;
const CAMERA_HEIGHT = 2.55;
const CAMERA_FOV = 52;
const LOOK_AT_HEIGHT = 1.25;
const LOOK_AHEAD_DISTANCE = 1.15;

export function CameraRig({ target, controls }: { target: RefObject<Group | null>; controls: Controls }) {
  const camera = useThree((state) => state.camera);
  const perspectiveCamera = camera as PerspectiveCamera;
  const lookAt = useMemo(() => new Vector3(), []);
  const desired = useMemo(() => new Vector3(), []);
  const forward = useMemo(() => new Vector3(), []);
  const initialized = useRef(false);

  useFrame((_, delta) => {
    const player = target.current;
    if (!player) return;
    const yaw = player.rotation.y + Math.PI + controls.yawOffset;
    desired.set(
      player.position.x + Math.sin(yaw) * CAMERA_DISTANCE,
      player.position.y + CAMERA_HEIGHT + controls.pitch * 2.2,
      player.position.z + Math.cos(yaw) * CAMERA_DISTANCE
    );

    if (!initialized.current) {
      camera.position.copy(desired);
      initialized.current = true;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-delta * 5));
    }

    forward.set(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
    lookAt.set(
      player.position.x + forward.x * LOOK_AHEAD_DISTANCE,
      player.position.y + LOOK_AT_HEIGHT,
      player.position.z + forward.z * LOOK_AHEAD_DISTANCE
    );
    camera.lookAt(lookAt);
    perspectiveCamera.fov = MathUtils.lerp(
      perspectiveCamera.fov,
      CAMERA_FOV,
      1 - Math.exp(-delta * 4)
    );
    perspectiveCamera.updateProjectionMatrix();
  });
  return null;
}
