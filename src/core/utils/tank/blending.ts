import * as THREE from "three";

/** Premultiplied: rgb can add light (alpha 0) or cover what is behind (alpha > 0). */
export const overBlending = {
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  depthWrite: false,
  transparent: true,
} as const;

/** Only ever adds light, and leaves the canvas alpha alone. */
export const addBlending = {
  blendDst: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  depthWrite: false,
  transparent: true,
} as const;
