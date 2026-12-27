import * as THREE from "three";
import vertexShader from "../../../shaders/effect.vert.glsl?raw";
import { overBlending } from "./blending";
import { SHADER_DEFINES, sharedUniforms } from "./constants";

/** A flat mesh drawn entirely by its fragment shader (rays, backdrop, waterline). */
export function createEffectMesh(
  geometry: THREE.BufferGeometry,
  fragmentShader: string,
  uniforms: Record<string, THREE.IUniform> = {},
): THREE.Mesh {
  return new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      ...overBlending,
      defines: { ...SHADER_DEFINES },
      fragmentShader,
      side: THREE.DoubleSide,
      uniforms: { uLookTime: sharedUniforms.uLookTime, uPower: sharedUniforms.uPower, ...uniforms },
      vertexShader,
    }),
  );
}
