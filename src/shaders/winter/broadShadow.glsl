#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
const int SCOUTS = 6;

float shadowTap(int index, vec3 spot, vec2 stray) {
  vec3 probe = vec3(spot.xy + stray, spot.z - 0.0006);
  return index == 0 ? texture(directionalShadowMap[0], probe) : texture(directionalShadowMap[1], probe);
}
#endif

float broadShadow(int index, vec3 site, vec3 toLight) {
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
    if (!receiveShadow) return 1.0;
    float flatness = max(dot(toLight.xz, toLight.xz), 1e-3);
    float reach = clamp(-dot(site.xz, toLight.xz) / flatness, 0.0, 8.0);
    float blur = (0.012 + 0.03 * max(reach - 0.7, 0.0)) / SHADOW_SPAN;
    vec4 place = index == 0 ? vDirectionalShadowCoord[0] : vDirectionalShadowCoord[1];
    vec3 spot = place.xyz / place.w;
    if (spot.x < 0.0 || spot.y < 0.0 || spot.x > 1.0 || spot.y > 1.0) return 1.0;
    float turn = interleavedGradientNoise(gl_FragCoord.xy) * PI2;
    float lit = 0.0;
    for (int tap = SHADOW_TAPS - SCOUTS; tap < SHADOW_TAPS; tap++) lit += shadowTap(index, spot, vogelDiskSample(tap, SHADOW_TAPS, turn) * blur);
    if (lit < 0.01 || lit > float(SCOUTS) - 0.01) return lit / float(SCOUTS);
    for (int tap = 0; tap < SHADOW_TAPS - SCOUTS; tap++) lit += shadowTap(index, spot, vogelDiskSample(tap, SHADOW_TAPS, turn) * blur);
    return lit / float(SHADOW_TAPS);
  #else
    return 1.0;
  #endif
}
