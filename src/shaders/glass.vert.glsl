uniform mat4 uTankInverse;
varying vec3 vP; varying vec3 vCam; varying vec3 vN; varying float vGrazing;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vP = (uTankInverse * world).xyz;
  vN = normal;
  vCam = (uTankInverse * vec4(cameraPosition, 1.0)).xyz;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vGrazing = 1.0 - abs(dot(n, normalize(cameraPosition - world.xyz)));
  gl_Position = projectionMatrix * viewMatrix * world;
}
