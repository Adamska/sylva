uniform float uWindTime;
uniform float uWindStrength;
uniform float uTurbulence;
uniform vec2 uWindDirection;
uniform float uSpecimenHeight;
uniform float uTrunkRadius;
uniform float uGrowth;
uniform float uSupple;
uniform float uLaden;
uniform float uNear;
uniform vec3 uNearEye;
uniform highp sampler2D uLimbs;
uniform highp sampler2D uBend;
uniform float uAlive;

const int LIMB_BITS = 10;
const int LIMB_MASK = 1023;
const int LIMB_LEVELS = 4;
const float FULL_WIND = 10.0;

vec3 rotateAbout(vec3 vector, vec3 axis, float angle) {
  return mix(dot(axis, vector) * axis, vector, cos(angle)) + cross(axis, vector) * sin(angle);
}

float breezeAt(float limb) {
  if (uAlive < 0.5) return 0.0;
  int index = int(max(limb, 0.0) + 0.5);
  return texelFetch(uBend, ivec2(index & LIMB_MASK, index >> LIMB_BITS), 0).w;
}

vec3 windward() {
  return normalize(vec3(uWindDirection.x, 0.0, uWindDirection.y) * mat3(modelMatrix));
}

vec3 braced(vec3 point, float flex, float breeze) {
  vec3 site = (modelMatrix * vec4(point, 1.0)).xyz;
  float limber = smoothstep(0.1, 1.0, flex);
  float reach = limber * limber * limber;
  float gust = breeze / FULL_WIND;
  float roll = uWindTime * 0.46;
  vec3 cell = site * mix(0.5, 0.8, uSupple);
  vec3 eddies = vec3(
    sin(roll * 1.7 + cell.y * 1.1 + cell.z * 0.7) + 0.18 * sin(roll * 3.3 + cell.x * 2.3 + cell.y * 1.9),
    0.8 * sin(roll * 2.3 + cell.x * 1.3 + cell.z * 1.1),
    cos(roll * 1.4 + cell.y * 0.9 + cell.x * 0.8) + 0.18 * cos(roll * 3.9 + cell.z * 2.6 + cell.y * 1.4)
  );
  vec3 limb = windward() * gust * 1.2 * (1.0 - uSupple) + eddies * gust * (0.3 + 0.7 * gust) * uTurbulence;
  limb *= reach * mix(0.025, 0.012, uSupple);
  limb.y -= dot(limb.xz, limb.xz) * 1.6 / uSpecimenHeight;
  float weight = uLaden > 0.0 ? trimAt(site).a * uLaden * mix(0.35, 1.0, limber) * uSpecimenHeight * 0.017 : 0.0;
  return limb - vec3(0.0, weight, 0.0);
}

void carry(inout vec3 point, inout vec3 first, inout vec3 second, float flex, float limb) {
  if (uAlive < 0.5 && uLaden <= 0.0) return;
  point += braced(point, flex, limb < 0.0 ? 0.0 : breezeAt(limb));
  if (uAlive < 0.5 || limb < 0.0) return;
  int index = int(limb + 0.5);
  for (int level = 0; level < LIMB_LEVELS; level++) {
    ivec2 cell = ivec2(index & LIMB_MASK, index >> LIMB_BITS);
    vec4 joint = texelFetch(uLimbs, ivec2(cell.x, cell.y * 2), 0);
    vec3 bend = texelFetch(uBend, cell, 0).xyz;
    vec3 lever = point - joint.xyz;
    float turned = length(bend);
    float angle = turned * min(1.15, length(lever) * joint.w);
    if (angle > 1e-5) {
      vec3 axis = bend / turned;
      point = joint.xyz + rotateAbout(lever, axis, angle);
      first = rotateAbout(first, axis, angle);
      second = rotateAbout(second, axis, angle);
    }
    float parent = texelFetch(uLimbs, ivec2(cell.x, cell.y * 2 + 1), 0).x;
    if (parent < 0.0) return;
    index = int(parent + 0.5);
  }
}

vec3 swayed(vec3 point, float flex, float limb) {
  vec3 spare = vec3(0.0, 1.0, 0.0);
  vec3 extra = spare;
  carry(point, spare, extra, flex, limb);
  return point;
}

float closeness(vec3 anchor) {
  if (uNear <= 0.0 || dot(modelMatrix[3].xz, modelMatrix[3].xz) > 0.25) return 0.0;
  vec3 site = (modelMatrix * vec4(anchor, 1.0)).xyz;
  vec3 toEye = uNearEye - site;
  float front = smoothstep(-0.2, 0.05, dot(normalize(site.xz + 1e-4), normalize(toEye.xz + 1e-4)));
  return (1.0 - smoothstep(0.8, 1.0, length(toEye) / uNear)) * front;
}
