uniform vec3 uKeyDirection;
uniform vec3 uKeyColor;
uniform vec3 uBackDirection;
uniform vec3 uBackColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;

void main() {
  vec3 normal = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float glance = 0.04 + 0.96 * pow(1.0 - clamp(dot(normal, viewDirection), 0.0, 1.0), 5.0);
  vec3 mirrored = reflect(-viewDirection, normal);
  float toKey = max(dot(mirrored, uKeyDirection), 0.0);
  float toBack = max(dot(mirrored, uBackDirection), 0.0);
  float outer = gl_FrontFacing ? 1.0 : 0.25;
  float glints = (0.5 * pow(toKey, 320.0) + 0.4 * pow(toBack, 200.0)) * outer;

  vec3 dome = mix(uGroundColor, uSkyColor, smoothstep(-0.3, 0.6, mirrored.y)) * 1.5;
  vec3 color = dome * glance;
  color += uKeyColor * (pow(toKey, 320.0) * 0.5 + pow(toKey, 14.0) * 0.03) * outer;
  color += uBackColor * (pow(toBack, 200.0) * 0.4 + pow(toBack, 10.0) * 0.04) * outer;

  gl_FragColor = vec4(color, clamp(0.015 + glance * 0.5 + glints, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
