import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { Group } from "three";
import { createWebGPURenderer } from "../renderer/webgpu-renderer";
import { Controls } from "./Controls";
import { GameStateContext } from "./GameState";
import { World } from "../scene/World";
import { StartMenu } from "../ui/StartMenu";
import { HUD } from "../ui/HUD";
import { DialoguePanel } from "../ui/DialoguePanel";
import { InteractionPrompt } from "../ui/InteractionPrompt";

export function Game() {
  const [started, setStarted] = useState(false);
  const [nearLetter, setNearLetter] = useState(false);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [interactionInProgress, setInteractionInProgress] = useState(false);
  const [objectiveCompleted, setObjectiveCompleted] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const controls = useMemo(() => new Controls(), []);
  const playerRef = useRef<Group>(null);

  useEffect(() => {
    controls.attach();
    const removePointerLockListener = controls.onPointerLock(setPointerLocked);
    return () => {
      removePointerLockListener();
      controls.detach();
    };
  }, [controls]);

  useEffect(() => {
    if (dialogueOpen && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [dialogueOpen]);

  const state = {
    started,
    nearLetter,
    dialogueOpen,
    interactionInProgress,
    objectiveCompleted,
    startJourney: () => setStarted(true),
    setNearLetter,
    setInteractionInProgress,
    readLetter: () => {
      setDialogueOpen(true);
      setObjectiveCompleted(true);
    },
    closeDialogue: () => setDialogueOpen(false),
  };

  return (
    <GameStateContext.Provider value={state}>
      <main className="game-shell">
        <div className="game-canvas">
          <Canvas
            flat
            shadows
            camera={{ position: [-2.5, 2.9, 14.9], fov: 52, near: 0.2, far: 140 }}
            gl={createWebGPURenderer}
            onCreated={({ gl }) => controls.bindCanvas(gl.domElement)}
          >
            <Suspense fallback={null}>
              <World playerRef={playerRef} controls={controls} enabled={started && !dialogueOpen} />
            </Suspense>
          </Canvas>
        </div>
        <div className="vignette" />
        {!started && <StartMenu />}
        {started && <HUD />}
        {started && nearLetter && !dialogueOpen && !interactionInProgress && !objectiveCompleted && <InteractionPrompt />}
        {dialogueOpen && <DialoguePanel />}
        {started && !dialogueOpen && (
          <div className={`controls-hint ${pointerLocked ? "is-locked" : ""}`}>
            {pointerLocked
              ? "WASD MOVER · SHIFT CORRER · ESC LIBERAR MOUSE"
              : "CLICK EN LA ESCENA PARA CONTROLAR LA CÁMARA"}
          </div>
        )}
      </main>
    </GameStateContext.Provider>
  );
}
