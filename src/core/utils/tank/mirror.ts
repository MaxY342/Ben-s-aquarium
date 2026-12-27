import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import vertexShader from "../../../shaders/mirror.vert.glsl?raw";
import { addBlending } from "./blending";
import { sharedUniforms } from "./constants";

let mirrorBusy = false; // stops the mirrors rendering each other

export function createMirror(width: number, height: number, size: number, fragmentShader: string): Reflector {
  const mirror = new Reflector(new THREE.PlaneGeometry(width, height), {
    shader: {
      fragmentShader,
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        uLookTime: { value: 0 },
        uPower: { value: 0 },
      },
      vertexShader,
    },
    textureHeight: size / 2,
    textureWidth: size,
  });
  const material = mirror.material as THREE.ShaderMaterial;
  Object.assign(material, addBlending);
  material.uniforms.uLookTime = sharedUniforms.uLookTime;
  material.uniforms.uPower = sharedUniforms.uPower;

  const render = mirror.onBeforeRender;
  mirror.onBeforeRender = (...args) => {
    if (mirrorBusy) return;
    mirrorBusy = true;
    render.apply(mirror, args);
    mirrorBusy = false;
  };
  mirror.renderOrder = 2;
  return mirror;
}
