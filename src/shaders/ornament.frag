uniform vec3 uLeafDeep;
uniform vec3 uLeafBright;
uniform float uTime;
uniform sampler2D uEnvMap;
uniform float uEnvShare;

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
#endif

const vec3 BRASS = vec3(0.66, 0.42, 0.12);

float nook = 1.0;

float speck(vec3 cell) {
  return fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

vec3 lampGlints(vec3 direction, float blur) {
  vec3 scaled = direction * 4.2;
  vec3 cell = floor(scaled);
  float seed = speck(cell);
  vec3 centre = cell + 0.5 + 0.34 * (vec3(speck(cell + 3.1), speck(cell + 7.7), speck(cell + 11.3)) - 0.5);
  float spot = 1.0 - smoothstep(0.04, 0.17 + blur, length(scaled - centre));
  float twinkle = 0.7 + 0.3 * sin(uTime * (1.0 + 2.0 * seed) + seed * 40.0);
  return uLamp * spot * step(0.25, seed) * twinkle;
}

vec3 envAt(vec3 ray, float blur) {
  vec2 uv = vec2(fract(atan(ray.z, ray.x) / 6.28318531), asin(clamp(ray.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  return textureLod(uEnvMap, uv, blur).rgb;
}

vec3 roomAt(vec3 direction, float blur) {
  float softKey = pow(max(dot(direction, uKeyDirection), 0.0), 3.0);
  float softBack = pow(max(dot(direction, uBackDirection), 0.0), 3.0);
  vec3 lights = uKeyColor * (0.3 * softKey + 2.2 * pow(softKey, 14.0)) + uBackColor * (0.12 * softBack + 1.6 * pow(softBack, 14.0));
  vec3 room = skyRadiance(direction) * 1.4 + uKeyColor * 0.05 + uBackColor * 0.04;
  room = mix(room, envAt(direction, 1.0 + blur * 9.0) * 1.7, uEnvShare) + lights;
  return mix(vec3(dot(room, LUMA)), room, 0.5);
}

vec3 surroundings(vec3 direction, vec3 inward, float blur) {
  vec3 boughs = mix(uLeafDeep, uLeafBright, 0.45);
  boughs = mix(boughs, vec3(dot(boughs, LUMA)), 0.25);
#ifdef MIRRORED
  float clear = 1.0;
  float stride = 0.07;
  vec3 site = vWorldPosition + direction * 0.05;
  vec3 seen = vec3(0.0);
  for (int hop = 0; hop < 9; hop++) {
    vec4 trim = trimAt(site);
    float veil = 1.0 - exp(-trim.b * stride * 34.0);
    vec3 lit = ambientLight(-direction, 1.0) + uKeyColor * 0.16 * max(0.2, dot(-inward, uKeyDirection)) + uBackColor * 0.05;
    seen += clear * (boughs * lit * refuge(trim) * veil * 1.3 + uLamp * lampGlow(trim) * (0.25 + 1.6 * lampGlow(trim)) * stride * 5.0);
    clear *= 1.0 - veil;
    site += direction * stride;
    stride *= 1.22;
  }
  return seen + roomAt(direction, blur) * clear + lampGlints(direction, blur) * (1.0 - clear) * mix(3.2, 0.9, clamp(blur * 4.0, 0.0, 1.0));
#else
  float toTree = smoothstep(0.0, 0.6, dot(direction, inward));
  vec3 lit = uSkyColor + uKeyColor * 0.06 + uLamp * 0.4;
  return mix(roomAt(direction, blur), boughs * lit, toTree * 0.9) + lampGlints(direction, blur) * (0.2 + 0.8 * toTree) * mix(9.0, 1.5, clamp(blur * 4.0, 0.0, 1.0));
#endif
}

#ifdef MIRRORED
vec3 withNeighbour(vec3 behind, vec3 direction, vec4 sphere, vec3 tint, float blur) {
  if (sphere.w > 0.0) return behind;
  float radius = -sphere.w;
  vec3 gap = sphere.xyz - vWorldPosition;
  float along = dot(gap, direction);
  vec3 stray = direction * along - gap;
  float miss = length(stray);
  float edge = radius * (0.05 + blur * 0.7);
  float hit = smoothstep(radius + edge, radius - edge, miss) * step(0.0, along);
  float inset = sqrt(max(radius * radius - miss * miss, 0.0));
  vec3 facing = normalize(stray - direction * inset + vec3(1e-5));
  vec3 sheen = roomAt(reflect(direction, facing), 0.12 + blur) * tint * 1.7;
  sheen += tint * (ambientLight(facing, 0.8) + uKeyColor * wrappedDiffuse(facing, uKeyDirection, 0.3)) * 0.3;
  return mix(behind, sheen, hit * (1.0 - 0.9 * min(blur * 1.6, 1.0)));
}
#endif

vec3 polished(vec3 tint, vec3 normal, vec3 viewDirection, vec3 inward, float roughness, float sun, float fill) {
  vec3 mirrored = reflect(-viewDirection, normal);
  vec3 reflectance = mix(tint * 1.75, vec3(1.0), fresnelTerm(normal, viewDirection, 4.0) * (1.0 - roughness));
  vec3 image = surroundings(mirrored, inward, roughness);
#ifdef MIRRORED
  image = withNeighbour(image, mirrored, vSecond, vSecondTint, roughness);
  image = withNeighbour(image, mirrored, vFirst, vFirstTint, roughness);
#endif
  vec3 color = image * reflectance;
  color += uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, 0.9) * sun * reflectance;
  color += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, 0.9) * fill * reflectance;
  vec3 lacquer = ambientLight(normal, 1.0) * nook + uLamp * (0.03 + 0.7 * lampGlow(trimAt(vWorldPosition))) + uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.4) * sun + uBackColor * wrappedDiffuse(normal, uBackDirection, 0.4) * fill;
  return color + tint * lacquer * mix(0.14, 0.5, roughness);
}

vec3 matte(vec3 tint, vec3 normal, float sun, float fill) {
  vec3 light = ambientLight(normal, 1.0) * nook + uLamp * (0.03 + 0.7 * lampGlow(trimAt(vWorldPosition)));
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.25) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.2) * fill;
  return tint * light;
}

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  vec3 inward = normalize(vec3(-vWorldPosition.x, 0.0, -vWorldPosition.z) + vec3(1e-4, 0.0, 0.0));
  float sun = castShadow(0);
  float fill = castShadow(1);
  float finish = vLook.x;
  nook = mix(0.45, 1.0, refuge(trimAt(vWorldPosition)));
  float facing = clamp(dot(normal, viewDirection), 0.0, 1.0);
  vec3 color;

  if (vLook.z > 0.5 && abs(finish - 3.0) < 0.5) {
    color = matte(vec3(0.02, 0.05, 0.028), normal, sun, fill) + uLamp * vLook.w * 0.03;
  } else if (vLook.z > 0.5) {
    color = polished(BRASS, normal, viewDirection, inward, 0.28, sun, fill);
  } else if (finish < 0.5) {
    float crisp = 1.0 - smoothstep(0.02, 0.09, fwidth(vLocal.y));
    float turn = atan(vLocal.z, vLocal.x);
    float height = vLocal.y + 1.5;
    float swirl = abs(fract(turn * 0.95493 + height * mix(0.55, -0.55, step(0.5, fract(vLook.y * 7.0)))) - 0.5);
    float band = smoothstep(0.1, 0.07, swirl) * smoothstep(0.96, 0.8, abs(height)) * step(0.62, vLook.y) * crisp;
    float dust = band * mix(0.55, 1.0, step(0.5, speck(floor(vLocal * 60.0))));
    color = polished(vTint, normal, viewDirection, inward, 0.05, sun, fill);
    vec3 leafed = matte(vec3(0.92, 0.72, 0.36), normal, sun, fill) * 1.2 + uLamp * 0.5 * step(0.8, speck(floor(vLocal * 60.0) + 3.0));
    color = mix(color, leafed, dust * step(0.1, vTint.r - vTint.g * 1.9));
  } else if (finish < 1.5) {
    color = matte(vTint, normal, sun, fill) * 0.7 + polished(vTint, normal, viewDirection, inward, 0.42, sun, fill) * 0.6;
  } else if (finish < 2.5) {
    vec3 flake = floor(vLocal * 34.0);
    vec3 tipped = normalize(normal + 0.9 * (vec3(speck(flake), speck(flake + 5.3), speck(flake + 9.1)) - 0.5));
    float toKey = pow(clamp(dot(tipped, normalize(viewDirection + uKeyDirection)), 0.0, 1.0), 90.0);
    float toBack = pow(clamp(dot(tipped, normalize(viewDirection + uBackDirection)), 0.0, 1.0), 90.0);
    float toLamps = pow(clamp(dot(tipped, viewDirection), 0.0, 1.0), 70.0) * step(0.55, speck(flake + 1.7));
    color = matte(vTint, normal, sun, fill) * 0.85;
    color += (uKeyColor * toKey * sun + uBackColor * toBack * fill) * 9.0 + uLamp * toLamps * 5.0;
  } else if (finish < 3.5) {
    float twinkle = 0.86 + 0.14 * sin(uTime * (0.7 + 1.9 * vLook.y) + vLook.y * 50.0);
    float height = vLocal.y / 2.6;
    float filament = exp(-pow((height - 0.42) * 4.2, 2.0)) * facing * facing;
    vec3 glass = mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.86, 0.64), clamp(filament * 1.3, 0.0, 1.0));
    color = glass * length(uLamp) * vLook.w * twinkle * (0.55 + 3.6 * filament) + vTint * 0.05;
    color += roomAt(reflect(-viewDirection, normal), 0.1) * (0.04 + 0.6 * fresnelTerm(normal, viewDirection, 4.0));
  } else if (finish < 4.5) {
    vec2 plane = vLocal.xy - vec2(0.0, 0.82);
    float core = 1.0 - smoothstep(0.0, 0.95, length(plane));
    float edge = smoothstep(0.1, 0.0, abs(vLocal.z));
    color = polished(vTint, normal, viewDirection, inward, 0.14, sun, fill) * 1.2;
    color += uLamp * vLook.w * (0.26 + 1.5 * core * core * core + 0.9 * edge) * mix(vTint * 1.3, vec3(1.0), 0.35 * core) * (0.55 + 0.75 * facing);
  } else {
    color = matte(vTint, normal, sun, fill);
  }

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
