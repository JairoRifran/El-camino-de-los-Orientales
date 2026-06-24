export const PLAYER_MODEL_PATH = "/models/player/protagonista.glb";

export async function assetExists(path: string) {
  try {
    const response = await fetch(path, { method: "HEAD" });
    return response.ok && response.headers.get("content-type") !== "text/html";
  } catch {
    return false;
  }
}
