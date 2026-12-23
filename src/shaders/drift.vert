attribute vec4 aSeed;

uniform float uTime;
uniform float uActive;
uniform vec3 uCrown;
uniform vec2 uWind;
uniform float uSize;
uniform float uFloor;
uniform float uLedges;

varying vec2 vUv;
varying vec3 vNormal;
varying float vTone;
varying float vFade;

vec3 rotateAbout(vec3 vector, vec3 axis, float angle) {
  return mix(dot(axis, vector) * axis, vector, cos(angle)) + cross(axis, vector) * sin(angle);
}

float groundAt(vec2 spot) {
  float reach = length(spot);
  if (reach < 0.62) return 0.05 * pow(max(0.0, 1.0 - reach * reach / 0.36), 1.5);
  if (uLedges > 1.5) return reach < 1.66 ? -0.105 : uFloor;
  if (uLedges > 0.5) return uFloor;
  return reach < 1.0 ? -0.035 : reach < 1.34 ? -0.07 : reach < 1.66 ? -0.105 : uFloor;
}

void main() {
  float settler = step(0.42, fract(aSeed.w * 13.7 + aSeed.x));
  float period = mix(9.0, 17.0, aSeed.y) * mix(1.0, 11.0, settler);
  float cycle = fract(uTime / period + aSeed.x);
  float age = cycle * period;
  float angle = aSeed.z * 6.2831853;
  float reach = sqrt(aSeed.w) * uCrown.x;
  vec3 start = vec3(cos(angle) * reach, mix(uCrown.y, uCrown.z, fract(aSeed.x * 7.3 + aSeed.z)), sin(angle) * reach);
  float speed = mix(0.26, 0.48, aSeed.y);
  vec2 slide = uWind * 0.6;
  float guess = (start.y - groundAt(start.xz)) / speed;
  float fallTime = (start.y - groundAt(start.xz + slide * guess)) / speed;
  float aloft = min(age, fallTime);
  float falling = 1.0 - smoothstep(fallTime - 0.25, fallTime, age);

  vec3 centre = vec3(start.x + slide.x * aloft, start.y - speed * aloft, start.z + slide.y * aloft);
  float ease = smoothstep(0.0, 0.8, aloft) * falling;
  centre.x += sin(aloft * 2.3 + aSeed.x * 40.0) * 0.13 * ease;
  centre.z += cos(aloft * 1.9 + aSeed.z * 30.0) * 0.13 * ease;
  centre.y += 0.004 + aSeed.w * 0.006;

  vec3 axis = normalize(vec3(cos(aSeed.z * 50.0), 0.3, sin(aSeed.z * 50.0)));
  float tumble = (aloft * mix(2.0, 5.0, aSeed.w) + aSeed.x * 20.0) * falling;
  float shown = step(fract(aSeed.x * 3.71 + aSeed.w), uActive);
  float fade = smoothstep(0.0, 0.5, age) * (1.0 - smoothstep(0.9, 1.0, cycle)) * shown;
  vec3 blade = vec3(position.x, 0.0, position.y) * uSize * mix(0.7, 1.3, aSeed.y) * fade;
  blade = rotateAbout(rotateAbout(blade, vec3(0.0, 1.0, 0.0), aSeed.z * 31.0), axis, tumble);

  vUv = uv;
  vNormal = rotateAbout(vec3(0.0, 1.0, 0.0), axis, tumble);
  vTone = aSeed.y;
  vFade = fade;
  gl_Position = projectionMatrix * viewMatrix * vec4(centre + blade, 1.0);
}
