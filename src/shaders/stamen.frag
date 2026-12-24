uniform vec3 uOrganColor;
uniform vec3 uOrganCore;

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec3 vPollen;

void main() {
  vec3 normal = normalize(vWorldNormal);
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float anther = smoothstep(0.55, 0.9, vPollen.x);
  vec3 albedo = mix(mix(uOrganColor * vec3(0.8, 0.45, 0.5), vec3(0.92, 0.84, 0.82), smoothstep(0.0, 0.3, vPollen.y)), mix(uOrganCore, vec3(0.9, 0.62, 0.16), 0.3), anther);
  float sun = mix(0.4, 1.0, castShadow(0));
  float rim = mix(0.4, 1.0, castShadow(1));
  vec3 light = ambientLight(normal, vPollen.z);
  light += uKeyColor * wrappedDiffuse(normal, uKeyDirection, 0.5) * sun + uBackColor * wrappedDiffuse(normal, uBackDirection, 0.5) * rim;
  light += softbox(normal, viewDirection, vPollen.z);
  vec3 color = albedo * light * mix(0.6, 1.0, smoothstep(0.0, 0.25, vPollen.y));
  color += uKeyColor * glossyLobe(normal, viewDirection, uKeyDirection, 0.45, 0.04) * sun * 0.6;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
