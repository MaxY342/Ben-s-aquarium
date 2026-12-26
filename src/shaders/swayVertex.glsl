attribute float _sway;

uniform float uTime;
uniform float uRadius;
uniform float uPush;
uniform float uStiff;

uniform vec3 uRayOrigin;
uniform vec3 uRayDirection;

void applySway(inout vec3 transformed) {

    // Sway weight based on sway factor and stiffness
    float w = pow(_sway, 1.6) / uStiff;

    // Vertex World pos
    vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz;

    // Ray origin to world pos
    vec3 off = wp - uRayOrigin;

    // Projection of off onto ray direction
    vec3 proj = uRayDirection * dot(off, uRayDirection);

    // Perpendicular distance from ray to vertex
    vec3 perp = off - proj;
    float dist = length(perp);

    // Influence factor
    float f = smoothstep(uRadius, 0.0, dist);

    // Direction of sway bend
    vec3 dir = normalize(vec3(perp.x, 0.0, perp.z) + 1e-5);

    // Sway Displacement
    vec3 d = dir * f * uPush * w;

    // Natural oscillation
    d.xz += 0.004 * w * vec2(
        sin(uTime + wp.x * 9.0),
        cos(uTime * 0.8 + wp.z * 9.0)
    );

    // Vertical compensation for movement (top can compress vertically from sway)
    d.y -= dot(d, d) / (2.0 * max(wp.y, 0.05));

    transformed += mat3(inverse(modelMatrix)) * d;
}