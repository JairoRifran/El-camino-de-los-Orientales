import { MeshStandardNodeMaterial } from "three/webgpu";
import {
  color as tslColor,
  float,
  mix,
  normalMap as tslNormalMap,
  positionLocal,
  smoothstep,
  texture as tslTexture,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import type { Texture } from "three";
import { SCENE } from "../config/scene-config";
import type { FloatUniform } from "../utils/use-uniform";

export type GroundMaterialParams = {
  textures: {
    grassColor: Texture;
    grassNormal: Texture;
    grassRoughness: Texture;
    dirtColor: Texture;
    dirtNormal: Texture;
    dirtRoughness: Texture;
    dirtAO: Texture;
    dirtHeight: Texture;
    dirtMetallic: Texture;
    pathMask: Texture;
    noiseMap: Texture;
  };
  uniforms: {
    pathDepth: FloatUniform;
    dirtBump: FloatUniform;
  };
};

export function buildGroundMaterial({
  textures,
  uniforms,
}: GroundMaterialParams): MeshStandardNodeMaterial {
  const m = new MeshStandardNodeMaterial();

  const planeUV = uv();
  const tiledUV = planeUV.mul(SCENE.TEXTURE_REPEAT);
  const dirtUV = planeUV.mul(12.0).add(vec2(0.23, 0.41));
  const worldXZ = planeUV.sub(0.5).mul(SCENE.GROUND_SIZE);

  const maskRaw = tslTexture(textures.pathMask, planeUV).r;

  const edgeNoise = tslTexture(textures.noiseMap, planeUV.mul(6.0)).r;
  const broadNoise = tslTexture(
    textures.noiseMap,
    planeUV.mul(1.7).add(vec2(0.17, 0.43))
  ).r;
  const fineNoise = tslTexture(
    textures.noiseMap,
    planeUV.mul(15.0).add(vec2(0.61, 0.09))
  ).r;
  const noiseBreakup = edgeNoise.sub(0.5).mul(0.25);

  const dirtH = tslTexture(textures.dirtHeight, dirtUV).r;
  const heightBias = dirtH.sub(0.5).mul(0.35);

  const adjustedMask = maskRaw.add(noiseBreakup).add(heightBias);
  const dirtWeight = smoothstep(0.35, 0.55, adjustedMask);

  const grassRGB = tslTexture(textures.grassColor, tiledUV).rgb;
  const dirtRGB = tslTexture(textures.dirtColor, dirtUV).rgb;
  const dryEarth = tslColor(0x776342);
  const mutedGreen = tslColor(0x596344);
  const dampEarth = tslColor(0x40382d);
  const ashEarth = tslColor(0x39352f);
  const grassTint = mix(mutedGreen, grassRGB, float(0.3));
  const dryVariation = mix(grassTint, dryEarth, broadNoise.mul(0.46));
  const groundBase = dryVariation.mul(fineNoise.mul(0.12).add(0.84));

  const campDistance = worldXZ.sub(vec2(3.7, -0.4)).length();
  const campNoise = edgeNoise.sub(0.5).mul(1.4);
  const campWear = smoothstep(
    float(6.2),
    float(1.4),
    campDistance.add(campNoise)
  );
  const ashDistance = worldXZ.sub(vec2(3.7, -0.4)).length();
  const ashMask = smoothstep(float(1.5), float(0.22), ashDistance);

  const routeStart = vec2(0, 9);
  const routeVector = vec2(3.7, -0.4).sub(routeStart);
  const routePoint = worldXZ.sub(routeStart);
  const routeT = routePoint
    .dot(routeVector)
    .div(routeVector.dot(routeVector))
    .clamp(0, 1);
  const routeClosest = routeStart.add(routeVector.mul(routeT));
  const routeOffset = worldXZ.sub(routeClosest);
  const routeLength = routeVector.length();
  const signedSide = routeOffset
    .dot(vec2(routeVector.y.negate(), routeVector.x))
    .div(routeLength);
  const wheelDistance = signedSide.abs().sub(0.68).abs();
  const wheelTracks = smoothstep(float(0.2), float(0.035), wheelDistance)
    .mul(smoothstep(float(0.02), float(0.12), routeT))
    .mul(smoothstep(float(0.98), float(0.88), routeT))
    .mul(edgeNoise.mul(0.42).add(0.58));

  const gradedDirt = mix(dryEarth, dirtRGB, float(0.2));
  const blendedColor = mix(groundBase, gradedDirt, dirtWeight);
  const campColor = mix(blendedColor, dampEarth, campWear.mul(0.68));
  const trackedColor = mix(campColor, dampEarth, wheelTracks.mul(0.56));
  const finalGroundColor = mix(trackedColor, ashEarth, ashMask.mul(0.82));

  const dirtAOSample = tslTexture(textures.dirtAO, dirtUV).r;
  const softenedDirtAO = mix(float(1), dirtAOSample, float(0.34));
  const aoFactor = mix(float(1.0), softenedDirtAO, dirtWeight);
  m.colorNode = finalGroundColor.mul(aoFactor);

  const grassNormalDecoded = tslNormalMap(
    tslTexture(textures.grassNormal, tiledUV)
  );
  const dirtNormalDecoded = tslNormalMap(
    tslTexture(textures.dirtNormal, dirtUV),
    vec2(0.18, 0.18)
  );
  m.normalNode = mix(
    grassNormalDecoded as unknown as ReturnType<typeof vec3>,
    dirtNormalDecoded as unknown as ReturnType<typeof vec3>,
    dirtWeight
  );

  const grassR = tslTexture(textures.grassRoughness, tiledUV).r;
  const dirtR = tslTexture(textures.dirtRoughness, dirtUV).r;
  m.roughnessNode = mix(grassR, dirtR, dirtWeight)
    .add(campWear.mul(0.08))
    .sub(wheelTracks.mul(0.12))
    .clamp(0.48, 1);

  const dirtMetal = tslTexture(textures.dirtMetallic, dirtUV).r;
  m.metalnessNode = dirtMetal.mul(dirtWeight);

  const dirtBumpAmount = dirtH
    .sub(0.5)
    .mul(uniforms.dirtBump)
    .mul(dirtWeight)
    .mul(0.55);
  const pathDepression = dirtWeight.mul(uniforms.pathDepth);
  const compactedTracks = wheelTracks.mul(0.035);
  const campCompression = campWear.mul(0.018);
  const verticalOffset = dirtBumpAmount
    .sub(pathDepression)
    .sub(compactedTracks)
    .sub(campCompression);
  m.positionNode = positionLocal.add(
    vec3(float(0), float(0), verticalOffset)
  );

  return m;
}
