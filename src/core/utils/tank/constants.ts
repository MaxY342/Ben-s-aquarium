import * as THREE from "three";

/* Tank metres: x -0.45..0.45, y 0..0.40, z -0.2..0.2 */
export const WATER_Y = 0.383;
export const GLASS_LAYER = 1;
export const SHADER_DEFINES = { WATER_Y: WATER_Y.toFixed(4) };

export const sharedUniforms = {
  uLookTime: { value: 0 },
  uPower: { value: 0.03 }, // lamp brightness, 0..1
  uTankInverse: { value: new THREE.Matrix4() },
};
