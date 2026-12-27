import * as THREE from "three";
import fragmentShader from "../../../shaders/glass.frag.glsl?raw";
import vertexShader from "../../../shaders/glass.vert.glsl?raw";
import { overBlending, SHADER_DEFINES, sharedUniforms } from "../../";

export function createGlassMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...overBlending,
    defines: { ...SHADER_DEFINES },
    fragmentShader,
    uniforms: sharedUniforms,
    vertexShader,
  });
}
