import { useGLTF } from "@react-three/drei";
import { type ThreeElements, useFrame } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { Mesh } from "three";
import { patch, U } from "../../core/utils/sway";

type AquariumProps = ThreeElements["group"];

export const Fishtank = (props: AquariumProps) => {
  const { scene } = useGLTF("/models/fishtank.glb");
  useLayoutEffect(() => {
    scene.traverse((child) => {
      if (child instanceof Mesh && child.geometry.attributes._sway) {
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((mat) => {
          patch(mat);
        });
      }
    });
  }, [scene]);
  useFrame(({ raycaster, pointer, camera, clock }) => {
    raycaster.setFromCamera(pointer, camera);
    U.uRayOrigin.value.copy(raycaster.ray.origin);
    U.uRayDirection.value.copy(raycaster.ray.direction);
    U.uTime.value = clock.elapsedTime;
  });

  return <primitive object={scene} position={[0, 0, 0]} {...props} />;
};
