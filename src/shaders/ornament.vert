attribute vec3 aAnchor;
attribute vec4 aTraits;
attribute vec3 aTint;
attribute vec2 aLook;
attribute float aPart;

uniform float uDress;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vLocal;
varying vec3 vTint;
varying vec4 vLook;

void main() {
  float appear = clamp((uDress - aTraits.z * 0.72) / 0.28, 0.0, 1.0);
  float settle = appear * appear * (3.0 - 2.0 * appear);
  float scale = aTraits.y * settle * (1.0 + 0.35 * sin(settle * 3.14159265));

  vec3 site = (modelMatrix * vec4(aAnchor, 1.0)).xyz;
  float gust = windGust(site);
  float beat = uWindTime * (2.4 + aTraits.w) + aTraits.w * 40.0;
  float nudge = uTouchStir * touchNear(site);
  float sway = aLook.y * (uWindStrength * (0.03 + 0.09 * gust) + 0.3 * nudge);
  vec2 lean = sway * vec2(sin(beat), cos(beat * 0.83 + 1.7)) + uWindDirection * aLook.y * uWindStrength * gust * 0.07;
  vec3 turn = vec3(-lean.y, 0.0, lean.x);
  vec3 hung = position + cross(turn, position);
  vec3 tilted = normal + cross(turn, normal);
  if (abs(aLook.x - 4.0) < 0.5) {
    vec3 eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - aAnchor;
    vec2 toward = normalize(eye.xz + vec2(0.0, 1e-5));
    mat3 facing = mat3(toward.y, 0.0, -toward.x, 0.0, 1.0, 0.0, toward.x, 0.0, toward.y);
    hung = facing * hung;
    tilted = facing * tilted;
  }

  vec4 world = modelMatrix * vec4(aAnchor + windOffset(aAnchor, aTraits.x) + hung * scale, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * tilted);

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vLocal = position;
  vTint = aTint;
  vLook = vec4(aLook.x, aTraits.w, aPart, settle);

  castShadowCoords(world, worldNormal, worldNormal);

  vec4 eye = viewMatrix * world;
  gl_Position = projectionMatrix * eye;
  vec4 nearer = projectionMatrix * (eye + vec4(0.0, 0.0, aLook.x > 4.5 ? 0.02 : mix(0.15, 0.05, aLook.y), 0.0));
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}
