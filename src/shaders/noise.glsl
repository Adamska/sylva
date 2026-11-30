float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float valueNoise(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float bottom = mix(
    mix(hash13(cell), hash13(cell + vec3(1.0, 0.0, 0.0)), f.x),
    mix(hash13(cell + vec3(0.0, 1.0, 0.0)), hash13(cell + vec3(1.0, 1.0, 0.0)), f.x),
    f.y
  );
  float top = mix(
    mix(hash13(cell + vec3(0.0, 0.0, 1.0)), hash13(cell + vec3(1.0, 0.0, 1.0)), f.x),
    mix(hash13(cell + vec3(0.0, 1.0, 1.0)), hash13(cell + vec3(1.0, 1.0, 1.0)), f.x),
    f.y
  );
  return mix(bottom, top, f.z);
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

vec2 plateCells(vec3 p) {
  vec3 base = floor(p);
  vec3 local = fract(p);
  float nearest = 8.0;
  float second = 8.0;
  float tone = 0.5;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      for (int z = -1; z <= 1; z++) {
        vec3 offset = vec3(float(x), float(y), float(z));
        vec3 jitter = hash33(base + offset);
        vec3 delta = offset + jitter - local;
        float distance = dot(delta, delta);
        if (distance < nearest) {
          second = nearest;
          nearest = distance;
          tone = fract(jitter.x * 7.31 + jitter.y);
        } else if (distance < second) {
          second = distance;
        }
      }
    }
  }
  return vec2(sqrt(second) - sqrt(nearest), tone);
}
