attribute vec4 aSite;
attribute vec4 aAlong;
attribute vec4 aUp;
attribute vec3 aTraits;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying float vRim;
varying float vShade;
varying vec3 vLump;
varying vec2 vSheet;
varying vec2 vPlan;

const float SPRAY_SWAY = 0.17;

float lumps(vec3 spot) {
  return sin(spot.x * 1.9 + spot.y) * cos(spot.z * 2.3 - spot.y * 1.3) + 0.5 * sin(spot.x * 4.3 - spot.z * 3.7);
}

void main() {
  float settled = smoothstep(0.86, 0.99, uGrowth) * step(0.001, aUp.w);
  vec3 up = normalize(mix(aUp.xyz, vec3(0.0, 1.0, 0.0), 0.35));
  vec3 along = normalize(aAlong.xyz - up * dot(aAlong.xyz, up));
  vec3 side = cross(along, up);
  vec3 round = sign(position) * pow(abs(position), vec3(0.8, 0.85, 0.8));
  float knots = 0.62 + 0.38 * abs(sin(position.x * (3.2 + 2.6 * aTraits.z) + aTraits.x * 40.0));
  float bulge = 1.0 + 0.2 * lumps(position * 2.1 + aTraits.z * 37.0) + 0.13 * lumps(position * 4.7 + aTraits.x * 51.0);
  vec3 lump = round * bulge;
  lump.y = lump.y < 0.0 ? lump.y * 0.2 : lump.y * knots;
  float taper = 1.0 - 0.3 * smoothstep(0.0, 1.0, position.x);
  lump.z *= mix(1.0, knots, 0.6);
  vec3 span = vec3(aAlong.w * (0.75 + 0.35 * aTraits.z), aUp.w * 1.45, aUp.w);
  vec3 body = along * lump.x * span.x + side * lump.z * span.y * taper + up * (lump.y * span.z * taper + aUp.w * 0.12);
  vec3 outward = normalize(along * position.x / span.x + side * position.z / span.y + up * position.y / span.z);
  Flutter motion = flutterAt(aAlong.xyz, aTraits.x, SPRAY_SWAY, 0.0, breezeAt(0.0));
  vec3 seat = aAlong.xyz * aAlong.w * 0.86;
  vec3 heap = flutter(motion, seat + body * settled);
  outward = flutter(motion, outward);
  vec3 placed = aSite.xyz;
  carry(placed, heap, outward, aSite.w, 0.0);
  placed += heap;
  vec4 world = modelMatrix * vec4(placed, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * outward);

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vRim = 1.0 - smoothstep(-0.2, 0.7, position.y);
  vShade = aTraits.y;
  vPlan = position.xz;
  vLump = position + aTraits.x * 9.0;
  float spray = max(aAlong.w, 1e-4) / (0.34 + 0.26 * aTraits.z);
  vSheet = vec2(aAlong.w * 0.86 + lump.x * span.x, lump.z * span.y * taper) / spray;
  castShadowCoords(world, worldNormal, worldNormal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
