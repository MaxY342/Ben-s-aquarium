import { useEffect, useMemo } from "react";
import { createTankWater, disposeTankWater, type TankWaterOptions } from "../../core/utils/tank/water";

/** Surface mirror, waterline, rays and backdrop. Give it the same transform as the tank. */
export function TankWater({ backdrop = 0.6, rays = 1, sideMirrors = true }: Partial<TankWaterOptions>) {
  const water = useMemo(() => createTankWater({ backdrop, rays, sideMirrors }), [backdrop, rays, sideMirrors]);
  useEffect(() => () => disposeTankWater(water), [water]);
  return <primitive object={water} />;
}
