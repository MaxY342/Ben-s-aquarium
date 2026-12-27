import { useGLTF } from "@react-three/drei";
import { type ThreeElements, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Vector2 } from "three";
import { createSway } from "../../core/utils/sway";
import { useTankLook } from "../../hooks";

type AquariumProps = ThreeElements["group"];

export const Fishtank = (props: AquariumProps) => {
  const { scene } = useGLTF("/models/fishtank.glb");
  useTankLook(scene);
  const gl = useThree((state) => state.gl);
  const sway = useMemo(() => createSway(scene), [scene]);
  const pointer = useRef(new Vector2());
  const active = useRef(false);

  useEffect(() => () => sway.dispose(), [sway]);

  // listen on window, so page content above the canvas cannot swallow the cursor
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      pointer.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      active.current = true;
    };
    const leave = () => {
      active.current = false;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };
    const root = document.documentElement;

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", leave);
    root.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", leave);
      root.removeEventListener("pointerleave", leave);
    };
  }, [gl]);

  useFrame(({ raycaster, camera, clock }, delta) => {
    if (active.current) raycaster.setFromCamera(pointer.current, camera);
    sway.update(active.current ? raycaster.ray : null, delta, clock.elapsedTime);
  });

  return <primitive object={scene} position={[0, -1.8, 0]} scale={8} {...props} />;
};
