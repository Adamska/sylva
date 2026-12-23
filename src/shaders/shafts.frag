uniform highp sampler2DShadow uShadowMap;
uniform sampler2D uDepth;
uniform mat4 uShadowMatrix;
uniform mat4 uProjectionInverse;
uniform mat4 uCameraWorld;
uniform vec3 uEye;
uniform vec3 uLightDirection;
uniform vec3 uLightColor;
uniform vec3 uFocus;
uniform float uBeamRadius;
uniform float uDensity;
uniform float uTime;

varying vec2 vUv;

const int STEPS = 26;

float dither(vec2 pixel) {
  return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715))));
}

float wisp(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 corner = cell.x + cell.y * 57.0 + cell.z * 113.0 + vec4(0.0, 57.0, 113.0, 170.0);
  vec4 near = fract(sin(corner) * 43758.5453);
  vec4 far = fract(sin(corner + 1.0) * 43758.5453);
  vec4 along = mix(near, far, f.x);
  return mix(mix(along.x, along.y, f.y), mix(along.z, along.w, f.y), f.z);
}

void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
  if (uDensity <= 0.0) return;

  float depth = texture2D(uDepth, vUv).r;
  vec4 view = uProjectionInverse * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec3 surface = (uCameraWorld * vec4(view.xyz / view.w, 1.0)).xyz;
  vec3 ray = surface - uEye;
  float span = length(ray);
  vec3 direction = ray / span;

  float bound = uBeamRadius * 1.9;
  vec3 offset = uEye - uFocus;
  float along = dot(offset, direction);
  float inside = along * along - dot(offset, offset) + bound * bound;
  if (inside <= 0.0) return;
  float reach = sqrt(inside);
  float start = max(-along - reach, 0.0);
  float end = min(-along + reach, span);
  if (end <= start) return;
  float stride = (end - start) / float(STEPS);

  vec3 across = direction - uLightDirection * dot(direction, uLightDirection);
  vec3 aside = offset - uLightDirection * dot(offset, uLightDirection);
  float spread = dot(across, across);
  float lean = dot(aside, across);
  float gap = dot(aside, aside) - uBeamRadius * uBeamRadius;
  float within = lean * lean - spread * gap;
  if (spread > 1e-5 ? within <= 0.0 : gap >= 0.0) return;
  if (spread > 1e-5) {
    float chord = sqrt(within);
    start = max(start, (-lean - chord) / spread);
    end = min(end, (-lean + chord) / spread);
  }

  float travelled = start + stride * dither(gl_FragCoord.xy);
  vec3 drift = vec3(uTime * 0.06, -uTime * 0.025, uTime * 0.04);
  float glow = 0.0;
  for (int index = 0; index < STEPS; index++) {
    if (travelled >= end) break;
    vec3 point = uEye + direction * travelled;
    vec4 coord = uShadowMatrix * vec4(point, 1.0);
    float lit = texture(uShadowMap, vec3(coord.xy, coord.z - 0.0015));
    vec3 arm = point - uFocus;
    float stray = length(arm - uLightDirection * dot(arm, uLightDirection));
    float beam = 1.0 - smoothstep(uBeamRadius * 0.2, uBeamRadius, stray);
    float haze = 0.3 + 2.2 * wisp(point * 0.5 + drift) * wisp(point * 1.6 - drift * 1.6);
    glow += lit * beam * haze;
    travelled += stride;
  }

  float toward = dot(direction, uLightDirection);
  float phase = 0.55 + 0.45 * (0.4375 / pow(1.5625 - 1.5 * toward, 1.5));
  gl_FragColor = vec4(uLightColor * glow * stride * uDensity * phase, 1.0);
}
