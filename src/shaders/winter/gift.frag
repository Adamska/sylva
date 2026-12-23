varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vPaper;
varying vec3 vTrim;
varying vec4 vLocal;
varying vec2 vUv;

float soften(float edge, float value) {
  float width = fwidth(value) + 1e-4;
  return smoothstep(edge - width, edge + width, value);
}

float motif(vec2 spot, float kind) {
  float stripes = soften(0.5, abs(fract((spot.x + spot.y) * 5.5) - 0.5) * 2.0);
  vec2 cell = fract(spot * 9.0) - 0.5;
  float dots = 1.0 - soften(0.2, length(cell));
  vec2 flake = fract(spot * 5.0) - 0.5;
  float turn = atan(flake.y, flake.x);
  float arm = abs(sin(turn * 3.0)) * length(flake);
  float star = (1.0 - soften(0.045, arm)) * (1.0 - soften(0.34, length(flake)));
  return kind < 0.5 ? 0.0 : kind < 1.5 ? stripes : kind < 2.5 ? dots : star;
}

void main() {
  vec3 facing = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 site = vWorldPosition;
  vec3 viewDirection = normalize(cameraPosition - site);
  float ribbon = step(3.5, vLocal.w);
  float crease = texture2D(uSnowTile, vLocal.xy * 0.9 + vLocal.z * 0.37).b;
  vec3 normal = bumpNormal(facing, site, crease, 0.012 * (1.0 - ribbon));
  float mark = motif(vLocal.xy, vLocal.w) * (1.0 - ribbon);
  float ribs = 0.92 + 0.08 * sin(vUv.x * 90.0);
  vec3 tint = mix(mix(vPaper, vTrim, mark), vTrim * ribs, ribbon);
  float metal = mix(0.62 + 0.25 * mark, 0.85, ribbon);
  float roughness = mix(0.34, 0.3, ribbon);

  float sun = castShadow(0);
  float rim = castShadow(1);
  float open = smoothstep(0.35, 1.7, length(site.xz)) * 0.7 + 0.3;
  vec3 light = ambientLight(normal, open) * 1.5 + envAt(normal, 6.0) * 0.8 + uHearth * 0.35 * (0.7 - 0.3 * normal.y);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.15) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.15) * rim;
  light += hearthLight(site, normal, 0.2);
  vec3 color = tint * light * (1.0 - 0.5 * metal);

  vec3 bounced = reflect(-viewDirection, normal);
  vec3 reflectance = mix(vec3(0.05), tint, metal);
  reflectance += (1.0 - reflectance) * fresnelTerm(normal, viewDirection, 5.0) * 0.6;
  vec3 toLamp = normalize(vec3(0.0, 1.5, 0.0) - site * vec3(0.55, 1.0, 0.55));
  color += (envAt(bounced, 2.4 + 2.0 * crease) * open * 2.2 + uHearth * pow(max(dot(bounced, toLamp), 0.0), 7.0) * 1.3) * reflectance;
  color += uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, roughness, 0.5) * sun * reflectance;
  color += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, roughness, 0.5) * rim * reflectance;

  float settled = smoothstep(0.55, 0.9, facing.y) * smoothstep(0.5, 0.62, texture2D(uSnowTile, site.xz * 1.3).b + 0.1 * texture2D(uSnowTile, site.xz * 5.0).a);
  vec3 dust = vec3(0.86, 0.9, 0.96) * (ambientLight(facing, open) + uKeyColor * wrappedDiffuse(facing, uKeyDirection, 0.3) * sun + uBackColor * wrappedDiffuse(facing, uBackDirection, 0.3) * rim + hearthLight(site, facing, 0.3));
  gl_FragColor = vec4(mix(color, dust, settled * 0.85), 1.0);
}
