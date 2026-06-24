import { STORY_CATALOG } from "./StoryCatalog";

export function getStoryEntry(id: string) {
  return STORY_CATALOG.find((entry) => entry.id === id);
}
