uniform float uLookTime; uniform float uPower; varying vec3 vP; varying vec2 vUv;
uniform float uSeed, uRays;
void main() {
  float t = uLookTime, depth = WATER_Y - vP.y;
  float fan = vP.x / (1.0 + depth * 1.6);
  float a = sin(fan * 62.0 + sin(fan * 19.0 + t * 0.35) * 2.2 + uSeed + t * 0.22) * 0.5 + 0.5;
  float b = sin(fan * 113.0 - t * 0.31 + uSeed * 2.7) * 0.5 + 0.5;
  float streak = pow(a, 4.0) * 0.8 + pow(b, 7.0) * 0.6;
  float beam = exp(-pow(max(abs(vP.x) - 0.10, 0.0) / (0.08 + depth * 0.30), 2.0));
  float fall = pow(1.0 - smoothstep(0.0, 0.34, depth), 1.5);
  float light = beam * fall * (0.03 + 0.17 * streak) * uRays * uPower;
  gl_FragColor = vec4(vec3(0.74, 0.68, 1.0) * light, 0.0);
}
