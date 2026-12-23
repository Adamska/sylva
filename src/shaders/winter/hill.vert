varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  castShadowCoords(world, worldNormal, worldNormal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
