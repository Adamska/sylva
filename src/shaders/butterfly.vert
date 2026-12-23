varying vec2 vUv;
varying vec3 vTint;
varying vec3 vNormal;

void main() {
  mat4 placed = modelMatrix * instanceMatrix;
  vUv = uv;
  vTint = instanceColor;
  vNormal = normalize(mat3(placed) * normal);
  gl_Position = projectionMatrix * viewMatrix * placed * vec4(position, 1.0);
}
