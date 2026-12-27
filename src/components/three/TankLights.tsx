export function TankLights() {
  return (
    <>
      <hemisphereLight args={["#cfc8ff", "#1c1218", 0.9]} />
      {/* the LED bar: almost straight down, so upper leaves shade the lower ones */}
      <directionalLight
        castShadow
        color="#f5efff"
        intensity={3.3}
        position={[0.03, 1, 0.22]}
        shadow-bias={-0.0004}
        shadow-camera-bottom={-0.3}
        shadow-camera-far={1.6}
        shadow-camera-left={-0.5}
        shadow-camera-near={0.4}
        shadow-camera-right={0.5}
        shadow-camera-top={0.3}
        shadow-intensity={0.8}
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.002}
      />
      {/* soft front fill */}
      <directionalLight color="#ffeaf4" intensity={0.8} position={[0, 0.25, 1]} />
    </>
  );
}
