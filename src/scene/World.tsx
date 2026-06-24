import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import type { Group } from "three";
import type { Controls } from "../game/Controls";
import { useGameState } from "../game/GameState";
import { DEFAULT_CONTROLS } from "../config/scene-config";
import { Scene as OriginalLandscape } from "./scene";
import { Lighting } from "./Lighting";
import { Environment } from "./Environment";
import { CameraRig } from "./CameraRig";
import { Player } from "../player/Player";
import { CampamentoOriental } from "../world/CampamentoOriental";
import { PathMarkers } from "../world/PathMarkers";

const landscapeDefaults: Omit<typeof DEFAULT_CONTROLS, "toneMapping"> = DEFAULT_CONTROLS;

type Props = {
  playerRef: RefObject<Group | null>;
  controls: Controls;
  enabled: boolean;
};

export function World({ playerRef, controls, enabled }: Props) {
  const { setNearLetter, readLetter, objectiveCompleted } = useGameState();
  const interactionLatch = useRef(false);

  useFrame(() => {
    const player = playerRef.current;
    if (!player) return;
    const distance = player.position.distanceTo({ x: 2.4, y: 0, z: 1.4 });
    const near = distance < 2.25;
    setNearLetter(near);
    const pressed = controls.pressed("KeyE");
    if (enabled && near && pressed && !interactionLatch.current && !objectiveCompleted) readLetter();
    interactionLatch.current = pressed;
  });

  return (
    <>
      <Lighting />
      <Environment />
      <OriginalLandscape
        {...landscapeDefaults}
        density={7500}
        scale={1.45}
        rootColor="#48613a"
        tipColor="#82914d"
        rootColorB="#59613a"
        tipColorB="#a59855"
        colorVariation={0.34}
        macroVariation={0.34}
        windStrength={0.2}
        windSpeed={1.25}
        treeSway={0.45}
      />
      <CampamentoOriental />
      <PathMarkers active={objectiveCompleted} />
      <Player ref={playerRef} controls={controls} enabled={enabled} />
      <CameraRig target={playerRef} controls={controls} />
    </>
  );
}
