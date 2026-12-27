import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { addLightField, createGlassMaterial, GLASS_LAYER, lampPower, patch, sharedUniforms } from "../core";

/** Call inside <Fishtank>, after useGLTF. */
export function useTankLook(scene: THREE.Object3D) {
  const camera = useThree((state) => state.camera);

  useLayoutEffect(() => {
    camera.layers.enable(GLASS_LAYER);
    const restore: (() => void)[] = [];
    const done = new Set<THREE.Material>();
    const glass = createGlassMaterial();

    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (o.name === "Tank_Water") {
        o.visible = false;
        return;
      }
      if (o.name === "Tank_Glass") {
        const old = o.material;
        o.material = glass;
        o.renderOrder = 4;
        o.layers.set(GLASS_LAYER); // the mirrors don't see it, so its edges never reflect as zigzags
        restore.push(() => {
          o.material = old;
          o.layers.set(0);
        });
        return;
      }

      const mat = o.material as THREE.MeshStandardMaterial;
      o.castShadow = o.receiveShadow = true;

      if (o.geometry.attributes._stem) {
        // shadows must sway with the leaves
        const depth = new THREE.MeshDepthMaterial({
          alphaTest: 0.5,
          depthPacking: THREE.RGBADepthPacking,
          map: mat.map,
        });
        patch(depth);
        o.customDepthMaterial = depth;
        restore.push(() => {
          o.customDepthMaterial = undefined;
          depth.dispose();
        });
      }

      if (done.has(mat)) return;
      done.add(mat);

      if (o.name.startsWith("plant_")) {
        mat.emissive.set("white");
        mat.emissiveMap = mat.map;
        mat.emissiveIntensity = 0.05;
        mat.alphaToCoverage = true;
      }
      if (o.name === "Substrate") {
        // cooler, less red soil, with the front face still readable
        mat.color.set("#d3dbe8");
        mat.emissive.set("white");
        mat.emissiveMap = mat.map;
        mat.emissiveIntensity = 0.1;
      }
      restore.push(addLightField(mat));
    });

    return () => {
      restore.reverse().forEach((undo) => {
        undo();
      });
      glass.dispose();
    };
  }, [scene, camera]);

  useFrame(({ clock }, delta) => {
    const power = lampPower(delta);
    sharedUniforms.uPower.value = power;
    document.documentElement.style.setProperty("--lamp", power.toFixed(3)); // for the wall glow in CSS
    sharedUniforms.uTankInverse.value.copy(scene.matrixWorld).invert();
    sharedUniforms.uLookTime.value = clock.elapsedTime;
  });
}
