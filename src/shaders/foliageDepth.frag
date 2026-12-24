varying vec2 vUv;
varying float vOrgan;
varying float vCut;
varying float vPhase;

void main() {
  float coverage = vOrgan < 0.5 ? (uSprig.x > 0.0 ? sprigCoverage(leafletAt(vUv, vPhase), max(fwidth(vUv.x) * uSprig.y, fwidth(vUv.y))) : leafCoverage(vUv)) : vCut > 0.5 ? petalCoverage(vUv, vCut, vPhase) : 1.0;
  if (coverage < 0.5) discard;
  gl_FragColor = vec4(1.0);
}
