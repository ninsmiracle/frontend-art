precision highp float;

uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uLoopPhase;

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
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += noise(p) * amp;
    p = p * 2.02 + vec2(7.31, -5.19);
    amp *= 0.5;
  }
  return sum;
}

float butterflyShape(vec2 p, float flap) {
  vec2 q = p;
  q.y += 0.04;
  q.x = abs(q.x);

  float wingA = length((q - vec2(0.18 + flap * 0.04, 0.10)) / vec2(0.30, 0.20));
  float wingB = length((q - vec2(0.16 + flap * 0.02, -0.19)) / vec2(0.22, 0.16));
  float wings = min(wingA, wingB);
  float wingMask = 1.0 - smoothstep(0.98, 1.04, wings);

  float body = 1.0 - smoothstep(0.030, 0.055, length(p * vec2(1.0, 0.45)));
  float tail = 1.0 - smoothstep(0.050, 0.088, length((p - vec2(0.0, 0.15)) * vec2(0.8, 2.5)));

  return max(wingMask, max(body, tail * 0.7));
}

vec3 neonPalette(float t) {
  vec3 pink = vec3(1.0, 0.47, 0.86);
  vec3 cyan = vec3(0.53, 0.95, 1.0);
  vec3 lilac = vec3(0.82, 0.70, 1.0);
  return mix(mix(pink, cyan, t), lilac, 0.35 + 0.3 * sin(t * 6.28318));
}

void main() {
  vec2 uv = vTexCoord;
  vec2 p = uv - 0.5;
  p.x *= uResolution.x / uResolution.y;

  float t = uLoopPhase;
  float loopBeat = 0.5 + 0.5 * sin(t * 6.28318);
  float flap = 0.5 + 0.5 * sin(t * 6.28318 * 2.0 + 0.5);

  float intro = clamp(uTime / 3.0, 0.0, 1.0);
  float introHook = (1.0 - intro) * (0.6 + 0.4 * sin(uTime * 8.0));

  vec2 mouseDelta = (uMouse - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
  vec2 attract = mouseDelta * 0.08;

  vec2 drift = vec2(
    cos(t * 6.28318) * 0.05,
    sin(t * 6.28318 * 2.0) * 0.025
  );

  vec2 bp = p - drift - attract;
  float butterfly = butterflyShape(bp, flap);

  float n1 = fbm(bp * 4.5 + vec2(uTime * 0.18, -uTime * 0.12));
  float n2 = fbm(bp * 9.0 - vec2(uTime * 0.22, uTime * 0.1));

  float glowCore = smoothstep(0.2, 1.0, butterfly);
  float glowHalo = smoothstep(0.0, 0.8, butterfly + n1 * 0.25);
  float spark = smoothstep(0.75, 1.0, n2 + butterfly * 0.3);

  float ring = 0.015 / max(abs(length(p - drift * 0.4 - attract * 0.5) - 0.24), 0.01);
  ring *= 0.55 + 0.45 * loopBeat;

  float grad = smoothstep(-0.32, 0.34, p.y + n1 * 0.08);
  vec3 bgTop = vec3(0.11, 0.07, 0.22);
  vec3 bgBottom = vec3(0.03, 0.02, 0.09);
  vec3 bg = mix(bgBottom, bgTop, grad);
  bg += vec3(0.08, 0.02, 0.08) * ring * (0.6 + introHook);

  float tintMix = clamp(0.45 + 0.45 * flap + n1 * 0.2, 0.0, 1.0);
  vec3 wingColor = neonPalette(tintMix);
  vec3 color = bg;

  color += wingColor * glowHalo * (0.75 + introHook * 0.7);
  color += vec3(0.75, 0.9, 1.0) * glowCore * 0.35;
  color += vec3(1.0, 0.72, 0.95) * spark * 0.16;

  float vignette = smoothstep(1.05, 0.20, length(p));
  color *= vignette;

  gl_FragColor = vec4(color, 1.0);
}
