import { AnimationClip, type Group } from "three";
import type { WebGPURenderer } from "three/webgpu";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ASSETS, PLAYER_ANIMATION_FILES } from "./AssetLibrary";
import type { PlayerAnimationName } from "../player/AnimationController";

export const PLAYER_MODEL_PATH = ASSETS.player;

export type PlayerAssets = {
  model: Group | null;
  animations: Partial<Record<PlayerAnimationName, AnimationClip>>;
};

let playerAssetsPromise: Promise<PlayerAssets> | null = null;

export async function assetExists(path: string) {
  try {
    const response = await fetch(path, { method: "HEAD" });
    return response.ok && response.headers.get("content-type") !== "text/html";
  } catch {
    return false;
  }
}

function removeRootMotion(clip: AnimationClip) {
  const cleaned = clip.clone();
  for (const track of cleaned.tracks) {
    if (!track.name.endsWith("Hips.position")) continue;
    const values = track.values;
    if (values.length < 3) continue;
    const initialX = values[0];
    const initialZ = values[2];
    for (let i = 0; i < values.length; i += 3) {
      values[i] = initialX;
      values[i + 2] = initialZ;
    }
  }
  return cleaned;
}

async function loadPlayerAssetsOnce(renderer: WebGPURenderer): Promise<PlayerAssets> {
  if (!(await assetExists(PLAYER_MODEL_PATH))) {
    console.warn("protagonista.glb no encontrado, usando placeholder");
    return { model: null, animations: {} };
  }

  const ktx2Loader = new KTX2Loader()
    .setTranscoderPath("/basis/")
    .detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx2Loader)
    .setMeshoptDecoder(MeshoptDecoder);

  let model: Group | null = null;
  try {
    const protagonist = await loader.loadAsync(PLAYER_MODEL_PATH);
    model = protagonist.scene;
    model.traverse((node) => {
      if ("castShadow" in node) node.castShadow = true;
      if ("receiveShadow" in node) node.receiveShadow = true;
    });
    console.info("Loaded protagonist model.");
  } catch (error) {
    console.warn("No se pudo cargar protagonista.glb, usando placeholder", error);
  }

  const animations: Partial<Record<PlayerAnimationName, AnimationClip>> = {};
  await Promise.all(
    Object.entries(PLAYER_ANIMATION_FILES).map(async ([name, path]) => {
      const animationName = name as PlayerAnimationName;
      try {
        const gltf = await loader.loadAsync(path);
        const clip = gltf.animations.find((candidate) => candidate.tracks.length > 0);
        if (!clip) {
          console.warn(`Animation ${animationName} has no valid clips: ${path}`);
          return;
        }
        animations[animationName] = removeRootMotion(clip);
        console.info(
          `Loaded animation ${animationName} from ${path.split("/").at(-1)}: ${clip.name}`
        );
      } catch (error) {
        console.warn(`Failed to load animation ${animationName} from ${path}`, error);
      }
    })
  );

  ktx2Loader.dispose();
  return { model, animations };
}

export function loadPlayerAssets(renderer: WebGPURenderer) {
  playerAssetsPromise ??= loadPlayerAssetsOnce(renderer);
  return playerAssetsPromise;
}
