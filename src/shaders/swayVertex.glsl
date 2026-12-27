attribute float _stem;   // which stem this vertex belongs to
attribute float _anchor; // height up that stem, 0..1 (one value per leaf, so leaves move as one piece)

uniform float uTime;
// one texel per stem: xy = bend (x, z), z = contact height, w = stem length
uniform highp sampler2D uBend;

void applySway(inout vec3 transformed) {
    int id = int(_stem + 0.5);
    vec4 stem = texelFetch(uBend, ivec2(id % 512, id / 512), 0);

    float a = stem.z;
    float s = _anchor;

    // cantilever with a point load at height a, equal to 1 at the load
    float shape = s < a
        ? s * s * (3.0 * a - s) / (2.0 * a * a * a)
        : (3.0 * s - a) / (2.0 * a);

    float phase = _stem * 2.39996;
    vec2 idle = 0.004 * s * s * vec2(sin(uTime + phase), cos(uTime * 0.8 + phase * 1.3));
    vec2 off = stem.xy * shape + idle;

    transformed.xz += off;
    // bend instead of stretch: the further sideways, the lower
    transformed.y -= min(dot(off, off) / (2.0 * max(s * stem.w, 0.03)), 0.5 * s * stem.w);
}
