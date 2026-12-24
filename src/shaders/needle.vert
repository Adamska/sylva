attribute vec3 aCore;
attribute vec2 aMark;
attribute vec3 aAnchor;
attribute vec4 aAlong;
attribute vec4 aSide;
attribute vec4 aTraits;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec4 vNeedle;
varying vec3 vSpray;

void main() {
  float near = closeness(aAnchor);
  float grown = smoothstep(0.0, 0.6, near) * smoothstep(0.7, 0.98, uGrowth);
  vec3 along = aAlong.xyz;
  vec3 side = normalize(aSide.xyz - along * dot(aSide.xyz, along));
  vec3 up = cross(along, side);
  up *= up.y < 0.0 ? -1.0 : 1.0;
  vec3 local = mix(aCore, position, grown) * aAlong.w;
  vec3 blade = side * local.x + up * local.y * grown + along * local.z;
  vec3 outward = side * normal.x + up * normal.y + along * normal.z;
  Flutter motion = flutterAt(along, aTraits.x, 0.22 * (0.5 + 0.5 * aCore.z), 0.0, breezeAt(0.0));
  blade = flutter(motion, blade);
  outward = flutter(motion, outward);
  vec3 perch = aAnchor;
  carry(perch, blade, outward, aTraits.y, 0.0);
  vec4 world = modelMatrix * vec4(perch + blade, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * outward);

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vNeedle = vec4(aMark, aCore.z, aSide.w);
  vSpray = vec3(aTraits.x, aTraits.z, normal.y);
  castShadowCoords(world, worldNormal, worldNormal);
  gl_Position = grown > 0.0 ? projectionMatrix * viewMatrix * world : vec4(2.0, 2.0, 2.0, 1.0);
}
