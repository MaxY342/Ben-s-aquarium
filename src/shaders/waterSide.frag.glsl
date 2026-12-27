uniform vec3 color; uniform sampler2D tDiffuse; uniform float uLookTime; uniform float uPower;
varying vec4 vUv; varying vec2 vL;

void main() {
  gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = gl_FragColor.rgb * 0.2 + vec3(0.006, 0.011, 0.018) * smoothstep(-0.19, 0.19, vL.y) * uPower;
}
