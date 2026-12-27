uniform float uLookTime; uniform float uPower; varying vec3 vP; varying vec2 vUv;
uniform float uAmount;
void main() {
  float centre = exp(-pow(vP.x / 0.17, 2.0));
  float top = smoothstep(0.12, WATER_Y, vP.y);
  vec3 col = vec3(0.012, 0.010, 0.028) + vec3(0.14, 0.11, 0.25) * centre * top * top;
  col *= uPower;
  float alpha = uAmount * (0.85 + 0.15 * (1.0 - top));
  gl_FragColor = vec4(col * alpha, alpha);
}
