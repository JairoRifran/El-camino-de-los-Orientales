import { useGameState } from "../game/GameState";

export function StartMenu() {
  const { startJourney } = useGameState();
  return (
    <section className="start-menu">
      <div className="start-content">
        <div className="eyebrow">Una aventura por la memoria del Uruguay</div>
        <h1>El Camino de los Orientales</h1>
        <p className="subtitle">El viento recuerda. El camino espera.</p>
        <button className="primary-button" onClick={startJourney}>Comenzar viaje</button>
      </div>
    </section>
  );
}
