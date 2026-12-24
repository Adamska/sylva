uniform highp sampler3D uTrimMap;
uniform vec3 uTrimBase;
uniform vec3 uTrimScale;
uniform float uTrimmed;

const vec4 UNTRIMMED = vec4(1.0, 0.0, 0.0, 0.0);

vec4 trimAt(vec3 site) {
  if (uTrimmed < 0.5) return UNTRIMMED;
  vec3 cell = (site - uTrimBase) * uTrimScale;
  vec3 inside = step(vec3(0.0), cell) * step(cell, vec3(1.0));
  return mix(UNTRIMMED, textureLod(uTrimMap, cell, 0.0), inside.x * inside.y * inside.z);
}

float lampGlow(vec4 trim) {
  return trim.g * trim.g;
}

float refuge(vec4 trim) {
  return mix(0.42, 1.0, smoothstep(0.03, 0.5, trim.r));
}
