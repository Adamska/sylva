attribute vec3 aAnchor;
attribute vec4 aTraits;
attribute vec3 aTint;
attribute vec2 aLook;
attribute float aPart;
#ifdef MIRRORED
attribute vec4 aFirst;
attribute vec3 aFirstTint;
attribute vec4 aSecond;
attribute vec3 aSecondTint;
#endif

uniform float uDress;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vLocal;
varying vec3 vTint;
varying vec4 vLook;
#ifdef MIRRORED
varying vec4 vFirst;
varying vec3 vFirstTint;
varying vec4 vSecond;
varying vec3 vSecondTint;

vec4 neighbour(vec4 sphere, vec3 carried) {
  return vec4((modelMatrix * vec4(sphere.xyz, 1.0)).xyz + carried, sphere.w * length(modelMatrix[0].xyz));
}
#endif

void main() {
  float appear = clamp((uDress - aTraits.z * 0.72) / 0.28, 0.0, 1.0);
  float settle = appear * appear * (3.0 - 2.0 * appear);
  float scale = aTraits.y * settle * (1.0 + 0.35 * sin(settle * 3.14159265));

  float gust = breezeAt(0.0) / FULL_WIND;
  float beat = uWindTime * (2.4 + aTraits.w) + aTraits.w * 40.0;
  float bulb = 1.0 - step(0.5, abs(aLook.x - 3.0));
  float swing = aLook.y * (1.0 - bulb);
  float sway = swing * (0.012 * uWindStrength + 0.035 * gust);
  vec2 lean = sway * vec2(sin(beat), cos(beat * 0.83 + 1.7)) + uWindDirection * swing * gust * 0.03;
  vec3 turn = vec3(-lean.y, 0.0, lean.x);
  vec3 hung = position + cross(turn, position);
  vec3 tilted = normal + cross(turn, normal);
  if (bulb > 0.5) {
    float roll = aTraits.w * 97.0;
    vec3 outward = normalize(vec3(aAnchor.x, 0.0, aAnchor.z) + vec3(1e-4, 0.0, 0.0));
    vec3 stem = normalize(outward * 0.8 + vec3(sin(roll), 0.9 * cos(roll * 1.7) - 0.15, cos(roll)) * 0.9);
    vec3 flank = normalize(cross(stem, vec3(0.31, 0.2, 0.93)));
    mat3 pose = mat3(flank, stem, cross(flank, stem));
    hung = pose * position;
    tilted = pose * normal;
  }
  if (abs(aLook.x - 4.0) < 0.5) {
    vec3 eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - aAnchor;
    vec2 toward = normalize(eye.xz + vec2(0.0, 1e-5));
    mat3 facing = mat3(toward.y, 0.0, -toward.x, 0.0, 1.0, 0.0, toward.x, 0.0, toward.y);
    hung = facing * hung;
    tilted = facing * tilted;
  }

  vec3 carried = swayed(aAnchor, aTraits.x, 0.0) - aAnchor;
  vec4 world = modelMatrix * vec4(aAnchor + carried + hung * scale, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * tilted);

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vLocal = position;
  vTint = aTint;
  vLook = vec4(aLook.x, aTraits.w, aPart, settle * mix(1.0, aLook.y, bulb));
#ifdef MIRRORED
  vFirst = neighbour(aFirst, carried);
  vFirstTint = aFirstTint;
  vSecond = neighbour(aSecond, carried);
  vSecondTint = aSecondTint;
#endif

  castShadowCoords(world, worldNormal, worldNormal);

  vec4 eye = viewMatrix * world;
  gl_Position = projectionMatrix * eye;
  vec4 nearer = projectionMatrix * (eye + vec4(0.0, 0.0, aLook.x > 4.5 ? 0.02 : mix(mix(0.12, 0.03, swing), 0.1, bulb), 0.0));
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}
