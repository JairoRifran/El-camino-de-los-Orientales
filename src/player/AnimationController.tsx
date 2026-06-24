import { useFrame } from "@react-three/fiber";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  AnimationMixer,
  LoopOnce,
  LoopRepeat,
  type AnimationAction,
  type AnimationClip,
  type Group,
} from "three";
import type { Controls } from "../game/Controls";

export type PlayerAnimationName =
  | "idle"
  | "walkForward"
  | "walkBackward"
  | "run"
  | "pickUpStoreBackPocket";

type Props = {
  model: Group;
  clips: Partial<Record<PlayerAnimationName, AnimationClip>>;
  controls: Controls;
  enabled: boolean;
  nearLetter: boolean;
  objectiveCompleted: boolean;
  setMovementLocked: Dispatch<SetStateAction<boolean>>;
  onPickUpStart: () => void;
  onPickUpComplete: () => void;
};

export function AnimationController({
  model,
  clips,
  controls,
  enabled,
  nearLetter,
  objectiveCompleted,
  setMovementLocked,
  onPickUpStart,
  onPickUpComplete,
}: Props) {
  const mixer = useMemo(() => new AnimationMixer(model), [model]);
  const actions = useMemo(() => {
    const next: Partial<Record<PlayerAnimationName, AnimationAction>> = {};
    for (const [name, clip] of Object.entries(clips)) {
      next[name as PlayerAnimationName] = mixer.clipAction(clip);
    }
    return next;
  }, [clips, mixer]);
  const current = useRef<AnimationAction | null>(null);
  const interactionLatch = useRef(false);
  const pickingUp = useRef(false);
  const pickupTimeRemaining = useRef(0);

  const playLoop = useCallback((name: PlayerAnimationName) => {
    const next = actions[name] ?? actions.idle;
    if (!next || current.current === next || pickingUp.current) return;
    current.current?.fadeOut(0.22);
    next.reset().setLoop(LoopRepeat, Infinity).fadeIn(0.22).play();
    current.current = next;
  }, [actions]);

  const completeInteraction = useCallback(() => {
    if (!pickingUp.current) return;
    pickingUp.current = false;
    pickupTimeRemaining.current = 0;
    setMovementLocked(false);
    current.current = null;
    playLoop("idle");
    onPickUpComplete();
  }, [onPickUpComplete, playLoop, setMovementLocked]);

  useEffect(() => {
    playLoop("idle");
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    };
  }, [mixer, model, playLoop]);

  useEffect(() => {
    const onFinished = (event: { action: AnimationAction }) => {
      if (event.action === actions.pickUpStoreBackPocket) completeInteraction();
    };
    mixer.addEventListener("finished", onFinished);
    return () => mixer.removeEventListener("finished", onFinished);
  }, [actions.pickUpStoreBackPocket, completeInteraction, mixer]);

  useFrame((_, delta) => {
    mixer.update(delta);
    if (pickingUp.current) {
      pickupTimeRemaining.current -= delta;
      if (pickupTimeRemaining.current <= 0) {
        completeInteraction();
        interactionLatch.current = controls.pressed("KeyE");
        return;
      }
    }

    const pressedE = controls.pressed("KeyE");
    if (
      enabled &&
      nearLetter &&
      !objectiveCompleted &&
      pressedE &&
      !interactionLatch.current &&
      !pickingUp.current
    ) {
      const pickup = actions.pickUpStoreBackPocket;
      onPickUpStart();
      if (!pickup) {
        console.warn("pickUpStoreBackPocket no disponible; abriendo diálogo sin animación");
        onPickUpComplete();
      } else {
        pickingUp.current = true;
        pickupTimeRemaining.current = pickup.getClip().duration;
        setMovementLocked(true);
        current.current?.fadeOut(0.18);
        pickup.reset().setLoop(LoopOnce, 1);
        pickup.clampWhenFinished = true;
        pickup.fadeIn(0.18).play();
        current.current = pickup;
      }
    }
    interactionLatch.current = pressedE;

    if (!enabled || pickingUp.current) return;
    const forward = controls.pressed("KeyW");
    const backward = controls.pressed("KeyS");
    const sideways = controls.pressed("KeyA") || controls.pressed("KeyD");
    const running = forward && controls.pressed("ShiftLeft");
    if (running) playLoop("run");
    else if (backward && !forward && !sideways) playLoop("walkBackward");
    else if (forward || backward || sideways) playLoop("walkForward");
    else playLoop("idle");
  });

  return null;
}
