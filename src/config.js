// Tunable numbers (values from SCENE_BRIEF.md). Wired into lil-gui in later stages.
export const config = {
  seed: 1337,

  camera: {
    fov: 50,
    near: 0.1,
    far: 1000,
    position: [0, 3.2, 14],
    target: [0, 0.5, -20],
    damping: 0.05,
    minDistance: 4,
    maxDistance: 40,
    maxPolarAngleDeg: 85,
    idleDriftDelay: 8, // s
    idleDriftAmplitudeDeg: 6,
    idleDriftPeriod: 40, // s
  },

  palette: {
    skyZenith: '#03050f',
    skyHorizon: '#0b1530',
    moon: '#b8c7ff',
    glowCore: '#7ffcff',
    glowMid: '#3ff2ff',
    glowFalloff: '#1f6bff',
    drySand: '#1a1d24',
    wetSand: '#0d0f14',
    firefly: '#d9ff7a',
    fog: '#060a18',
  },

  render: {
    exposure: 1.0,
  },

  lighting: {
    moonIntensity: 0.35,
    moonElevationDeg: 18,
    moonAzimuthDeg: 20, // left of camera forward (-z)
    ambientIntensity: 0.05,
    moonBrightness: 1.0, // GUI multiplier on moon disc, halo and light
  },

  sky: {
    domeRadius: 800, // m, follows the camera
    starRadius: 700, // m
    starCount: 4000,
    starMilkyFraction: 0.3, // share of stars clustered along the Milky Way
    starBrightness: 1.0,
    twinkle: 0.55, // 0..1
    moonAngularRadiusDeg: 0.78, // ~3x the real 0.26 deg
    moonDisc: 1.3, // disc brightness (linear, >1 blooms later)
    halo: 1.0,
    milkyStrength: 0.08,
    milkyWidth: 0.11,
    milkyColor: '#9fb2ff',
    milkyNormal: [0.75, 0.35, 0.55], // normalised in code
  },

  fog: {
    density: 0.012,
  },

  bloom: {
    strength: 1.2,
    radius: 0.6,
    threshold: 0.2,
    vignette: 0.35,
  },

  ocean: {
    extentZ: 400,
    segments: 256,
    waveHeight: 1.0, // multiplier on Gerstner amplitudes
  },

  glow: {
    intensity: 1.0,
  },

  ripples: {
    count: 16,
    throttleMs: 60,
    speed: 2.5, // m/s
    lifetime: 3, // s
  },

  fireflies: {
    count: 300,
    countMobile: 150,
  },

  splash: {
    pool: 2000,
    poolMobile: 1000,
    perSplash: 120,
    gravity: 9.8,
    maxLandingRipples: 8,
  },

  greatWave: {
    interval: 20, // s
    sweepDuration: 2.5, // s
    fadeDuration: 4, // s
  },
};
