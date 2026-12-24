varying vec3 vWorldPosition;
varying float vHeight;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  vHeight = uv.y;
  gl_Position = projectionMatrix * viewMatrix * world;
}
