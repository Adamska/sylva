#include <common>
#include <packing>

uniform bool receiveShadow;

#include <shadowmap_pars_fragment>

uniform vec3 uKeyDirection;
uniform vec3 uKeyColor;
uniform vec3 uBackDirection;
uniform vec3 uBackColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uRimColor;
uniform float uHighlightRule;
uniform float uHighlight;
uniform vec3 uLamp;
uniform vec4 uCoil;

const float DIFFUSE_SCALE = 0.31830989;
const vec3 HIGHLIGHT_TINT = vec3(0.85, 0.6, 0.26);
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

float castShadow(int index) {
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
    if (index == 1) {
      DirectionalLightShadow back = directionalLightShadows[1];
      return receiveShadow ? getShadow(directionalShadowMap[1], back.shadowMapSize, back.shadowIntensity, back.shadowBias, back.shadowRadius, vDirectionalShadowCoord[1]) : 1.0;
    }
  #endif
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    if (index == 0) {
      DirectionalLightShadow key = directionalLightShadows[0];
      return receiveShadow ? getShadow(directionalShadowMap[0], key.shadowMapSize, key.shadowIntensity, key.shadowBias, key.shadowRadius, vDirectionalShadowCoord[0]) : 1.0;
    }
  #endif
  return 1.0;
}

vec3 ambientLight(vec3 normal, float sky) {
  float up = normal.y * 0.5 + 0.5;
  return mix(uGroundColor * (0.3 + 0.7 * sky), uSkyColor * (0.1 + 0.9 * sky), up * up * (3.0 - 2.0 * up));
}

vec3 skyRadiance(vec3 direction) {
  vec3 horizon = mix(uGroundColor, uSkyColor, 0.65) * 1.2;
  vec3 dome = direction.y > 0.0 ? mix(horizon, uSkyColor, smoothstep(0.0, 0.8, direction.y)) : mix(horizon, uGroundColor, smoothstep(0.0, -0.4, direction.y));
  float back = pow(max(dot(direction, uBackDirection), 0.0), 8.0);
  float key = pow(max(dot(direction, uKeyDirection), 0.0), 8.0);
  return dome + (uBackColor * back + uKeyColor * key) * 0.12;
}

vec3 lampLight(vec3 site, float sky) {
  float turn = (site.y - uCoil.x) / uCoil.y - atan(site.z, site.x) + uCoil.z;
  float gap = (fract(turn / 6.28318531 + 0.5) - 0.5) * 6.28318531 * uCoil.y;
  float near = exp(-gap * gap / (uCoil.w * uCoil.w)) * smoothstep(-2.0 * uCoil.w, 0.0, site.y - uCoil.x);
  return uLamp * (mix(0.05, 0.02, sky) + near * mix(0.12, 0.3, sky));
}

float wrappedDiffuse(vec3 normal, vec3 lightDirection, float wrap) {
  return DIFFUSE_SCALE * max((dot(normal, lightDirection) + wrap) / (1.0 + wrap), 0.0);
}

float fresnelTerm(vec3 normal, vec3 viewDirection, float power) {
  return pow(1.0 - clamp(dot(normal, viewDirection), 0.0, 1.0), power);
}

float glossyLobe(vec3 normal, vec3 viewDirection, vec3 lightDirection, float roughness, float reflectance) {
  vec3 halfVector = normalize(viewDirection + lightDirection);
  float nl = max(dot(normal, lightDirection), 0.0);
  float nv = max(dot(normal, viewDirection), 0.001);
  float nh = max(dot(normal, halfVector), 0.0);
  float vh = clamp(dot(viewDirection, halfVector), 0.0, 1.0);
  float alpha = roughness * roughness;
  float alpha2 = alpha * alpha;
  float spread = nh * nh * (alpha2 - 1.0) + 1.0;
  float distribution = alpha2 / (PI * spread * spread);
  float k = alpha * 0.5;
  float visibility = 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
  float fresnel = reflectance + (1.0 - reflectance) * pow(1.0 - vh, 5.0);
  return min(distribution * visibility * fresnel * nl, 6.0);
}

vec3 bumpNormal(vec3 normal, vec3 position, float height, float strength) {
  vec3 dpdx = dFdx(position);
  vec3 dpdy = dFdy(position);
  vec3 r1 = cross(dpdy, normal);
  vec3 r2 = cross(normal, dpdx);
  float determinant = dot(dpdx, r1);
  vec3 gradient = sign(determinant) * (dFdx(height) * r1 + dFdy(height) * r2);
  vec3 bent = abs(determinant) * normal - strength * gradient;
  float size = dot(bent, bent);
  return size > 0.0 ? bent * inversesqrt(size) : normal;
}

vec3 highlightRule(vec3 color, float rule) {
  float hit = 1.0 - smoothstep(0.3, 0.7, abs(rule - uHighlightRule));
  vec3 lifted = color * 1.2 + HIGHLIGHT_TINT * 0.4;
  return mix(color, mix(color * 0.12, lifted, hit), uHighlight);
}
