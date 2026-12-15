import './style.css';
import * as THREE from 'three';
import { config } from './config.js';
import * as ocean from './scene/ocean.js';
import * as beach from './scene/beach.js';
import * as sky from './scene/sky.js';
import * as fireflies from './scene/fireflies.js';
import * as splash from './scene/splash.js';
import * as greatWave from './scene/greatWave.js';
import * as interaction from './interaction.js';
import * as post from './post.js';
import * as gui from './gui.js';

// ---------------------------------------------------------------- params
const params = new URLSearchParams(location.search);
const capture = params.has('capture');
const captureT = parseFloat(params.get('t') ?? '0') || 0;
const isMobile = matchMedia('(pointer: coarse)').matches;

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = config.render.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const cam = config.camera;
const camera = new THREE.PerspectiveCamera(cam.fov, innerWidth / innerHeight, cam.near, cam.far);
const cameraTarget = new THREE.Vector3(...cam.target);
camera.position.set(...cam.position);
camera.lookAt(cameraTarget);

// ---------------------------------------------------------------- temporary gradient background (replaced by sky.js in Stage 1)
const bgMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uZenith: { value: new THREE.Color(config.palette.skyZenith) }, // linear RGB, 0..1
    uHorizon: { value: new THREE.Color(config.palette.skyHorizon) }, // linear RGB, 0..1
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uZenith;
    uniform vec3 uHorizon;
    varying vec3 vDir;
    void main() {
      float h = clamp(vDir.y, 0.0, 1.0);
      gl_FragColor = vec4(mix(uHorizon, uZenith, pow(h, 0.5)), 1.0);
      #include <colorspace_fragment>
    }
  `,
  side: THREE.BackSide,
  depthWrite: false,
  toneMapped: false,
});
const background = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), bgMaterial);
background.renderOrder = -1;
scene.add(background);

// ---------------------------------------------------------------- lights + test cube
const moonLight = new THREE.DirectionalLight(config.palette.moon, config.lighting.moonIntensity);
moonLight.position.set(-3, 3, -10);
scene.add(moonLight);
scene.add(new THREE.HemisphereLight(config.palette.moon, 0x000000, config.lighting.ambientIntensity));

const testCube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0x8899cc, roughness: 0.5, emissive: 0x2a3d7a }),
);
testCube.position.set(0, 0.5, -4);
scene.add(testCube);

// ---------------------------------------------------------------- modules
const modules = {
  sky: sky.create(scene, { config }),
  ocean: ocean.create(scene, { config }),
  beach: beach.create(scene, { config }),
  fireflies: fireflies.create(scene, { config }),
  splash: splash.create(scene, { config }),
  greatWave: greatWave.create(scene, { config }),
  interaction: interaction.create(scene, { config, camera, renderer }),
  gui: gui.create(scene, { config, disabled: capture }),
};
const composer = post.create(scene, { config, renderer, camera });

// ---------------------------------------------------------------- loop
const timer = new THREE.Timer();
let time = capture ? captureT : 0;

function step(dt) {
  testCube.rotation.set(time * 0.3, time * 0.5, 0);
  for (const m of Object.values(modules)) m.update(time, dt);
  composer.update(time, dt);
  composer.render();
}

function frame(timestamp) {
  timer.update(timestamp);
  const dt = capture ? 0 : Math.min(timer.getDelta(), 0.1);
  if (!capture) time += dt;
  step(dt);
}
renderer.setAnimationLoop(frame);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

// ---------------------------------------------------------------- debug hooks
const markerGeometry = new THREE.SphereGeometry(0.2, 16, 8);
const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000, fog: false });

window.__setCamera = (pos, target) => {
  camera.position.set(...pos);
  cameraTarget.set(...target);
  camera.lookAt(cameraTarget);
  step(0);
};
window.__debugMarker = (x, y, z) => {
  const m = new THREE.Mesh(markerGeometry, markerMaterial);
  m.position.set(x, y, z);
  scene.add(m);
  return m;
};
window.__ripple = (x, z) => modules.interaction.ripple(x, z);
window.__splash = (x, z) => modules.interaction.splash(x, z);
window.__renderInfo = () => ({ ...renderer.info.render });
