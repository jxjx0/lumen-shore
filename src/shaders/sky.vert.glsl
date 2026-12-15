varying vec3 vDir; // object-space direction from the dome centre (the camera)

void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
