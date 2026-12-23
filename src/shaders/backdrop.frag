uniform vec3 uBase;
uniform vec3 uHalo;
uniform vec3 uGlow;
uniform float uAspect;
uniform float uHaze;

varying vec2 vScreen;
varying vec3 vRay;

float grain(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float soft(vec2 p) {
  vec2 cell = floor(p);
  vec2 local = fract(p);
  vec2 blend = local * local * (3.0 - 2.0 * local);
  return mix(mix(grain(cell), grain(cell + vec2(1.0, 0.0)), blend.x), mix(grain(cell + vec2(0.0, 1.0)), grain(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}

float treeline(vec2 around, float scale, float seed) {
  vec2 p = around * scale + seed;
  float hills = soft(p) * 0.6 + soft(p * 2.3 + 4.0) * 0.3;
  float crowns = soft(p * 9.0 + 11.0) * 0.6 + soft(p * 23.0 + 2.0) * 0.4;
  return hills + crowns * 0.22;
}

void main() {
  vec2 point = vec2(vScreen.x * uAspect, vScreen.y);
  vec2 offset = point - vec2(0.0, 0.08);
  float halo = exp(-dot(offset, offset) * 1.35);
  float vignette = smoothstep(1.9, 0.35, length(point));

  vec3 ray = normalize(vRay);
  vec2 around = normalize(ray.xz + vec2(1e-5));
  float rise = ray.y / max(length(ray.xz), 1e-4);
  float lit = 0.5 + 0.5 * dot(around, normalize(uGlow.xz + vec2(1e-5)));
  float mist = exp(-pow(max(rise, 0.0) * 10.0, 1.4)) * step(-0.02, rise) + exp(-rise * rise * 256.0) * step(rise, -0.02);
  vec3 dusk = uHalo * mix(0.35, 1.25, lit * lit);

  vec3 color = uBase + uHalo * halo * 0.5;
  color *= mix(0.55, 1.0, vignette);
  color += dusk * mist * (0.05 + 0.16 * uHaze);

  if (rise > -0.03 && rise < 0.13) {
    float far = smoothstep(0.006, -0.006, rise - 0.012 - 0.085 * treeline(around, 3.1, 7.0));
    float near = smoothstep(0.005, -0.005, rise + 0.004 - 0.075 * treeline(around, 5.3, 31.0));
    color = mix(color, uBase * 1.2 + dusk * 0.11 * (0.4 + uHaze), far * 0.9);
    color = mix(color, uBase * 0.8 + dusk * 0.03, near * 0.95);
  } else if (rise <= -0.03) {
    color = mix(color, uBase * 0.8 + dusk * 0.03, 0.95);
  }
  color += (grain(gl_FragCoord.xy) - 0.5) * 0.006;

  gl_FragColor = vec4(max(color, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
