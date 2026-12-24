uniform vec3 uTint;

varying float vFade;
varying vec2 vUv;

void main() {
  float alpha = (1.0 - abs(vUv.x)) * smoothstep(1.0, 0.2, abs(vUv.y)) * vFade * 0.42;
  gl_FragColor = vec4(uTint, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
