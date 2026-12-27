attribute float aGlow;
varying vec3 vN; varying vec3 vV; varying float vGlow; varying float vSeed;
void main() {
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vV = -mv.xyz;
  vGlow = aGlow;
  vSeed = fract(float(gl_InstanceID) * 0.618);
  gl_Position = projectionMatrix * mv;
}
