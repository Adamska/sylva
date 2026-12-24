uniform sampler2D uStill;
uniform float uVeil;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 still = texture2D(uStill, uv).rgb;
  still = mix(pow((still + 0.055) / 1.055, vec3(2.4)), still / 12.92, vec3(lessThanEqual(still, vec3(0.04045))));
  outputColor = vec4(mix(inputColor.rgb, still, uVeil), inputColor.a);
}
