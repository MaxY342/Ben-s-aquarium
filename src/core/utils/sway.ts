import type { Material } from "three";
import * as THREE from "three";
import swayShader from "../../shaders/swayVertex.glsl?raw";

export const U = {
  uPush: { value: 0.05 },
  uRadius: { value: 0.07 },
  uRayDirection: { value: new THREE.Vector3(0, 0, -1) },
  uRayOrigin: { value: new THREE.Vector3() },
  uTime: { value: 0 },
};

export function patch(mat: Material, stiffness = 1): void {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U, { uStiff: { value: stiffness } });
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        ${swayShader}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        applySway(transformed);`,
      );
  };

  mat.customProgramCacheKey = () => `sway${stiffness}`;
}
