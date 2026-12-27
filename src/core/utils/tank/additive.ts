import * as THREE from "three";

/** Adds light on top of what is behind it, without ever dulling or covering it. */
export function additive<T extends THREE.Material>(m: T): T {
  m.transparent = true;
  m.depthWrite = false;
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.OneFactor;
  m.blendDst = THREE.OneFactor;
  m.blendSrcAlpha = THREE.ZeroFactor; // keeps the canvas transparent
  m.blendDstAlpha = THREE.OneFactor;
  return m;
}
