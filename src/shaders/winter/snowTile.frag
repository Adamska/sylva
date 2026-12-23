varying vec2 vUv;

float surface(vec2 uv) {
  vec2 sweep = vec2(tileFbm(uv * 4.0, 4.0, 3), tileFbm(uv * 4.0 + 1.9, 4.0, 3)) - 0.5;
  float dunes = tileFbm(uv * 5.0 + sweep * 0.8, 5.0, 4);
  float lumps = tileFbm(uv * 22.0 + 0.7, 22.0, 4);
  float grain = tileFbm(uv * 150.0, 150.0, 2);
  return dunes * 1.0 + lumps * 0.24 + grain * 0.045;
}

void main() {
  const float STEP = 1.0 / 1024.0;
  float here = surface(vUv);
  float east = surface(vUv + vec2(STEP, 0.0)) - here;
  float north = surface(vUv + vec2(0.0, STEP)) - here;
  vec2 slope = clamp(vec2(east, north) * 22.0, -1.0, 1.0);
  gl_FragColor = vec4(slope * 0.5 + 0.5, here / 1.285, tileFbm(vUv * 90.0 + 4.0, 90.0, 3));
}
