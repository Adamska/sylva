uniform sampler2D tDiffuse;
uniform sampler2D uIceTile;
uniform float uMirror;

varying vec4 vMirror;
varying vec3 vWorldPosition;

const vec3 UP = vec3(0.0, 1.0, 0.0);
const float TILE = 0.105;

vec4 mirrored(vec2 uv, float blur) {
  vec2 texel = exp2(blur) / vec2(textureSize(tDiffuse, 0));
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  vec2 spin = vec2(cos(turn) * 0.6, sin(turn) * 1.5) * texel;
  vec2 across = vec2(-spin.y * 0.4, spin.x * 2.5);
  vec4 image = textureLod(tDiffuse, uv, blur) * 0.32;
  image += (textureLod(tDiffuse, uv + spin, blur) + textureLod(tDiffuse, uv - spin, blur)) * 0.17;
  image += (textureLod(tDiffuse, uv + across, blur) + textureLod(tDiffuse, uv - across, blur)) * 0.17;
  return image;
}

void main() {
  vec3 site = vWorldPosition;
  vec2 spot = site.xz;
  float reach = length(spot);
  vec3 viewDirection = normalize(cameraPosition - site);
  float footprint = length(fwidth(site));
  vec3 bent = refract(-viewDirection, UP, 0.763);
  vec2 slide = bent.xz / max(-bent.y, 0.2) * TILE;

  vec2 uv = spot * TILE;
  vec4 skin = texture2D(uIceTile, uv);
  vec4 broad = texture2D(uIceTile, vec2(uv.y, -uv.x) * 0.31 + 0.43);
  float veins = skin.r + 0.7 * texture2D(uIceTile, uv + slide * 0.06).r + 0.5 * texture2D(uIceTile, uv + slide * 0.14).r + 0.35 * texture2D(uIceTile, uv + slide * 0.26).r;
  float bubbles = texture2D(uIceTile, uv * 1.7 + slide * 0.12).b;
  float swept = 0.52 * skin.a + 0.48 * broad.a;
  float bank = smoothstep(5.0, 2.9, reach + 5.2 * (broad.a - 0.5) + 2.6 * (skin.a - 0.5));
  float level = swept + 0.13 * smoothstep(9.0, 70.0, reach) + 0.42 * bank - 0.02;
  float crisp = clamp(footprint * 1.6, 0.012, 0.075);
  float cover = smoothstep(0.625 - crisp, 0.625 + crisp, level);
  float brink = smoothstep(0.6, 0.625, level) * smoothstep(0.7, 0.63, level);
  float shade = smoothstep(0.52, 0.625, level) * (1.0 - cover) * smoothstep(0.09, 0.02, footprint);

  SnowPatch snow = snowPatch(spot, UP, 0.34);
  float sun = broadShadow(0, site, uKeyDirection);
  float rim = broadShadow(1, site, uBackDirection);
  float powder = smoothstep(0.36, 0.66, level + 0.05 * (snow.grain - 0.5)) * smoothstep(9.0, 3.4, reach) * 0.55;
  vec3 frost = vec3(0.0);
  if (max(cover, powder) > 0.004) frost = shadeSnow(snow, site, viewDirection, footprint, sun, rim, 0.9) * (1.0 + 0.22 * brink);

  vec2 tilt = (texture2D(uSnowTile, spot * 0.13).rg - 0.5) * 0.022 + (skin.a - 0.5) * 0.006;
  vec3 ice = vec3(0.0);
  if (cover < 0.996) {
    vec3 normal = normalize(vec3(tilt.x, 1.0, tilt.y));
    vec3 bounced = reflect(-viewDirection, normal);
    bounced.y = abs(bounced.y);
    float haze = 0.6 + 2.4 * smoothstep(0.38, 0.62, swept) + 1.2 * skin.g;
    vec3 above = firmament(bounced) + auroraAt(bounced);
    vec4 terrain = landscapeAt(bounced, 1.0 + haze);
    above = mix(above, paintLandscape(terrain / max(terrain.a, 1e-3), bounced), terrain.a);
    vec4 image = mirrored(vMirror.xy / vMirror.w + tilt * vec2(0.9, 2.2), haze) * uMirror;
    above = above * (1.0 - clamp(image.a, 0.0, 1.0)) + min(image.rgb, vec3(9.0));

    float glance = 0.05 + 0.95 * pow(1.0 - clamp(dot(normal, viewDirection), 0.0, 1.0), 3.6);
    vec3 lamp = hearthLight(site, UP, 0.5);
    vec3 inside = ambientLight(UP, 1.0) + uKeyColor * 0.12 * sun + uBackColor * 0.12 * rim + lamp * 0.8;
    vec3 body = vec3(0.006, 0.03, 0.042) * inside * 1.6;
    body += vec3(0.42, 0.74, 0.86) * inside * (0.19 * veins + 0.1 * skin.g + 0.2 * bubbles + 0.05 * swept);
    ice = body * (1.0 - glance) + above * glance * (1.0 - 0.3 * clamp(veins, 0.0, 1.0));
    ice += uBackColor * min(glossyLobe(normal, viewDirection, uMoonDirection, 0.2, 0.04), 1.5) * 0.3;
  }

  vec3 color = mix(ice * (1.0 - 0.5 * shade), frost, max(cover, powder));
  vec3 veil = firmament(normalize(vec3(-viewDirection.x, 0.02, -viewDirection.z))) * 0.72;
  color = mix(color, veil, 1.0 - exp(-max(reach - 8.0, 0.0) * 0.0085));
  gl_FragColor = vec4(color, 1.0 - smoothstep(105.0, 165.0, reach));
}
