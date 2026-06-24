import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Box3, MathUtils, Vector3, type Group } from "three";
import type { WebGPURenderer } from "three/webgpu";
import type { Controls } from "../game/Controls";
import { loadPlayerAssets, type PlayerAssets } from "../assets/AssetLoader";
import { useGameState } from "../game/GameState";
import { AnimationController } from "./AnimationController";
import { PlayerController } from "./PlayerController";

function Placeholder() {
  return (
    <group>
      <mesh castShadow position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.32, 1.05, 6, 12]} />
        <meshStandardMaterial color="#59442d" roughness={0.92} />
      </mesh>
      <mesh castShadow position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.25, 18, 12]} />
        <meshStandardMaterial color="#9a7351" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 2.02, 0]} scale={[1.65, .18, 1.65]}>
        <cylinderGeometry args={[0.26, 0.42, 0.35, 18]} />
        <meshStandardMaterial color="#3b2a1c" roughness={1} />
      </mesh>
    </group>
  );
}

function PlaceholderInteraction({
  controls,
  enabled,
}: {
  controls: Controls;
  enabled: boolean;
}) {
  const { nearLetter, objectiveCompleted, readLetter } = useGameState();
  const interactionLatch = useRef(false);

  useFrame(() => {
    const pressed = controls.pressed("KeyE");
    if (
      enabled &&
      nearLetter &&
      !objectiveCompleted &&
      pressed &&
      !interactionLatch.current
    ) {
      readLetter();
    }
    interactionLatch.current = pressed;
  });
  return null;
}

export const Player = forwardRef<Group, { controls: Controls; enabled: boolean }>(
  function Player({ controls, enabled }, forwardedRef) {
    const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer;
    const { nearLetter, objectiveCompleted, readLetter, setInteractionInProgress } =
      useGameState();
    const internalRef = useRef<Group>(null);
    const [assets, setAssets] = useState<PlayerAssets>({ model: null, animations: {} });
    const [assetsLoaded, setAssetsLoaded] = useState(false);
    const [movementLocked, setMovementLocked] = useState(false);

    useEffect(() => {
      let active = true;
      loadPlayerAssets(renderer).then((loaded) => {
        if (!active) return;
        setAssets(loaded);
        setAssetsLoaded(true);
      });
      return () => {
        active = false;
      };
    }, [renderer]);

    const modelTransform = useMemo(() => {
      if (!assets.model) return { scale: 1, offsetY: 0 };
      const bounds = new Box3().setFromObject(assets.model);
      const size = bounds.getSize(new Vector3());
      const scale = size.y > 0 ? MathUtils.clamp(1.9 / size.y, 0.01, 10) : 1;
      return { scale, offsetY: -bounds.min.y * scale };
    }, [assets.model]);

    const setRefs = (node: Group | null) => {
      internalRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    return (
      <>
        <group ref={setRefs} position={[0, 0, 9]} rotation={[0, Math.PI, 0]}>
          {assets.model ? (
            <primitive
              object={assets.model}
              scale={modelTransform.scale}
              position={[0, modelTransform.offsetY, 0]}
            />
          ) : (
            <Placeholder />
          )}
        </group>
        <PlayerController
          target={internalRef}
          controls={controls}
          enabled={enabled}
          movementLocked={movementLocked}
        />
        {assets.model ? (
          <AnimationController
            model={assets.model}
            clips={assets.animations}
            controls={controls}
            enabled={enabled}
            nearLetter={nearLetter}
            objectiveCompleted={objectiveCompleted}
            setMovementLocked={setMovementLocked}
            onPickUpStart={() => setInteractionInProgress(true)}
            onPickUpComplete={() => {
              setInteractionInProgress(false);
              readLetter();
            }}
          />
        ) : (
          assetsLoaded && <PlaceholderInteraction controls={controls} enabled={enabled} />
        )}
      </>
    );
  }
);
