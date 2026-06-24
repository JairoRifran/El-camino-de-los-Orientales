import { useGameState } from "../game/GameState";

export function HUD() {
  const { objectiveCompleted } = useGameState();
  return (
    <aside className="hud">
      <div className="hud-label">Objetivo actual</div>
      <p>{objectiveCompleted ? "Seguir el marcador del camino" : "Leer la carta junto al fogón"}</p>
      <div className="hud-status">{objectiveCompleted ? "MEMORIA DESPERTADA" : "CAMINO INICIADO"}</div>
    </aside>
  );
}
