varying vec3 vColor;
varying float vIntensity;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float a = exp(-d * d * 3.5);
  gl_FragColor = vec4(vColor * vIntensity * a, 1.0);
  #include <colorspace_fragment>
}
