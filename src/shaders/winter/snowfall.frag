varying vec4 vTone;
varying float vSoft;

void main() {
  float away = length(gl_PointCoord - 0.5) * 2.0;
  float flake = mix(exp(-away * away * 3.2) * (1.0 - smoothstep(0.8, 1.0, away)), smoothstep(1.0, 0.72, away) * (0.7 + 0.3 * smoothstep(0.4, 0.85, away)), vSoft);
  gl_FragColor = vec4(vTone.rgb * flake * vTone.a, 1.0);
}
