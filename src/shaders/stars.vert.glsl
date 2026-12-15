attribute float aSize;    // px (CSS), 0.8..4
attribute float aBright;  // 0..2, base brightness
attribute vec2 aTwinkle;  // x: phase (rad, 0..2pi), y: speed (rad/s, 1..5)

uniform float uTime;        // seconds
uniform float uPixelRatio;  // device pixel ratio actually used, 1..2
uniform float uTwinkle;     // 0..1, twinkle depth
uniform float uBrightness;  // 0..3, global star multiplier
uniform vec3 uMoonDir;      // unit vector, world direction to the moon
uniform float uMoonRadius;  // radians, angular radius of the moon disc

varying vec3 vColor;
varying float vIntensity;

void main() {
  vec3 dir = normalize(position);
  float s1 = 0.5 + 0.5 * sin(uTime * aTwinkle.y + aTwinkle.x);
  float s2 = 0.5 + 0.5 * sin(uTime * aTwinkle.y * 1.73 + aTwinkle.x * 2.3);
  float tw = 1.0 - uTwinkle * s1 * s2;

  float horizon = smoothstep(0.0, 0.18, dir.y);            // atmospheric extinction
  float moonAng = atan(length(cross(dir, uMoonDir)), dot(dir, uMoonDir));
  float moonMask = smoothstep(uMoonRadius * 1.2, uMoonRadius * 8.0, moonAng); // washed out near the moon

  vColor = color;
  vIntensity = aBright * tw * mix(0.15, 1.0, horizon) * moonMask * uBrightness * step(0.0, dir.y);

  gl_PointSize = aSize * uPixelRatio * mix(0.7, 1.0, horizon);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
