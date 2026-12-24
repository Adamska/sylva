uniform vec3 uLeafDeep;
uniform vec3 uLeafBright;
uniform vec3 uSubsurface;
uniform float uTranslucency;
uniform float uFrost;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec4 vNeedle;
varying vec3 vSpray;

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float stem = step(vNeedle.x, -0.5);
  float along = max(vNeedle.x, 0.0);
  float phase = vSpray.x;
  float sky = vSpray.y;

  float tone = clamp(vNeedle.z * 0.45 + (phase - 0.5) * 0.6 + 0.25, 0.0, 1.0);
  float warmth = fract(phase * 13.7) - 0.5;
  vec3 leaf = mix(uLeafDeep, uLeafBright, tone) * vec3(1.0 + warmth * 0.18, 1.0, 1.0 - warmth * 0.24);
  leaf *= mix(0.72, 1.12, along) * mix(0.8, 1.18, vNeedle.y);
  leaf = mix(leaf, leaf * vec3(1.35, 1.2, 0.75), smoothstep(0.6, 1.0, vNeedle.z) * 0.55);
  leaf = mix(leaf, vec3(0.34, 0.44, 0.42), smoothstep(-0.3, -0.75, vSpray.z) * 0.3);
  leaf = mix(leaf, vec3(0.42, 0.3, 0.12), smoothstep(0.93, 1.0, along) * 0.45);
  leaf = mix(leaf, vec3(0.085, 0.056, 0.032), stem);

  float burden = uFrost * smoothstep(0.22, 0.7, sky) * smoothstep(0.14, 0.62, 0.86 * valueNoise(vWorldPosition * 1.9 + 3.0) + 0.14 * phase);
  float grains = valueNoise(vWorldPosition * 90.0);
  float snow = burden * smoothstep(0.1, 0.7, normal.y + 0.7 * (grains - 0.5)) * mix(0.95, 0.4, along);
  vec3 albedo = mix(leaf, vec3(0.82, 0.87, 0.94), snow);

  vec4 trim = trimAt(vWorldPosition);
  float open = refuge(trim) * mix(0.55, 1.0, smoothstep(-0.05, 0.6, along + stem * 0.3));
  float sun = castShadow(0) * mix(0.45, 1.0, sky) * mix(0.5, 1.0, open);
  float fill = castShadow(1) * mix(0.45, 1.0, sky) * mix(0.5, 1.0, open);
  vec3 light = ambientLight(normal, sky) * open;
  light += uLamp * lampGlow(trim) * mix(0.8, 0.3, snow);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.3) * sun;
  light += uBackColor * wrappedDiffuse(normal, uBackDirection, 0.25) * fill;
  vec3 color = albedo * light;

  vec3 scatter = mix(leaf * leaf * 2.2, uSubsurface, 0.4);
  float forward = pow(clamp(dot(viewDirection, -uBackDirection), 0.0, 1.0), 4.0);
  color += scatter * uBackColor * DIFFUSE_SCALE * (0.12 + 1.1 * forward) * fill * uTranslucency * (1.0 - snow) * (1.0 - stem) * 0.5;

  vec3 shine = uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, 0.34, 0.05) * sun;
  shine += uBackColor * glossyLobe(normal, viewDirection, uBackDirection, 0.34, 0.05) * fill * 0.7;
  shine += skyRadiance(reflect(-viewDirection, normal)) * (0.05 + 0.5 * fresnelTerm(normal, viewDirection, 5.0)) * open * sky;
  color += shine * (1.0 - stem * 0.8) * (1.0 - snow * 0.7);

  gl_FragColor = vec4(highlightRule(color, vNeedle.w), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
