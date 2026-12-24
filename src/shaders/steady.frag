uniform sampler2D uScene;
uniform sampler2D uHistory;
uniform sampler2D uDepth;
uniform mat4 uFromClip;
uniform mat4 uToPast;
uniform vec2 uTexel;
uniform float uHold;

varying vec2 vUv;

vec3 squeeze(vec3 light) {
  vec3 color = any(isnan(light)) ? vec3(0.0) : clamp(light, 0.0, 6e4);
  return color / (1.0 + max(color.r, max(color.g, color.b)));
}

vec3 release(vec3 color) {
  return color / max(1.0 - max(color.r, max(color.g, color.b)), 1e-3);
}

vec3 past(vec2 uv) {
  vec2 spot = uv / uTexel;
  vec2 centre = floor(spot - 0.5) + 0.5;
  vec2 f = spot - centre;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 body = w1 + w2;
  vec2 before = (centre - 1.0) * uTexel;
  vec2 within = (centre + w2 / body) * uTexel;
  vec2 after = (centre + 2.0) * uTexel;
  vec4 sum = vec4(textureLod(uHistory, vec2(within.x, before.y), 0.0).rgb, 1.0) * body.x * w0.y;
  sum += vec4(textureLod(uHistory, vec2(before.x, within.y), 0.0).rgb, 1.0) * w0.x * body.y;
  sum += vec4(textureLod(uHistory, within, 0.0).rgb, 1.0) * body.x * body.y;
  sum += vec4(textureLod(uHistory, vec2(after.x, within.y), 0.0).rgb, 1.0) * w3.x * body.y;
  sum += vec4(textureLod(uHistory, vec2(within.x, after.y), 0.0).rgb, 1.0) * body.x * w3.y;
  return max(sum.rgb / sum.a, 0.0);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  ivec2 edge = textureSize(uScene, 0) - 1;
  vec3 now = squeeze(texelFetch(uScene, cell, 0).rgb);
  vec3 low = now;
  vec3 high = now;
  float nearest = 1.0;
  for (int i = 0; i < 9; i++) {
    ivec2 spot = clamp(cell + ivec2(i % 3 - 1, i / 3 - 1), ivec2(0), edge);
    vec3 other = squeeze(texelFetch(uScene, spot, 0).rgb);
    low = min(low, other);
    high = max(high, other);
    nearest = min(nearest, texelFetch(uDepth, spot, 0).r);
  }
  vec4 world = uFromClip * vec4(vec3(vUv, nearest) * 2.0 - 1.0, 1.0);
  vec4 clip = uToPast * (world / world.w);
  vec2 before = clip.xy / clip.w * 0.5 + 0.5;
  float seen = step(0.0, min(min(before.x, before.y), min(1.0 - before.x, 1.0 - before.y))) * step(0.0, clip.w);
  vec3 kept = clamp(squeeze(past(before)), low, high);
  gl_FragColor = vec4(release(mix(now, kept, uHold * seen)), 1.0);
}
