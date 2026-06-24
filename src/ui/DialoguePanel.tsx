import { useGameState } from "../game/GameState";
import { STORY_CATALOG } from "../narrative/StoryCatalog";

export function DialoguePanel() {
  const { closeDialogue } = useGameState();
  const story = STORY_CATALOG[0];
  return (
    <div className="dialogue-backdrop">
      <article className="dialogue-panel">
        <div className="eyebrow">Carta junto al fogón</div>
        <h2>{story.title}</h2>
        <p>{story.text}</p>
        <button onClick={closeDialogue}>CONTINUAR →</button>
      </article>
    </div>
  );
}
