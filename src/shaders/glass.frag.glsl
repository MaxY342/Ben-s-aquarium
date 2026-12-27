uniform float uPower;
varying vec3 vP; varying vec3 vCam; varying vec3 vN; varying float vGrazing;

float line(float v, float at, float w) { return 1.0 - smoothstep(0.0, w, abs(v - at)); }
float edgeLine(float v, float at) { return line(v, at, fwidth(v) * 1.3); } // ~1px at any distance

void main() {
  float ax = abs(vP.x), az = abs(vP.z);
  float lit = 0.35 + 0.65 * smoothstep(0.0, 0.40, vP.y); // brighter near the lamp
  float centre = exp(-pow(vP.x / 0.22, 2.0));
  float lamp = mix(0.2, 1.0, uPower);

  // the side and bottom panes butt into the front/back panes: their hidden faces are never drawn
  if (abs(vN.z) > 0.5 && ax > 0.4408 && abs(vP.z - 0.191) < 0.0006) discard; // side pane ends
  if (vN.y > 0.5 && vP.y < 0.0095) discard;                                  // top of the bottom pane

  /* Front pane: one 9 mm slab over the full width and height, in front of everything else.
     Follow the line of sight through it to its back face (q). */
  if (vP.z > 0.199 && vN.z > 0.5) {
    vec3 ray = vP - vCam;
    float tBack = (0.191 - vP.z) / ray.z;
    vec3 q = vP + ray * tBack;
    float qx = abs(q.x);

    // outside the back outline: only the front pane's own thickness (lighter)
    bool onlyFront = qx > 0.45 || q.y > 0.40 || q.y < 0.0;
    // inside it, with a side or bottom pane behind: the two overlap (darker)
    bool overlap = !onlyFront && (qx > 0.441 || q.y < 0.009);

    float inX = step(qx, 0.4502), inY = step(-0.0002, q.y) * step(q.y, 0.4002);
    float front = max(edgeLine(ax, 0.4497), max(edgeLine(vP.y, 0.3996), edgeLine(vP.y, 0.0004)));
    float back = max(edgeLine(qx, 0.45) * inY, max(edgeLine(q.y, 0.40), edgeLine(q.y, 0.0)) * inX);
    float inner = max(edgeLine(qx, 0.441) * step(0.009, q.y) * step(q.y, 0.40),
                      edgeLine(q.y, 0.009) * step(qx, 0.441));

    // corner edges joining the front and back outlines
    float tSide = (0.45 - ax) / max(qx - ax, 1e-6);
    float tTop = (0.40 - vP.y) / (q.y - vP.y);
    float tBottom = vP.y / (vP.y - q.y);
    float slant = 0.0;
    if (qx > 0.45 && q.y > 0.40) slant = line(tSide - tTop, 0.0, fwidth(tSide - tTop) * 1.3);
    if (qx > 0.45 && q.y < 0.0) slant = line(tSide - tBottom, 0.0, fwidth(tSide - tBottom) * 1.3);

    float edges = max(front * 0.55, max(back * 0.50, slant * 0.55)) + inner * 0.22;
    vec3 edgeColour = vec3(0.55, 0.80, 0.85) * (0.55 + 0.45 * lit) * (0.6 + 0.4 * centre);

    if (onlyFront || overlap) {
      vec3 col = onlyFront ? vec3(0.24, 0.42, 0.45) : vec3(0.05, 0.12, 0.14);
      float a = onlyFront ? 0.42 : 0.72;
      gl_FragColor = vec4((col * (0.45 + 0.55 * lit) * a + edgeColour * edges) * lamp, a);
      return;
    }
  }

  float corner = step(0.4408, ax) * step(0.1908, az) * step(0.0091, vP.y); // back corners
  float rimTop = step(0.3995, vP.y) * step(0.5, vN.y);

  vec3 tint = vec3(0.0); float alpha = 0.0; vec3 glow = vec3(0.0);
  if (corner > 0.5) {
    tint = vec3(0.20, 0.36, 0.38) * lit; alpha = 0.50;
    glow = vec3(0.55, 0.80, 0.85) * lit * (line(ax, 0.4497, 0.0009) * 0.55 + line(ax, 0.4415, 0.0008) * 0.12);
  } else if (rimTop > 0.5) {
    tint = vec3(0.45, 0.65, 0.68); alpha = 0.35;
    glow = vec3(0.6, 0.75, 0.9) * centre * 0.35;
  } else {
    // flat pane: almost clear, with reflections that depend on the viewing angle
    float sheen = smoothstep(0.035, 0.0, abs(vP.x * 0.55 + vP.y - 0.02)) * 0.022
                + smoothstep(0.015, 0.0, abs(vP.x * 0.55 + vP.y - 0.10)) * 0.016;
    glow = vec3(0.75, 0.80, 1.0) * sheen * step(0.5, vN.z);
    glow += vec3(0.30, 0.42, 0.55) * pow(vGrazing, 3.0) * 0.28 * lit;
    // light scattered in the water body; the dry strip above stays clear
    glow += vec3(0.11, 0.08, 0.19) * step(vP.y, WATER_Y) * centre
          * pow(smoothstep(0.05, WATER_Y, vP.y), 2.0) * 0.55 * step(0.5, vN.z);
  }
  glow += vec3(0.65, 0.78, 0.9) * line(vP.y, 0.3995, 0.0008) * (0.25 + 0.5 * centre); // polished top rim
  gl_FragColor = vec4(tint * alpha * lamp + glow * lamp, alpha);
}