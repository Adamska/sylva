attribute vec4 aSeed;

uniform float uTime;
uniform float uScale;
uniform vec3 uGale;
uniform vec3 uHearth;
uniform vec3 uKeyColor;
uniform vec3 uBackColor;
uniform vec3 uBackDirection;

varying vec4 vTone;
varying vec4 vPose;

const vec3 BOX = vec3(17.0, 11.0, 17.0);

void main() {
  float fall = mix(0.32, 0.72, aSeed.w);
  vec3 drift = vec3(uGale.x, -fall, uGale.z) * uTime;
  drift.x += 0.32 * sin(uTime * (0.5 + 0.5 * aSeed.x) + aSeed.y * 40.0);
  drift.z += 0.32 * cos(uTime * (0.4 + 0.5 * aSeed.z) + aSeed.x * 40.0);
  vec3 site = mod(aSeed.xyz * BOX + drift - cameraPosition, BOX) - 0.5 * BOX + cameraPosition;
  vec4 eye = viewMatrix * vec4(site, 1.0);
  float away = -eye.z;
  float edge = 1.0 - smoothstep(0.38, 0.5, max(abs(site.x - cameraPosition.x) / BOX.x, max(abs(site.y - cameraPosition.y) / BOX.y, abs(site.z - cameraPosition.z) / BOX.z)));

  float focus = clamp(abs(away - 11.0) / 11.0, 0.0, 1.0);
  float size = (0.012 + 0.02 * aSeed.w * aSeed.w) * uScale / max(away, 0.35);
  float drawn = clamp(size, 1.7, 90.0);
  float strength = min(1.0, size * size / (drawn * drawn));
  strength *= mix(1.0, 0.75, focus) * smoothstep(0.5, 1.4, away);

  float reach = dot(site.xz, site.xz) + 0.5 * pow(max(site.y - 2.5, 0.0), 2.0);
  float toward = pow(max(dot(normalize(site - cameraPosition), uBackDirection), 0.0), 6.0);
  vTone.rgb = uKeyColor * 0.32 + uBackColor * (0.16 + 0.8 * toward) + uHearth * 2.4 / (1.0 + reach);
  vTone.a = strength * edge * step(0.45, away) * smoothstep(-0.55, -0.35, site.y);
  float spin = uTime * (aSeed.x - 0.5) * 2.4 + aSeed.y * 40.0;
  float tilt = 0.45 + 0.55 * abs(sin(uTime * (0.4 + aSeed.z) + aSeed.x * 30.0));
  vPose = vec4(cos(spin), sin(spin), tilt, smoothstep(9.0, 16.0, drawn));
  gl_PointSize = drawn;
  gl_Position = projectionMatrix * eye;
}
