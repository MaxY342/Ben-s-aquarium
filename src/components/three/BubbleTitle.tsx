import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { overBlending } from "../../core/utils/tank/blending";
import { GLASS_LAYER, sharedUniforms } from "../../core/utils/tank/constants";
import fragmentShader from "../../shaders/bubble.frag.glsl?raw";
import vertexShader from "../../shaders/bubble.vert.glsl?raw";

type Bubble = [x: number, y: number, z: number, r: number, letter: number]; // title is 1 unit wide
type Props = { url?: string; y?: number; z?: number; maxWidth?: number };

const clamp01 = THREE.MathUtils.clamp;
const popIn = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // overshoots, then settles

export function BubbleTitle({ url = "/models/bubbles.json", y = 0.275, z = 0.235, maxWidth = 0.5 }: Props) {
  const [data, setData] = useState<Bubble[]>();
  const { gl, camera, viewport } = useThree();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const pointer = useRef({ active: false, ndc: new THREE.Vector2() });
  const scroll = useRef(0);
  const age = useRef(0);

  useEffect(() => {
    fetch(url)
      .then((r) => r.json())
      .then(setData);
  }, [url]);

  const sim = useMemo(() => {
    if (!data) return;
    const geometry = new THREE.IcosahedronGeometry(1, 3);
    const glow = new THREE.InstancedBufferAttribute(new Float32Array(data.length), 1);
    geometry.setAttribute("aGlow", glow);
    const material = new THREE.ShaderMaterial({
      ...overBlending,
      fragmentShader,
      uniforms: { uLookTime: sharedUniforms.uLookTime, uPower: sharedUniforms.uPower },
      vertexShader,
    });
    return { geometry, glow, material, offset: new Float32Array(data.length * 3), velocity: new Float32Array(data.length * 3) };
  }, [data]);

  useEffect(
    () => () => {
      sim?.geometry.dispose();
      sim?.material.dispose();
    },
    [sim],
  );

  useEffect(() => {
    camera.layers.enable(GLASS_LAYER); // same layer as the glass, so the water mirrors skip the title
    const move = (e: PointerEvent) => {
      const b = gl.domElement.getBoundingClientRect();
      pointer.current.ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
      pointer.current.active = true;
    };
    const leave = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("pointercancel", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointercancel", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [camera, gl]);

  const tmp = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      hit: new THREE.Vector3(),
      plane: new THREE.Plane(),
      ray: new THREE.Raycaster(),
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const m = mesh.current;
    if (!m || !sim || !data) return;
    const dt = Math.min(delta, 1 / 30);
    age.current += dt;
    const width = Math.min(maxWidth, viewport.getCurrentViewport(camera, [0, y, z]).width * 0.88);
    m.position.set(0, y, z);
    m.scale.setScalar(width);

    const { ndc, active } = pointer.current;
    const { dummy, ray, plane, hit, still } = tmp;
    ray.setFromCamera(ndc, camera);
    const touching = active && ray.ray.intersectPlane(plane.set(new THREE.Vector3(0, 0, 1), -z), hit) !== null;
    const px = hit.x / width,
      py = (hit.y - y) / width;
    // the whole title leans toward the cursor
    //m.rotation.y += ((active ? ndc.x * 0.16 : 0) - m.rotation.y) * dt * 4;
    //m.rotation.x += ((active ? -ndc.y * 0.12 : 0) - m.rotation.x) * dt * 4;

    scroll.current += (clamp01(window.scrollY / (window.innerHeight * 0.7), 0, 1) - scroll.current) * dt * 6;
    const t = clock.elapsedTime;

    data.forEach(([hx, hy, hz, r, letter], i) => {
      const seed = (i * 0.618) % 1;
      const o = i * 3;
      let tx = 0,
        ty = 0,
        tz = 0;
      if (touching) {
        const dx = hx - px,
          dy = hy - py,
          d = Math.hypot(dx, dy);
        if (d < 0.11) {
          const f = (1 - d / 0.11) ** 2;
          tx = (dx / (d || 1)) * f * 0.066;
          ty = (dy / (d || 1)) * f * 0.066;
          tz = f * (seed - 0.3) * 0.096;
        }
      }
      for (let k = 0; k < 3; k++) {
        const target = k === 0 ? tx : k === 1 ? ty : tz;
        sim.velocity[o + k] += (70 * (target - sim.offset[o + k]) - 7 * sim.velocity[o + k]) * dt;
        sim.offset[o + k] += sim.velocity[o + k] * dt;
      }

      // appear: rise into place letter by letter, then pop to size
      const born = still ? 1 : clamp01((age.current - 0.8 - letter * 0.09 - seed * 0.35) / 0.9, 0, 1);
      // scroll: each bubble lets go at its own moment, floats up, swells and bursts
      const q = clamp01((scroll.current * 1.3 - seed * 0.8) / 0.45, 0, 1);
      const burst = q < 0.85 ? 1 + 0.3 * q : ((1 - q) / 0.15) * 1.25;

      dummy.position.set(
        hx + sim.offset[o] + Math.sin(q * 9 + seed * 20) * 0.025 * q + Math.sin((1 - born) * 8 + seed * 9) * 0.02 * (1 - born),
        hy + sim.offset[o + 1] + Math.sin(t * 1.4 + seed * 6.28) * 0.0018 - (1 - born) ** 3 * 0.3 + q * q * 0.45,
        hz + sim.offset[o + 2],
      );
      dummy.scale.setScalar(r * Math.max(0, born > 0 ? popIn(born) : 0) * burst);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      sim.glow.setX(i, Math.min(1, Math.hypot(sim.offset[o], sim.offset[o + 1]) * 16 + q));
    });
    m.instanceMatrix.needsUpdate = true;
    sim.glow.needsUpdate = true;
  });

  if (!data || !sim) return null;
  return (
    <instancedMesh
      args={[sim.geometry, sim.material, data.length]}
      frustumCulled={false}
      layers={GLASS_LAYER}
      ref={mesh}
      renderOrder={10}
    />
  );
}
