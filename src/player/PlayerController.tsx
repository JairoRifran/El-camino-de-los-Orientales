import { useFrame } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import { MathUtils, Vector3, type Group } from "three";
import type { Controls } from "../game/Controls";

export function PlayerController({
  target,
  controls,
  enabled,
  movementLocked,
}: {
  target: RefObject<Group | null>;
  controls: Controls;
  enabled: boolean;
  movementLocked: boolean;
}) {
  const movement = useMemo(() => new Vector3(), []);
  const cameraForward = useMemo(() => new Vector3(), []);
  const cameraRight = useMemo(() => new Vector3(), []);

  useFrame((_, delta) => {
    const player = target.current;
    if (!player || !enabled || movementLocked) return;
    const lateral =
      Number(controls.pressed("KeyD")) - Number(controls.pressed("KeyA"));
    const longitudinal =
      Number(controls.pressed("KeyW")) - Number(controls.pressed("KeyS"));
    cameraForward.set(
      -Math.sin(controls.cameraYaw),
      0,
      -Math.cos(controls.cameraYaw)
    );
    cameraRight.set(
      Math.cos(controls.cameraYaw),
      0,
      -Math.sin(controls.cameraYaw)
    );
    movement
      .copy(cameraForward)
      .multiplyScalar(longitudinal)
      .addScaledVector(cameraRight, lateral);
    if (movement.lengthSq() === 0) return;
    movement.normalize();
    const speed = controls.pressed("ShiftLeft") ? 5.2 : 3.15;
    player.position.addScaledVector(movement, speed * delta);
    player.position.x = MathUtils.clamp(player.position.x, -18.5, 18.5);
    player.position.z = MathUtils.clamp(player.position.z, -18.5, 18.5);
    const walkingBackward =
      controls.pressed("KeyS") &&
      !controls.pressed("KeyW") &&
      !controls.pressed("KeyA") &&
      !controls.pressed("KeyD");
    const targetYaw = walkingBackward
      ? Math.atan2(cameraForward.x, cameraForward.z)
      : Math.atan2(movement.x, movement.z);
    player.rotation.y = MathUtils.lerp(player.rotation.y, targetYaw, 1 - Math.exp(-delta * 12));
  });
  return null;
}
