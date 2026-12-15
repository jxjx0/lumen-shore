// sky: gradient dome with Milky Way and moon (one draw call), twinkling stars (one draw call),
// plus the moon directional light and a very low hemisphere fill.
import * as THREE from 'three';
import { createRng } from '../utils/rng.js';
import skyVert from '../shaders/sky.vert.glsl';
import skyFrag from '../shaders/sky.frag.glsl';
import starsVert from '../shaders/stars.vert.glsl';
import starsFrag from '../shaders/stars.frag.glsl';

const DEG = Math.PI / 180;

/** Moon direction: elevation above the horizon, azimuth to the left of -z. */
export function moonDirection(elevationDeg, azimuthLeftDeg) {
  const e = elevationDeg * DEG;
  const a = azimuthLeftDeg * DEG;
  return new THREE.Vector3(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}

export function create(scene, opts = {}) {
  const { config, camera, renderer } = opts;
  const sky = config.sky;
  const pal = config.palette;
  const light = config.lighting;

  const moonDir = moonDirection(light.moonElevationDeg, light.moonAzimuthDeg);
  const moonRadius = sky.moonAngularRadiusDeg * DEG;
  const milkyNormal = new THREE.Vector3(...sky.milkyNormal).normalize();

  const group = new THREE.Group();
  group.name = 'sky';
  scene.add(group);

  // ------------------------------------------------------------ dome
  const uniforms = {
    uZenith: { value: new THREE.Color(pal.skyZenith) },
    uHorizon: { value: new THREE.Color(pal.skyHorizon) },
    uBelow: { value: new THREE.Color(pal.fog) },
    uMoonDir: { value: moonDir },
    uMoonColor: { value: new THREE.Color(pal.moon) },
    uMoonRadius: { value: moonRadius },
    uMoonBrightness: { value: light.moonBrightness },
    uMoonDisc: { value: sky.moonDisc },
    uHalo: { value: sky.halo },
    uMilkyNormal: { value: milkyNormal },
    uMilkyColor: { value: new THREE.Color(sky.milkyColor) },
    uMilkyStrength: { value: sky.milkyStrength },
    uMilkyWidth: { value: sky.milkyWidth },
  };
  const domeMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: skyVert,
    fragmentShader: skyFrag,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(sky.domeRadius, 64, 32), domeMaterial);
  dome.renderOrder = -2;
  dome.frustumCulled = false;
  group.add(dome);

  // ------------------------------------------------------------ stars
  const rng = createRng(config.seed + 101);
  const n = sky.starCount;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const bright = new Float32Array(n);
  const twinkle = new Float32Array(n * 2);
  const dir = new THREE.Vector3();
  const tint = new THREE.Color();
  const warm = new THREE.Color('#ffd9b0');
  const white = new THREE.Color('#ffffff');
  const blue = new THREE.Color('#b8ccff');

  for (let i = 0; i < n; i++) {
    const clustered = rng.next() < sky.starMilkyFraction;
    for (let tries = 0; tries < 50; tries++) {
      // uniform on the upper hemisphere (y uniform in [-0.02, 1])
      const y = rng.range(-0.02, 1);
      const phi = rng.range(0, Math.PI * 2);
      const r = Math.sqrt(1 - y * y);
      dir.set(r * Math.cos(phi), y, r * Math.sin(phi));
      if (!clustered) break;
      const d = dir.dot(milkyNormal);
      if (Math.abs(d) < Math.abs(rng.range(-1, 1)) * sky.milkyWidth * 1.5) break;
    }
    dir.multiplyScalar(sky.starRadius).toArray(pos, i * 3);

    const m = Math.pow(rng.next(), 5); // few bright stars, many faint ones
    size[i] = 1.1 + 3.0 * m + rng.range(0, 0.4);
    bright[i] = 0.18 + 1.6 * m + rng.range(0, 0.12);
    twinkle[i * 2] = rng.range(0, Math.PI * 2);
    twinkle[i * 2 + 1] = rng.range(1, 5);

    const t = rng.next();
    if (t < 0.12) tint.copy(warm);
    else if (t < 0.55) tint.copy(white);
    else tint.copy(blue);
    tint.toArray(col, i * 3);
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
  starGeometry.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  starGeometry.setAttribute('aBright', new THREE.BufferAttribute(bright, 1));
  starGeometry.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkle, 2));

  const starUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uTwinkle: { value: sky.twinkle },
    uBrightness: { value: sky.starBrightness },
    uMoonDir: { value: moonDir },
    uMoonRadius: { value: moonRadius },
  };
  const starMaterial = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    vertexShader: starsVert,
    fragmentShader: starsFrag,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });
  const stars = new THREE.Points(starGeometry, starMaterial);
  stars.renderOrder = -1;
  stars.frustumCulled = false;
  group.add(stars);

  // ------------------------------------------------------------ lights
  const moonLight = new THREE.DirectionalLight(pal.moon, light.moonIntensity * light.moonBrightness);
  moonLight.position.copy(moonDir).multiplyScalar(100);
  scene.add(moonLight);
  const hemi = new THREE.HemisphereLight(pal.moon, pal.drySand, light.ambientIntensity);
  scene.add(hemi);

  return {
    uniforms,
    starUniforms,
    moonDir,
    moonLight,
    setMoonBrightness(v) {
      uniforms.uMoonBrightness.value = v;
      moonLight.intensity = light.moonIntensity * v;
    },
    update(time) {
      group.position.copy(camera.position); // sky is infinitely far away
      starUniforms.uTime.value = time;
      starUniforms.uPixelRatio.value = renderer.getPixelRatio();
    },
    dispose() {
      scene.remove(group, moonLight, hemi);
      dome.geometry.dispose();
      domeMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
    },
  };
}
