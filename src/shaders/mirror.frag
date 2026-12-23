uniform sampler2D tDiffuse;
uniform vec3 color;
uniform float uPolish;

varying vec4 vMirror;
varying vec3 vWorldPosition;

float tileHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float smear(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(tileHash(cell), tileHash(cell + vec2(1.0, 0.0)), f.x), mix(tileHash(cell + vec2(0.0, 1.0)), tileHash(cell + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = vMirror.xy / vMirror.w;
  float reach = length(vWorldPosition.xz);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float wear = 0.6 * smear(vWorldPosition.xz * 1.7) + 0.4 * smear(vWorldPosition.xz * 7.3 + 3.1);
  float blur = 1.0 + 2.6 * smoothstep(1.2, 8.0, reach) + 1.4 * wear;
  vec2 texel = exp2(blur) / vec2(textureSize(tDiffuse, 0));
  float turn = tileHash(gl_FragCoord.xy) * 6.2831853;
  vec2 spin = vec2(cos(turn), sin(turn)) * texel * 0.75;

  vec3 image = textureLod(tDiffuse, uv, blur).rgb * 0.36;
  image += textureLod(tDiffuse, uv + spin, blur).rgb * 0.16;
  image += textureLod(tDiffuse, uv - spin, blur).rgb * 0.16;
  image += textureLod(tDiffuse, uv + vec2(-spin.y, spin.x), blur).rgb * 0.16;
  image += textureLod(tDiffuse, uv - vec2(-spin.y, spin.x), blur).rgb * 0.16;

  float grazing = 0.06 + 0.94 * pow(1.0 - clamp(viewDirection.y, 0.0, 1.0), 4.0);
  float fade = 1.0 - smoothstep(3.5, 13.0, reach);
  gl_FragColor = vec4(image * color * grazing * uPolish * mix(0.7, 1.0, wear) * fade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
