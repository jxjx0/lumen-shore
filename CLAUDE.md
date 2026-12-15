# Lumen Shore: project rules

Interactive bioluminescent night beach in Three.js. Full spec: `SCENE_BRIEF.md`. Read it before any work.

## Stack
- Vite (vanilla JS), three r170+, lil-gui, vite-plugin-glsl, Playwright (dev only)
- ES module imports only: `import * as THREE from 'three'`, addons from `three/addons/...`
- No deprecated APIs (no `Geometry`, no `THREE.Math`, use `SRGBColorSpace`, `renderer.outputColorSpace`)

## Hard constraints
- ZERO external assets: no models, no image textures, no audio files. Everything procedural (geometry, shaders, noise).
- 60 fps on a mid-range laptop at 1080p. Draw calls < 30 (check `renderer.info.render.calls`).
- `renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2))`
- Repeated objects → `InstancedMesh` or `Points`. Never one mesh per particle.
- Units: 1 unit = 1 meter. Y is up. Sea level is y = 0.
- Seeded random only (`src/utils/rng.js`, mulberry32). No `Math.random` in scene logic.
- All animation driven by a single `time` value (seconds) passed in from the loop, never read the clock inside modules.

## File layout
```
src/main.js              boot, renderer, loop, debug hooks
src/cameraRig.js         OrbitControls + idle auto-drift
src/scene/ocean.js       ocean mesh + uniforms + ripple buffer
src/scene/beach.js       sand terrain
src/scene/sky.js         sky dome, stars, moon
src/scene/fireflies.js
src/scene/splash.js
src/scene/greatWave.js   signature moment timing
src/interaction.js       pointer → raycast → ripples / splash / firefly target
src/post.js              composer, bloom, output, vignette
src/gui.js               lil-gui + fps counter (hidden by default, 'G' toggles)
src/shaders/*.glsl
src/utils/rng.js
tools/shot.mjs           Playwright screenshot loop
```

## Debug hooks (must exist in main.js)
- `window.__setCamera([x,y,z], [tx,ty,tz])`
- `window.__debugMarker(x, y, z)`: red sphere r=0.2
- `window.__ripple(x, z)`: trigger a ripple as if the pointer touched there
- `window.__splash(x, z)`
- `window.__renderInfo()`: renderer.info.render
- `window.__cameraState()`: `{ position, target }` (read-only)
- URL `?capture&t=12.5` → freeze time at t seconds, disable damping/auto-drift, hide GUI

## Verification loop (MANDATORY)
After ANY visual change:
1. Make sure `npm run dev` is running (start it in the background if not).
2. Run `npm run shot`.
3. Open every PNG in `shots/` and compare against `SCENE_BRIEF.md` (palette, composition, mood).
4. Read the console error output from the script. Zero errors required.
5. Only then report the stage as done, listing what you checked and anything still off.
Never claim a visual result you haven't looked at.

## Style
- Small modules, each exporting `create(scene, opts)` returning `{ update(time, dt), dispose(), uniforms }`.
- Comment every shader uniform with its unit and range.
- Tunable numbers live in `src/config.js`, wired into lil-gui.

## Git
- Commit at the end of each stage, only after the screenshot check passes. Message: `Stage N: ...`.
- Never commit `shots/` (it is gitignored; keep it that way).
- Don't push unless the user asks.
