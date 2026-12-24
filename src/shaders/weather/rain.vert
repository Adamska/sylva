attribute vec4 aSeed;

uniform float uTime;
uniform float uRain;
uniform float uLevel;
uniform vec2 uWindDirection;
uniform float uWindStrength;

varying float vFade;
varying vec2 vUv;

const float CEILING = 9.0;

void main() {
  float speed = mix(8.5, 12.0, aSeed.w);
  vec3 velocity = vec3(uWindDirection.x * uWindStrength * 1.5, -speed, uWindDirection.y * uWindStrength * 1.5);
  float cycle = fract(aSeed.y + uTime * speed / CEILING);
  float height = (1.0 - cycle) * CEILING;
  float reach = mix(0.8, 11.0, sqrt(aSeed.x));
  float angle = aSeed.z * 6.2831853;
  vec3 centre = vec3(cos(angle) * reach, uLevel + height, sin(angle) * reach);
  centre.xz += velocity.xz / speed * (CEILING - height - CEILING * 0.5);
  vec3 along = normalize(velocity);
  vec3 toward = cameraPosition - centre;
  float away = length(toward);
  vec3 side = normalize(cross(along, toward));
  float shown = step(fract(aSeed.w * 7.7 + aSeed.x), uRain);
  vec3 world = centre + along * position.y * mix(0.16, 0.34, aSeed.w) + side * position.x * (0.0016 + 0.0007 * away) * shown;
  vUv = position.xy;
  vFade = shown * smoothstep(1.2, 3.0, away) * smoothstep(0.0, 0.4, height) * mix(0.35, 1.0, aSeed.w);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
