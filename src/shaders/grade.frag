uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;
uniform float uContrast;
uniform float uSaturation;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 color = clamp(inputColor.rgb, 0.0, 1.0);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color *= mix(uShadowTint, uHighlightTint, smoothstep(0.02, 0.65, luma));
  color = mix(color, color * color * (3.0 - 2.0 * color), uContrast);
  color = mix(vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), color, uSaturation);
  outputColor = vec4(color, inputColor.a);
}
