attribute vec3 aAnchor;
attribute vec3 aAxis;
attribute float aSway;
attribute float aPhase;
attribute float aBranchFactor;
attribute float aShade;
attribute float aRule;
attribute float aLimb;
attribute float aOrgan;
attribute float aCut;

uniform float uSeason;
uniform float uOrganScale;
uniform float uOrganSize;
uniform float uBud;
uniform float uTime;
uniform vec3 uKeyDirection;
uniform vec3 uBackDirection;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vShade;
varying float vPhase;
varying float vRule;
varying float vOrgan;
varying float vCut;
varying float vNest;
varying float vInward;
varying float vTurn;
varying float vNear;

void main() {
  float organ = min(aOrgan, 1.0);
  Flutter motion = flutterAt(aAxis, aPhase, aSway, organ, breezeAt(aLimb));

  float rank = fract(aPhase * 7.31 + 0.137);
  float shed = smoothstep(0.62, 0.97, uSeason);
  float budding = mix(0.4, 1.0, smoothstep(0.0, 0.22, uSeason));
  float gone = step(rank, shed);
  float loose = step(shed, rank) * step(rank, shed + 0.12) * step(0.001, shed) * (1.0 - organ);
  float cycle = fract(uTime * 0.09 + aPhase * 17.0);
  float fall = smoothstep(0.35, 1.0, cycle) * loose;
  float presence = mix(1.0, smoothstep(0.0, 0.08, cycle) * (1.0 - smoothstep(0.92, 1.0, cycle)), loose);

  float unfurl = smoothstep(0.0, 0.25, uGrowth * 1.45 - 0.2 - aBranchFactor);
  float leafScale = unfurl * budding * (1.0 - gone) * presence;
  float scale = mix(leafScale, unfurl * uOrganScale, organ);

  float petal = organ * (1.0 - step(4.5, aOrgan));
  vec3 spread = position - aAnchor;
  vec3 outward = spread - aAxis * dot(spread, aAxis);
  float closing = uBud * petal * 0.8;
  vec3 blade = (spread - outward * closing + aAxis * length(outward) * closing) * scale;
  blade = rotateAbout(flutter(motion, blade), motion.tumble, fall * 9.0);
  vec3 turned = flutter(motion, normal);
  vec3 perch = aAnchor;
  carry(perch, blade, turned, aBranchFactor, aLimb);
  vNear = closeness(aAnchor);
  vec3 descent = vec3(
    sin(cycle * 9.0 + aPhase * 40.0) * 0.3 + uWindDirection.x * uWindStrength * 1.6,
    -(aAnchor.y + 0.5) * fall,
    cos(cycle * 7.0 + aPhase * 31.0) * 0.3 + uWindDirection.y * uWindStrength * 1.6
  ) * fall;

  vec3 swayed = mix(perch, aAnchor, fall) + blade + descent;
  vec4 world = modelMatrix * vec4(swayed, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * rotateAbout(turned, motion.tumble, fall * 9.0));

  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vUv = uv;
  vShade = aShade;
  vPhase = aPhase;
  vRule = aRule;
  vOrgan = aOrgan;
  vCut = aCut;
  vec3 reach = position - aAnchor;
  vec3 radial = reach - aAxis * dot(reach, aAxis);
  vNest = organ * (1.0 - clamp(length(reach) / (uOrganSize * 0.8), 0.0, 1.0));
  vInward = -dot(normal, normalize(radial + vec3(1e-5))) * organ;
  vTurn = smoothstep(0.0, 1.0, smoothstep(0.48, 0.8, uSeason) * 1.5 - rank * 0.5) * (1.0 - organ);

  vec3 towardKey = worldNormal * (dot(worldNormal, uKeyDirection) < 0.0 ? -1.0 : 1.0);
  vec3 towardBack = worldNormal * (dot(worldNormal, uBackDirection) < 0.0 ? -1.0 : 1.0);
  castShadowCoords(world, towardKey, towardBack);

  gl_Position = projectionMatrix * viewMatrix * world;
}
