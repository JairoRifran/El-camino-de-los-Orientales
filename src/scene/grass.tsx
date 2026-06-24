import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useGLTF } from "@react-three/drei";
import {
  InstancedBufferAttribute,
  Object3D,
  RepeatWrapping,
  Vector2,
  type Group,
  type InstancedMesh,
  type Texture,
} from "three";
import { GRASS, SCENE, TEXTURE_PATHS } from "../config/scene-config";
import { buildGrassMaterial } from "../materials/grass-material";
import { useUniform, useUniformColor } from "../utils/use-uniform";
import { useTextureImageData, sampleImageData } from "../utils/image-data";
import { extractFirstMeshGeometry } from "../utils/mesh-geometry";
import { generateInstanceSeeds } from "../utils/instance-seeds";
import type { DebugMode } from "../types";
import { uniform } from "three/tsl";

const GLOBAL_GRASS_HEIGHT = 0.74;

const GAMEPLAY_CLEARINGS = [
  {
    start: { x: -3.2, z: 14.6 },
    end: { x: 3.5, z: -0.4 },
    radius: 2.2,
    height: 0.28,
  },
  {
    start: { x: -3.2, z: 14.8 },
    end: { x: -3.2, z: 5.2 },
    radius: 2.15,
    height: 0.3,
  },
  {
    start: { x: 3.5, z: -0.4 },
    end: { x: -5, z: -8 },
    radius: 2,
    height: 0.34,
  },
] as const;

const GAMEPLAY_AREAS = [
  { x: 3.7, z: -0.4, radius: 4.6, height: 0.22 },
  { x: 2.4, z: 1.4, radius: 3.1, height: 0.2 },
  { x: -5, z: -8, radius: 3.2, height: 0.28 },
] as const;

function gameplayHeightAt(x: number, z: number) {
  let factor = 1;
  for (const { start, end, radius, height } of GAMEPLAY_CLEARINGS) {
    const segmentX = end.x - start.x;
    const segmentZ = end.z - start.z;
    const segmentLengthSq = segmentX * segmentX + segmentZ * segmentZ;
    const along = Math.max(
      0,
      Math.min(
        1,
        ((x - start.x) * segmentX + (z - start.z) * segmentZ) /
          segmentLengthSq
      )
    );
    const closestX = start.x + segmentX * along;
    const closestZ = start.z + segmentZ * along;
    const distance = Math.hypot(x - closestX, z - closestZ);
    if (distance < radius) {
      const edgeBlend = Math.max(0, Math.min(1, distance / radius));
      factor = Math.min(factor, height + (1 - height) * edgeBlend * edgeBlend);
    }
  }
  for (const area of GAMEPLAY_AREAS) {
    const distance = Math.hypot(x - area.x, z - area.z);
    if (distance < area.radius) {
      const edgeBlend = Math.max(0, Math.min(1, distance / area.radius));
      factor = Math.min(
        factor,
        area.height + (1 - area.height) * edgeBlend * edgeBlend
      );
    }
  }
  return factor;
}

type Props = {
  playerTarget: RefObject<Group | null>;
  density: number;
  scale: number;
  heightVariation: number;
  heightNoiseScale: number;
  rootColor: string;
  tipColor: string;
  rootColorB: string;
  tipColorB: string;
  colorVariation: number;
  colorPatchScale: number;
  macroVariation: number;
  macroScale: number;
  windStrength: number;
  windSpeed: number;
  windAngle: number;
  gustScale: number;
  turbulence: number;
  flutter: number;
  projection: number;
  debugMode: DebugMode;
  translucency: boolean;
  fresnel: boolean;
  groundColorMap: Texture;
  noiseMap: Texture;
  pathMask: Texture;
};

export function Grass({
  playerTarget,
  density,
  scale,
  heightVariation,
  heightNoiseScale,
  rootColor,
  tipColor,
  rootColorB,
  tipColorB,
  colorVariation,
  colorPatchScale,
  macroVariation,
  macroScale,
  windStrength,
  windSpeed,
  windAngle,
  gustScale,
  turbulence,
  flutter,
  projection,
  debugMode,
  translucency,
  fresnel,
  groundColorMap,
  noiseMap,
  pathMask,
}: Props) {
  const camera = useThree((state) => state.camera);
  const { scene } = useGLTF(TEXTURE_PATHS.grassBlades);
  const { geometry, height: bladeHeight } = useMemo(
    () => extractFirstMeshGeometry(scene),
    [scene]
  );

  const pathMaskData = useTextureImageData(pathMask);

  const heightVariationU = useUniform(heightVariation);
  const heightNoiseScaleU = useUniform(heightNoiseScale);
  const rootU = useUniformColor(rootColor);
  const tipU = useUniformColor(tipColor);
  const rootBU = useUniformColor(rootColorB);
  const tipBU = useUniformColor(tipColorB);
  const colorVariationU = useUniform(colorVariation);
  const colorPatchScaleU = useUniform(colorPatchScale);
  const macroVariationU = useUniform(macroVariation);
  const macroScaleU = useUniform(macroScale);
  const windStrengthU = useUniform(windStrength);
  const windSpeedU = useUniform(windSpeed);
  const windAngleU = useUniform(windAngle);
  const gustScaleU = useUniform(gustScale);
  const turbulenceU = useUniform(turbulence);
  const flutterU = useUniform(flutter);
  const projectionU = useUniform(projection);
  const translucencyU = useUniform(translucency ? 1 : 0);
  const fresnelU = useUniform(fresnel ? 1 : 0);
  const playerPositionU = useMemo(() => uniform(new Vector2(0, 9)), []);
  const cameraPositionU = useMemo(() => uniform(new Vector2(-3.2, 14.6)), []);

  useFrame(() => {
    const player = playerTarget.current;
    if (player) playerPositionU.value.set(player.position.x, player.position.z);
    cameraPositionU.value.set(camera.position.x, camera.position.z);
  });

  useEffect(() => {
    noiseMap.wrapS = noiseMap.wrapT = RepeatWrapping;
    noiseMap.needsUpdate = true;
  }, [noiseMap]);

  const material = useMemo(
    () =>
      buildGrassMaterial({
        bladeHeight,
        debugMode,
        textures: { groundColorMap, noiseMap, pathMask },
        uniforms: {
          heightVariation: heightVariationU,
          heightNoiseScale: heightNoiseScaleU,
          rootColor: rootU,
          tipColor: tipU,
          rootColorB: rootBU,
          tipColorB: tipBU,
          colorVariation: colorVariationU,
          colorPatchScale: colorPatchScaleU,
          macroVariation: macroVariationU,
          macroScale: macroScaleU,
          windStrength: windStrengthU,
          windSpeed: windSpeedU,
          windAngle: windAngleU,
          gustScale: gustScaleU,
          turbulence: turbulenceU,
          flutter: flutterU,
          projection: projectionU,
          translucencyEnabled: translucencyU,
          fresnelEnabled: fresnelU,
          playerPosition: playerPositionU,
          cameraGroundPosition: cameraPositionU,
        },
      }),
    [
      bladeHeight,
      debugMode,
      groundColorMap,
      noiseMap,
      pathMask,
      heightVariationU,
      heightNoiseScaleU,
      rootU,
      tipU,
      rootBU,
      tipBU,
      colorVariationU,
      colorPatchScaleU,
      macroVariationU,
      macroScaleU,
      windStrengthU,
      windSpeedU,
      windAngleU,
      gustScaleU,
      turbulenceU,
      flutterU,
      projectionU,
      translucencyU,
      fresnelU,
      playerPositionU,
      cameraPositionU,
    ]
  );

  const seeds = useMemo(
    () => generateInstanceSeeds(GRASS.MAX_INSTANCES, SCENE.GROUND_SIZE),
    []
  );

  // Per-instance attributes the wind shader needs, set on the shared geometry
  // once so they exist when the material's `attribute(...)` nodes compile:
  //  - aOrigin: the blade's world XZ. The travelling gust wave is sampled here,
  //    so each blade reads the wind at its own location (sampling positionWorld
  //    in the vertex stage collapsed to the same value for every instance, which
  //    is why the whole field moved in lockstep).
  //  - aFacing: cos/sin of the blade's yaw, used to counter-rotate the world-space
  //    bend into the blade's local frame so every blade bends the same world way.
  useMemo(() => {
    if (!geometry) return;
    const origin = new Float32Array(GRASS.MAX_INSTANCES * 2);
    const facing = new Float32Array(GRASS.MAX_INSTANCES * 2);
    for (let i = 0; i < GRASS.MAX_INSTANCES; i++) {
      origin[i * 2 + 0] = seeds[i * 3 + 0];
      origin[i * 2 + 1] = seeds[i * 3 + 1];
      const yaw = seeds[i * 3 + 2];
      facing[i * 2 + 0] = Math.cos(yaw);
      facing[i * 2 + 1] = Math.sin(yaw);
    }
    geometry.setAttribute("aOrigin", new InstancedBufferAttribute(origin, 2));
    geometry.setAttribute("aFacing", new InstancedBufferAttribute(facing, 2));
  }, [geometry, seeds]);

  const ref = useRef<InstancedMesh>(null!);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new Object3D();

    for (let i = 0; i < density; i++) {
      const x = seeds[i * 3 + 0];
      const z = seeds[i * 3 + 1];

      // The path mask is drawn on the ground via GPU texture sampling, where
      // texture.flipY (default true) means uv.v reads source-image row (1 - v).
      // getImageData here is top-origin and ignores flipY, so we must sample the
      // same source row the GPU lands on: z/size + 0.5 (no V inversion).
      const maskValue = pathMaskData
        ? sampleImageData(
            pathMaskData,
            x / SCENE.GROUND_SIZE + 0.5,
            z / SCENE.GROUND_SIZE + 0.5
          )
        : 0;
      const edgeJitter = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const onPath = maskValue + (edgeJitter - 0.5) * 0.3 > 0.5;

      // Keep the authored field dense while making the playable routes read as
      // naturally trampled grass rather than hard-edged empty corridors.
      const gameplayHeight = gameplayHeightAt(x, z);
      const pathHeight = onPath ? 0.18 : 1;
      const heightScale = Math.min(gameplayHeight, pathHeight);
      const widthScale = 0.72 + heightScale * 0.28;

      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, seeds[i * 3 + 2], 0);
      dummy.scale.set(
        scale * widthScale,
        scale * GLOBAL_GRASS_HEIGHT * heightScale,
        scale * widthScale
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.count = density;
    mesh.instanceMatrix.needsUpdate = true;
  }, [density, scale, seeds, pathMaskData]);

  if (!geometry) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, GRASS.MAX_INSTANCES]}
      receiveShadow
      frustumCulled={false}
    />
  );
}

useGLTF.preload(TEXTURE_PATHS.grassBlades);
