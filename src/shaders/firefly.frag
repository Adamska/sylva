uniform vec3 uColor;

varying float vGlow;

void main() {
  float core = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(uColor * (core * core * 1.6 + pow(core, 8.0) * 5.0) * vGlow, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
