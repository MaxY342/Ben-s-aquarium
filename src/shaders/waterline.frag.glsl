uniform float uLookTime; uniform float uPower; varying vec3 vP; varying vec2 vUv;
uniform float uStrength;
void main() {
  float y = vP.y;
  float edge = exp(-pow(y / 0.0011, 2.0));
  float soft = exp(-pow((y + 0.0035) / 0.0035, 2.0)) * 0.22;
  float lamp = 0.15 + 0.85 * exp(-pow(vP.x / 0.22, 2.0));
  float shimmer = 0.85 + 0.15 * sin(vP.x * 240.0 + uLookTime * 2.0) * sin(vP.x * 97.0 - uLookTime);
  gl_FragColor = vec4(vec3(0.72, 0.74, 1.0) * (edge * 0.8 + soft) * lamp * shimmer * uStrength * uPower, 0.0);
}
