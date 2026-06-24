import { WebGPURenderer } from "three/webgpu";
import { ACESFilmicToneMapping } from "three";

type RendererProps = ConstructorParameters<typeof WebGPURenderer>[0];

export async function createWebGPURenderer(props: unknown) {
  const renderer = new WebGPURenderer(props as RendererProps);
  await renderer.init();
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  return renderer;
}
