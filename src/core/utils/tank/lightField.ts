import type * as THREE from "three";
import lightField from "../../../shaders/lightField.glsl?raw";
import { sharedUniforms } from "../../";

/** Adds the in-water lighting to a material. Returns a function that undoes it. */
export function addLightField(mat: THREE.Material): () => void {
  const compile = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey;

  mat.onBeforeCompile = (shader, renderer) => {
    compile.call(mat, shader, renderer); // keeps the sway patch
    Object.assign(shader.uniforms, sharedUniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTankPos;\nuniform mat4 uTankInverse;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvTankPos = (uTankInverse * modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${lightField}`)
      .replace("#include <opaque_fragment>", "outgoingLight = tankShade(outgoingLight, vTankPos);\n#include <opaque_fragment>");
  };
  mat.customProgramCacheKey = () => `${key.call(mat)}-tank`;
  mat.needsUpdate = true;

  return () => {
    mat.onBeforeCompile = compile;
    mat.customProgramCacheKey = key;
    mat.needsUpdate = true;
  };
}
