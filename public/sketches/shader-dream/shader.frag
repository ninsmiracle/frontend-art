precision highp float;

uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;

varying vec2 vTexCoord;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(a, b, u.x) +
    (c - a) * u.y * (1.0 - u.x) +
    (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;

  for (int i = 0; i < 5; i++) {
    value += noise(p) * amplitude;
    p *= 2.03;
    amplitude *= 0.5;
  }

  return value;
}

void main() {
  vec2 uv = vTexCoord;
  vec2 centered = uv - 0.5;
  centered.x *= uResolution.x / uResolution.y;

  float time = uTime * 0.16;
  float mouseInfluence = distance(uv, uMouse);

  float warp = fbm(centered * 2.5 + vec2(time, -time));
  float halo = 0.18 / max(length(centered + vec2(0.0, sin(time) * 0.06)), 0.02);
  float ring = smoothstep(0.26, 0.24, abs(length(centered) - 0.22 + warp * 0.08));
  float sparkle = smoothstep(0.75, 1.0, fbm(centered * 8.0 - time));

  vec3 base = mix(
    vec3(0.08, 0.04, 0.18),
    vec3(0.97, 0.55, 0.83),
    smoothstep(-0.2, 0.6, centered.y + warp * 0.2)
  );
  vec3 aqua = vec3(0.43, 0.93, 0.96);
  vec3 color = mix(base, aqua, ring * 0.55 + halo * 0.12);

  color += halo * vec3(0.7, 0.8, 1.0);
  color += sparkle * 0.07;
  color += (1.0 - smoothstep(0.0, 0.55, mouseInfluence)) * vec3(0.12, 0.08, 0.18);

  float vignette = smoothstep(0.95, 0.18, length(centered));
  color *= vignette;

  gl_FragColor = vec4(color, 1.0);
}
