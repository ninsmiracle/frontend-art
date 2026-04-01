precision highp float;

uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;

varying vec2 vTexCoord;

void main() {
  vec2 uv = vTexCoord;
  vec3 color = vec3(uv.x, uv.y, 0.5 + 0.5 * sin(uTime));
  gl_FragColor = vec4(color, 1.0);
}
