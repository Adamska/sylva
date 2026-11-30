varying vec2 vUv;
varying float vOrgan;

void main() {
  if (vOrgan < 0.5 && leafCoverage(vUv) < 0.5) discard;
  gl_FragColor = vec4(1.0);
}
