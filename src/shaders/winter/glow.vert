attribute vec3 aAnchor;
attribute vec4 aTraits;
attribute vec2 aStar;

uniform float uDress;
uniform float uTime;

varying vec2 vSpot;
varying float vLevel;
varying float vStar;

void main() {
  float lit = smoothstep(0.0, 1.0, (uDress - 0.5 - 0.38 * aTraits.z) / 0.12);
  float wave = 0.5 + 0.5 * sin(uTime * 0.55 - aTraits.z * 9.0);
  float shimmer = 0.78 + 0.22 * sin(uTime * (0.7 + 1.9 * aTraits.w) + aTraits.w * 50.0);
  vec3 lifted = swayed(aAnchor, aTraits.x, 0.0) + vec3(0.0, aStar.x * 0.82 * aTraits.y, 0.0);
  vec4 world = modelMatrix * vec4(lifted, 1.0);
  vec3 toEye = cameraPosition - world.xyz;
  world.xyz += normalize(toEye) * mix(0.07, 0.16, aStar.x);
  vec4 eye = viewMatrix * world;
  float size = mix(aTraits.y * 7.0, aTraits.y * 6.4, aStar.x);
  eye.xy += position.xy * size;
  vSpot = position.xy;
  vLevel = lit * mix(shimmer * mix(0.7, 1.35, wave * wave), 0.94 + 0.06 * sin(uTime * 1.3), aStar.x) * aStar.y;
  vStar = aStar.x;
  gl_Position = projectionMatrix * eye;
}
