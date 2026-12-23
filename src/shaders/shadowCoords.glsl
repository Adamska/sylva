#include <common>
#include <shadowmap_pars_vertex>

void castShadowCoords(vec4 world, vec3 keyNormal, vec3 backNormal) {
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * (world + vec4(keyNormal * directionalLightShadows[0].shadowNormalBias, 0.0));
  #endif
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
    vDirectionalShadowCoord[1] = directionalShadowMatrix[1] * (world + vec4(backNormal * directionalLightShadows[1].shadowNormalBias, 0.0));
  #endif
}
