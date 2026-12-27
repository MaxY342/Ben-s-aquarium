// centre-to-side contrast: raise CENTRE_LIGHT or lower SIDE_LIGHT for more drama
#define CENTRE_LIGHT 1.9
#define SIDE_LIGHT 0.07

uniform float uLookTime;
uniform float uPower;
varying vec3 vTankPos;

float tankBeam(vec3 p) { // 1 under the LED bar, fading to the sides; widens with depth
  float dx = max(abs(p.x) - 0.07, 0.0);
  float sx = 0.09 + (0.40 - p.y) * 0.26;
  float sz = 0.20 + (0.40 - p.y) * 0.25;
  return exp(-dx * dx / (sx * sx)) * exp(-p.z * p.z / (sz * sz));
}
float caustic(vec3 p, float t) {
  vec2 q = p.xz * 55.0 + p.y * 12.0;
  q += vec2(sin(q.y * 0.7 + t * 0.9), cos(q.x * 0.6 - t * 0.7)) * 1.4;
  float c = sin(q.x + t * 0.6) + sin(q.y - t * 0.8) + sin((q.x + q.y) * 0.7 + t);
  return pow(max(1.0 - abs(c) * 0.7, 0.0), 3.0);
}
vec3 tankShade(vec3 c, vec3 p) {
  float beam = tankBeam(p);
  float height = smoothstep(0.05, 0.36, p.y);            // 0 at the soil, 1 near the surface
  c *= mix(SIDE_LIGHT, CENTRE_LIGHT, beam) * mix(0.95, 1.30, height);  // sides and bottom fall into shade
  c *= 1.0 + caustic(p, uLookTime) * beam * (0.25 + 0.9 * height);
  float back = smoothstep(0.05, -0.19, p.z);             // the water swallows red with distance
  c *= mix(vec3(1.0), vec3(0.55, 0.62, 0.85), back);
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(lum), c, 0.86) * uPower;                        // tame oversaturation
}
