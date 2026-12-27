import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import raysShader from "../../../shaders/lightRays.frag.glsl?raw";
import backdropShader from "../../../shaders/waterBackdrop.frag.glsl?raw";
import waterlineShader from "../../../shaders/waterline.frag.glsl?raw";
import sideShader from "../../../shaders/waterSide.frag.glsl?raw";
import surfaceShader from "../../../shaders/waterSurface.frag.glsl?raw";
import { WATER_Y } from "./constants";
import { createEffectMesh } from "./effectMesh";
import { createMirror } from "./mirror";

export type TankWaterOptions = { backdrop: number; rays: number; sideMirrors: boolean };

function createSurface() {
  const surface = createMirror(0.882, 0.382, 1024, surfaceShader);
  surface.position.y = WATER_Y;
  surface.rotation.x = Math.PI / 2;
  return surface;
}

function createSideMirrors() {
  return [-1, 1].map((side) => {
    const wall = createMirror(0.382, WATER_Y - 0.009, 512, sideShader);
    wall.position.set(side * 0.4405, (WATER_Y + 0.009) / 2, 0);
    wall.rotation.y = (-side * Math.PI) / 2;
    return wall;
  });
}

/** A few soft sheets of light, spreading out as they go down. */
function createRays(strength: number) {
  return [-0.11, -0.02, 0.08].map((z, i) => {
    const geometry = new THREE.PlaneGeometry(0.878, WATER_Y - 0.03).translate(0, (WATER_Y + 0.03) / 2, z);
    const sheet = createEffectMesh(geometry, raysShader, {
      uRays: { value: strength },
      uSeed: { value: i * 2.1 },
    });
    sheet.renderOrder = 1;
    return sheet;
  });
}

/** The dim water volume behind the plants. */
function createBackdrop(amount: number) {
  const geometry = new THREE.PlaneGeometry(0.882, WATER_Y - 0.009).translate(0, (WATER_Y + 0.009) / 2, -0.1906);
  const back = createEffectMesh(geometry, backdropShader, { uAmount: { value: amount } });
  back.renderOrder = -1;
  return back;
}

/** The bright meniscus where the water meets each pane. */
function createWaterlines() {
  // [width, x, z, rotation, strength]
  const panes: [number, number, number, number, number][] = [
    [0.882, 0, 0.1909, 0, 1.0],
    [0.882, 0, -0.1909, 0, 0.45],
    [0.382, -0.4409, 0, Math.PI / 2, 0.55],
    [0.382, 0.4409, 0, Math.PI / 2, 0.55],
  ];
  return panes.map(([width, x, z, turn, strength]) => {
    const geometry = new THREE.PlaneGeometry(width, 0.012).translate(0, -0.0035, 0);
    const line = createEffectMesh(geometry, waterlineShader, { uStrength: { value: strength } });
    line.position.set(x, WATER_Y, z);
    line.rotation.y = turn;
    line.renderOrder = 3;
    return line;
  });
}

export function createTankWater({ backdrop, rays, sideMirrors }: TankWaterOptions): THREE.Group {
  const group = new THREE.Group();
  group.add(createSurface(), ...createRays(rays), createBackdrop(backdrop), ...createWaterlines());
  if (sideMirrors) group.add(...createSideMirrors());
  return group;
}

export function disposeTankWater(water: THREE.Group): void {
  water.traverse((o) => {
    if (o instanceof Reflector) o.dispose();
    else if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
}
