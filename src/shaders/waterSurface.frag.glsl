uniform vec3 color; uniform sampler2D tDiffuse; uniform float uLookTime; uniform float uPower;
varying vec4 vUv; varying vec2 vL;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float t = uLookTime, x = vL.x, z = vL.y;
  vec2 w = vL * vec2(70.0, 95.0);
  vec2 ripple = vec2(sin(w.y * 0.9 + t * 1.7) + sin(w.x * 0.5 - t * 1.1),
                     cos(w.x * 0.8 + t * 1.3) + sin(w.y * 0.6 + t)) * 0.0028;
  vec4 uv = vUv; uv.xy += ripple * uv.w;
  gl_FragColor = vec4(texture2DProj(tDiffuse, uv).rgb * 0.8, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float bar = exp(-pow(max(abs(x) - 0.18, 0.0) / 0.10, 2.0));
  float glare = bar * exp(-pow((z - 0.02) / 0.085, 2.0));
  float grain = 3.0 * pow(noise(vL * vec2(230.0, 300.0) + vec2(t * 1.3, -t * 0.7)) * noise(vL * vec2(170.0, 210.0) - vec2(t * 0.9, t * 1.1)), 3.0);
  float side = mix(0.3, 1.0, exp(-pow(x / 0.27, 2.0)));
  gl_FragColor.rgb *= side;
  gl_FragColor.rgb += uPower * side * (vec3(0.07, 0.08, 0.17) * (0.35 + 0.65 * bar)          // silvery film
                    + vec3(0.62, 0.58, 0.95) * glare * (0.22 + 1.3 * grain)  // lamp seen through the surface
                    + vec3(0.8, 0.85, 1.0) * grain * bar * 0.25);
}
