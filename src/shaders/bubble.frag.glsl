uniform float uPower; uniform float uLookTime;
varying vec3 vN; varying vec3 vV; varying float vGlow; varying float vSeed;
void main() {
  vec3 n = normalize(vN), v = normalize(vV);
  float nv = clamp(dot(n, v), 0.0, 1.0);
  float rim = smoothstep(0.75, 0.08, nv); // air in water: total internal reflection gives a silver edge
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (nv * 1.2 + vGlow * 0.9 + vSeed * 0.25 + uLookTime * 0.03) + vec3(0.0, 2.1, 4.2));
  vec3 colour = mix(vec3(0.72, 0.85, 1.0), film, 0.2 + 0.7 * vGlow);
  float lamp = pow(max(dot(n, normalize(vec3(-0.25, 0.75, 0.6))), 0.0), 50.0);  // the LED bar
  float inner = pow(max(dot(n, normalize(vec3(0.2, -0.7, 0.65))), 0.0), 18.0);  // its reflection off the far wall
  float crescent = smoothstep(0.1, 0.95, -n.y) * rim;                           // light focused through the bubble
  float a = 0.12 + rim * 0.72;
  vec3 rgb = colour * a + vec3(lamp * 1.2) + vec3(0.8, 0.72, 1.0) * inner * 0.55 + film * crescent * 0.5;
  a = min(a + 0.38 * smoothstep(0.2, 0.45, nv) * (1.0 - smoothstep(0.45, 0.75, nv)), 1.0); // dark ring inside the rim, keeps letters legible
  gl_FragColor = vec4(rgb, clamp(a + lamp, 0.0, 1.0)) * mix(0.15, 1.0, uPower);
}
