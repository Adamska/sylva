attribute vec2 aMark;
attribute vec4 aRoot;
attribute vec4 aPole;
attribute vec4 aSeat;

uniform float uTuft;
uniform float uOrganScale;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vPollen;

void main() {
  vec3 anchor = aRoot.xyz;
  vec3 axis = aPole.xyz;
  vec3 side = normalize(cross(axis, abs(axis.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 front = cross(side, axis);
  vec3 seat = (modelMatrix * vec4(aSeat.xyz, 1.0)).xyz;
  float grown = smoothstep(6.2, 4.6, distance(cameraPosition, seat)) * uOrganScale * smoothstep(0.8, 1.0, uGrowth);
  vec3 local = side * position.x + axis * position.y + front * position.z;
  Flutter motion = flutterAt(axis, aRoot.w, 0.35, 1.0, breezeAt(floor(aPole.w)));
  vec3 outward = normalize(side * aMark.y + front * sin(acos(clamp(aMark.y, -1.0, 1.0))) + axis * 0.6);
  vec3 tuft = flutter(motion, aSeat.xyz - anchor + local * uTuft * 0.92 * grown);
  outward = flutter(motion, outward);
  carry(anchor, tuft, outward, fract(aPole.w), floor(aPole.w));
  vec4 world = modelMatrix * vec4(anchor + tuft, 1.0);
  vWorldPosition = world.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * outward);
  vPollen = vec3(aMark.x, position.y, aSeat.w);
  castShadowCoords(world, vWorldNormal, vWorldNormal);
  gl_Position = grown > 0.01 ? projectionMatrix * viewMatrix * world : vec4(2.0, 2.0, 2.0, 1.0);
}
