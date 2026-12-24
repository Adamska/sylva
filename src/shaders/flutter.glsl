uniform float uFlutter;
uniform vec4 uLeafWind;
uniform vec4 uOrganWind;
uniform vec2 uLeafGrip;

struct Flutter {
  vec3 axis;
  vec3 hinge;
  vec3 give;
  vec3 tumble;
  float twist;
  float swing;
  float lean;
};

Flutter flutterAt(vec3 axis, float phase, float sway, float organ, float breeze) {
  vec4 traits = mix(uLeafWind, uOrganWind, organ);
  float along = clamp(sway * uLeafGrip.x * 2.0 - 1.0, 0.0, 1.0);
  float leaf = mix(along * (0.4 + 0.6 * along), 0.5 + 0.5 * along, uLeafGrip.y) * step(1e-4, sway);
  float hold = mix(leaf, sway, organ);

  float share = breeze * uFlutter;
  float eager = traits.y * (0.7 + 0.6 * fract(phase * 13.7));
  float loose = smoothstep(eager, eager * 4.5, share);
  float beat = uWindTime * traits.x * 0.5 * (0.85 + 0.3 * phase) + phase * 37.7;
  float lull = 0.5 + 0.3 * sin(uWindTime * (0.7 + 0.9 * phase) + phase * 91.0) + 0.2 * sin(uWindTime * (1.9 + 1.7 * phase) + phase * 53.0);
  float burst = mix(lull * lull * 1.3, 0.55 + 0.45 * lull, loose);
  float drive = traits.z * hold * (0.1 * smoothstep(0.1, traits.y, share) + 0.9 * loose) * burst;
  float twist = (0.62 * sin(beat) + 0.26 * sin(beat * 1.618 + 1.3) + 0.14 * sin(beat * 2.41 + 4.1)) * drive;
  float swing = (0.65 * sin(beat * 0.71 + phase * 11.0) + 0.35 * sin(beat * 1.13 + 2.4)) * drive * 0.55;

  float press = pow(max(share, 0.0) / 8.0, 1.3);
  float bow = traits.w * press / (1.0 + 0.75 * traits.w * press);
  float ring = 1.0 + 0.24 * sin(beat * 0.5 + phase * 5.0) + 0.14 * sin(beat * 0.79 + phase * 19.0);
  vec3 torque = cross(axis, windward());
  float lean = min(1.35, bow * ring * hold) * length(torque);

  float limp = step(0.62, fract(phase * 5.31 + 0.2)) * (1.0 - organ) * step(0.45, traits.z) * hold;
  twist += limp * smoothstep(8.0, 14.0, share) * (2.1 + 0.4 * sin(beat * 0.31));

  vec3 tumble = normalize(vec3(sin(phase * 40.0), 0.35, cos(phase * 40.0)));
  vec3 hinge = normalize(cross(axis, tumble) + vec3(1e-5));
  return Flutter(axis, hinge, normalize(torque + vec3(1e-5)), tumble, twist, swing, lean);
}

vec3 flutter(Flutter motion, vec3 vector) {
  return rotateAbout(rotateAbout(rotateAbout(vector, motion.axis, motion.twist), motion.hinge, motion.swing), motion.give, motion.lean);
}
