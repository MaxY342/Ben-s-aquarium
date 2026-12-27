import * as THREE from "three";
import swayShader from "../../shaders/swayVertex.glsl?raw";

const TEXTURE_WIDTH = 512; // must match swayVertex.glsl
const RADIUS = 0.07; // cursor reach, in tank metres
const PUSH = 0.05; // bend at the contact point, in tank metres

type Feel = { spring: number; damping: number; push: number };

const DEFAULT_FEEL: Feel = { damping: 6, push: 1, spring: 55 };
const FEELS: [RegExp, Feel][] = [
  [/cabomba|myriophyllum|pogostemon|fill_right_low$/, { damping: 4, push: 1.2, spring: 30 }],
  [/crypto_tiger|arrow_lime|pink_flamingo/, { damping: 6, push: 0.9, spring: 45 }],
  [/samolus|hadi|lobelia|anubias|lotus|nymphaea|carpet/, { damping: 14, push: 0.45, spring: 110 }],
];

const uniforms = {
  uBend: { value: null as THREE.DataTexture | null },
  uTime: { value: 0 },
};

export function patch(mat: THREE.Material): void {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${swayShader}`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\napplySway(transformed);");
  };
  mat.customProgramCacheKey = () => "stem-sway";
  mat.needsUpdate = true;
}

export function createSway(model: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.stems && o.geometry.attributes._stem) meshes.push(o);
  });
  if (meshes.length === 0) console.warn("sway: no stem data found. Is this the new fishtank.glb?");

  let count = 1;
  for (const m of meshes) {
    count = Math.max(count, m.userData.stemStart + m.userData.stems.length / 6);
  }

  const roots = new Float32Array(count * 3);
  const axes = new Float32Array(count * 3); // tip - root
  const velocity = new Float32Array(count * 2);
  const feels: Feel[] = new Array<Feel>(count).fill(DEFAULT_FEEL);
  const rows = Math.ceil(count / TEXTURE_WIDTH);
  const data = new Float32Array(TEXTURE_WIDTH * rows * 4);
  for (let i = 0; i < count; i++) {
    data[i * 4 + 2] = 0.7;
    data[i * 4 + 3] = 0.1;
  }

  const patched = new Set<THREE.Material>();
  for (const mesh of meshes) {
    const stems = mesh.userData.stems as number[];
    const start = mesh.userData.stemStart as number;
    const feel = FEELS.find(([re]) => re.test(mesh.name))?.[1] ?? DEFAULT_FEEL;

    for (let j = 0; j < stems.length / 6; j++) {
      const i = start + j;
      for (let k = 0; k < 3; k++) {
        roots[i * 3 + k] = stems[j * 6 + k];
        axes[i * 3 + k] = stems[j * 6 + 3 + k] - stems[j * 6 + k];
      }
      data[i * 4 + 3] = Math.hypot(axes[i * 3], axes[i * 3 + 1], axes[i * 3 + 2]);
      feels[i] = feel;
    }

    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!patched.has(mat)) {
        patch(mat);
        patched.add(mat);
      }
    }
  }

  const texture = new THREE.DataTexture(data, TEXTURE_WIDTH, rows, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;

  const inverse = new THREE.Matrix4();
  const ray = new THREE.Ray();

  /** worldRay is null when the cursor is away; the springs then settle back. */
  function update(worldRay: THREE.Ray | null, delta: number, time: number): void {
    uniforms.uTime.value = time;
    uniforms.uBend.value = texture;

    if (worldRay) {
      // work in tank space, so the model can be scaled, moved or rotated freely
      model.updateWorldMatrix(true, false);
      ray.copy(worldRay).applyMatrix4(inverse.copy(model.matrixWorld).invert());
    }
    const { origin: o, direction: d } = ray;

    const dt = Math.min(delta, 0.05);
    const steps = Math.max(1, Math.ceil(dt * 120));
    const h = dt / steps;

    for (let i = 0; i < count; i++) {
      const texel = i * 4;
      let targetX = 0;
      let targetZ = 0;

      if (worldRay) {
        const ux = axes[i * 3],
          uy = axes[i * 3 + 1],
          uz = axes[i * 3 + 2];
        const wx = roots[i * 3] - o.x,
          wy = roots[i * 3 + 1] - o.y,
          wz = roots[i * 3 + 2] - o.z;
        const uu = ux * ux + uy * uy + uz * uz;
        const b = ux * d.x + uy * d.y + uz * d.z;
        const dw = d.x * wx + d.y * wy + d.z * wz;
        const uw = ux * wx + uy * wy + uz * wz;

        // closest point on the whole stem to the cursor ray (0 = root, 1 = tip)
        const t = THREE.MathUtils.clamp((b * dw - uw) / Math.max(uu - b * b, 1e-9), 0, 1);
        const qx = wx + ux * t,
          qy = wy + uy * t,
          qz = wz + uz * t;
        const along = qx * d.x + qy * d.y + qz * d.z;
        const ax = qx - d.x * along,
          ay = qy - d.y * along,
          az = qz - d.z * along;
        const dist = Math.hypot(ax, ay, az);

        if (along > 0 && dist < RADIUS) {
          const f = 1 - THREE.MathUtils.smoothstep(dist, 0, RADIUS);
          const a = Math.max(t, 0.3);
          const limit = Math.min(1, (4 * a) / (3 - a)); // keeps the tip from flying off
          const length = data[texel + 3];
          const push = Math.min(PUSH, 0.3 * length) * f * limit * feels[i].push;
          const flat = Math.hypot(ax, az);
          targetX = flat > 1e-5 ? (ax / flat) * push : push;
          targetZ = flat > 1e-5 ? (az / flat) * push : 0;
          data[texel + 2] += (a - data[texel + 2]) * Math.min(1, dt * 12);
        }
      }

      const { spring, damping } = feels[i];
      let x = data[texel],
        z = data[texel + 1];
      let vx = velocity[i * 2],
        vz = velocity[i * 2 + 1];
      for (let s = 0; s < steps; s++) {
        vx += (spring * (targetX - x) - damping * vx) * h;
        vz += (spring * (targetZ - z) - damping * vz) * h;
        x += vx * h;
        z += vz * h;
      }
      data[texel] = x;
      data[texel + 1] = z;
      velocity[i * 2] = vx;
      velocity[i * 2 + 1] = vz;
    }
    texture.needsUpdate = true;
  }

  return { dispose: () => texture.dispose(), texture, update };
}
