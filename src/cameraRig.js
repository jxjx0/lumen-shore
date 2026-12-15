// cameraRig: OrbitControls per SCENE_BRIEF.md plus the idle auto-drift.
// Drift: after `idleDriftDelay` s without input, sway the azimuth ±amplitude over `idleDriftPeriod` s.
// Any input stops it instantly (the camera stays where it is).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const DEG = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);

export function create(scene, opts = {}) {
  const { config, camera, domElement, capture = false } = opts;
  const c = config.camera;

  const controls = new OrbitControls(camera, domElement);
  controls.target.set(...c.target);
  controls.enableDamping = !capture;
  controls.dampingFactor = c.damping;
  controls.minDistance = c.minDistance;
  controls.maxDistance = c.maxDistance;
  controls.maxPolarAngle = c.maxPolarAngleDeg * DEG;
  controls.enablePan = false;
  // In capture mode the debug hooks own the camera (shot views may sit outside the orbit limits).
  controls.enabled = !capture;
  camera.position.set(...c.position);
  camera.lookAt(controls.target);

  let lastInput = 0; // seconds, in loop time
  let inputPending = false;
  let driftOffset = 0; // radians currently applied
  const offset = new THREE.Vector3();

  const onInput = () => {
    inputPending = true;
  };
  const events = ['pointerdown', 'pointermove', 'wheel'];
  for (const e of events) domElement.addEventListener(e, onInput, { passive: true });
  window.addEventListener('keydown', onInput);
  controls.addEventListener('start', onInput);

  function rotateAroundTarget(angle) {
    offset.subVectors(camera.position, controls.target).applyAxisAngle(UP, angle);
    camera.position.copy(controls.target).add(offset);
  }

  return {
    controls,
    uniforms: {},
    /** Place the camera directly (debug hook). Resets drift. */
    setView(pos, target) {
      camera.position.set(...pos);
      controls.target.set(...target);
      camera.lookAt(controls.target);
      driftOffset = 0;
      inputPending = true;
      if (!capture) controls.update();
    },
    update(time, dt) {
      if (capture) return;
      if (inputPending) {
        inputPending = false;
        lastInput = time;
        driftOffset = 0; // stop instantly, keep the current view
      }
      const idle = time - lastInput - c.idleDriftDelay;
      if (idle > 0) {
        const ramp = THREE.MathUtils.smoothstep(idle, 0, 3);
        const target = c.idleDriftAmplitudeDeg * DEG * ramp * Math.sin((2 * Math.PI * idle) / c.idleDriftPeriod);
        rotateAroundTarget(target - driftOffset);
        driftOffset = target;
      }
      controls.update(dt);
    },
    dispose() {
      for (const e of events) domElement.removeEventListener(e, onInput);
      window.removeEventListener('keydown', onInput);
      controls.dispose();
    },
  };
}
