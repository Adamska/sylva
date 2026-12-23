uniform sampler2D uShafts;
uniform vec2 uTexel;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 haze = texture2D(uShafts, uv + uTexel * vec2(0.5, 0.5)).rgb;
  haze += texture2D(uShafts, uv + uTexel * vec2(-0.5, 0.5)).rgb;
  haze += texture2D(uShafts, uv + uTexel * vec2(0.5, -0.5)).rgb;
  haze += texture2D(uShafts, uv + uTexel * vec2(-0.5, -0.5)).rgb;
  outputColor = vec4(haze * 0.25, 1.0);
}
