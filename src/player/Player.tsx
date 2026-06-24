import { forwardRef, useEffect, useRef, useState } from "react";
import { useGLTF } from "@react-three/drei";
import type { Group } from "three";
import type { Controls } from "../game/Controls";
import { PLAYER_MODEL_PATH, assetExists } from "../assets/AssetLoader";
import { PlayerController } from "./PlayerController";

function ProtagonistModel() {
  const { scene } = useGLTF(PLAYER_MODEL_PATH);
  return <primitive object={scene} scale={1} />;
}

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

export const Player = forwardRef<Group, { controls: Controls; enabled: boolean }>(
  function Player({ controls, enabled }, forwardedRef) {
    const internalRef = useRef<Group>(null);
    const [hasModel, setHasModel] = useState(false);

    useEffect(() => {
      assetExists(PLAYER_MODEL_PATH).then(setHasModel);
    }, []);

    const setRefs = (node: Group | null) => {
      internalRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    return (
      <>
        <group ref={setRefs} position={[0, 0, 9]} rotation={[0, Math.PI, 0]}>
          {hasModel ? <ProtagonistModel /> : <Placeholder />}
        </group>
        <PlayerController target={internalRef} controls={controls} enabled={enabled} />
      </>
    );
  }
);
