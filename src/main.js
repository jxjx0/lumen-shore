import './style.css';
import * as THREE from 'three';
import { config } from './config.js';
import * as cameraRig from './cameraRig.js';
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
scene.fog = new THREE.FogExp2(config.palette.fog, config.fog.density);

const cam = config.camera;
const camera = new THREE.PerspectiveCamera(cam.fov, innerWidth / innerHeight, cam.near, cam.far);

// ---------------------------------------------------------------- modules
const rig = cameraRig.create(scene, { config, camera, domElement: renderer.domElement, capture });
const modules = {
  sky: sky.create(scene, { config, camera, renderer }),
  ocean: ocean.create(scene, { config }),
  beach: beach.create(scene, { config }),
  fireflies: fireflies.create(scene, { config }),
  splash: splash.create(scene, { config }),
  greatWave: greatWave.create(scene, { config }),
  interaction: interaction.create(scene, { config, camera, renderer }),
};
modules.gui = gui.create(scene, { config, disabled: capture, sky: modules.sky });
const composer = post.create(scene, { config, renderer, camera });

// ---------------------------------------------------------------- loop
const timer = new THREE.Timer();
let time = capture ? captureT : 0;

function step(dt) {
  rig.update(time, dt);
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
  rig.setView(pos, target);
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
window.__cameraState = () => ({
  position: camera.position.toArray().map((v) => +v.toFixed(4)),
  target: rig.controls.target.toArray().map((v) => +v.toFixed(4)),
});
