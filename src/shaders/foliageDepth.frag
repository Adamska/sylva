varying vec2 vUv;
varying float vOrgan;
varying float vCut;
varying float vPhase;

void main() {
  float coverage = vOrgan < 0.5 ? leafCoverage(vUv) : vCut > 0.5 ? petalCoverage(vUv, vCut, vPhase) : 1.0;
  if (coverage < 0.5) discard;
  gl_FragColor = vec4(1.0);
}
