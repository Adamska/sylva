varying vec2 vScreen;
varying vec3 vRay;

void main() {
  vec4 eye = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vScreen = position.xy;
  vRay = transpose(mat3(viewMatrix)) * (eye.xyz / eye.w);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
