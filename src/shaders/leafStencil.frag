varying vec2 vUv;

void main() {
  gl_FragColor = vec4(1.0, 1.0, 1.0, uSprig.x > 0.0 ? max(twigOf(vUv, 0.3, 0.004), sprigCoverage(leafletAt(vUv, 0.3), 0.004)) : leafCoverage(vUv));
}
