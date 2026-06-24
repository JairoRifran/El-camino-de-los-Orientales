import { createContext, useContext } from "react";

export type GameState = {
  started: boolean;
  nearLetter: boolean;
  dialogueOpen: boolean;
  interactionInProgress: boolean;
  objectiveCompleted: boolean;
  startJourney: () => void;
  setNearLetter: (near: boolean) => void;
  setInteractionInProgress: (active: boolean) => void;
  readLetter: () => void;
  closeDialogue: () => void;
};

export const GameStateContext = createContext<GameState | null>(null);

export function useGameState() {
  const state = useContext(GameStateContext);
  if (!state) throw new Error("useGameState must be used inside Game");
  return state;
}
