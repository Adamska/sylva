attribute vec3 aPaper;
attribute vec3 aTrim;
attribute vec4 aLocal;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vPaper;
varying vec3 vTrim;
varying vec4 vLocal;
varying vec2 vUv;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
  vWorldPosition = world.xyz;
  vWorldNormal = worldNormal;
  vPaper = aPaper;
  vTrim = aTrim;
  vLocal = aLocal;
  vUv = uv;
  castShadowCoords(world, worldNormal, worldNormal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
