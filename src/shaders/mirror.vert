uniform mat4 textureMatrix;

varying vec4 vMirror;
varying vec3 vWorldPosition;

void main() {
  vMirror = textureMatrix * vec4(position, 1.0);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
