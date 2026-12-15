# Lumen Shore: scene brief

## One line
A quiet beach at midnight where the sea glows electric blue wherever you touch it.

## Mood
Calm, hushed, magical. Mostly darkness; light comes from the water itself. The glow should feel alive, not like neon signage. Think: standing alone on a beach in the Maldives on a bioluminescence night.

## Palette
| Role | Hex |
|---|---|
| Sky zenith | `#03050f` |
| Sky horizon | `#0b1530` |
| Moonlight / moon disc | `#b8c7ff` |
| Glow core | `#7ffcff` |
| Glow mid | `#3ff2ff` |
| Glow falloff | `#1f6bff` |
| Dry sand | `#1a1d24` |
| Wet sand | `#0d0f14` (slightly reflective) |
| Firefly | `#d9ff7a` (warm contrast to the blue) |

## Layout (meters, Y up, sea level y = 0)
- Beach in the foreground, sloping gently (~4°) down into the water. Shoreline runs roughly along z = 0, gently curved (a shallow bay, ±3 m), not a straight line.
- Ocean extends to z = -400; it fades into fog/horizon, so no visible edge.
- Moon: elevation 18°, azimuth ~20° left of camera forward. Angular size about 3× realistic (stylized). It casts a shimmering reflection path on the water toward the camera.
- A low dark headland/rock silhouette on the right horizon (simple noise-displaced shape) for composition.

## Camera
- PerspectiveCamera, FOV 50, near 0.1, far 1000.
- Start: position (0, 3.2, 14), target (0, 0.5, -20). Hero composition: horizon on the upper third, shoreline crossing lower third.
- OrbitControls: damping 0.05, minDistance 4, maxDistance 40, maxPolarAngle 86° (never below the water; 85° would clamp the start view), pan disabled.
- After 8 s idle: very slow auto drift (±6° azimuth sway over 40 s). Stops instantly on input.

## Lighting & rendering
- Tone mapping ACESFilmic, exposure 1.0, outputColorSpace SRGB.
- Moon directional light, intensity 0.35, color `#b8c7ff`. Ambient/hemisphere very low (0.05).
- Fog: FogExp2, color `#060a18`, density 0.012.
- Post: UnrealBloomPass (strength 1.2, radius 0.6, threshold 0.2) → OutputPass → subtle vignette (0.35).
- Only glow, moon, stars and fireflies should bloom. Sand and dark water must stay dark.

## Elements
1. **Ocean**: large plane, ~256×256 segments near shore (LOD or a distance-faded grid OK). Vertex shader: 4 summed Gerstner waves (wavelengths 18, 9, 4.5, 2.1 m; amplitudes 0.35 to 0.05 m), direction mostly toward shore. Fragment: dark base, fresnel sky reflection, moon reflection path, ambient glow at breaking crests near shore (glow increases as water depth → 0), plus ripple glow (below).
2. **Beach**: noise-displaced plane, dark sand, wet band near the waterline that is darker and slightly glossy. Optional faint glow residue where waves recently reached.
3. **Sky**: dome with gradient, ~4000 procedural stars (twinkle), faint Milky Way band (noise), moon disc with soft halo.
4. **Fireflies**: ~300 (`Points`, additive, size attenuation). Drift on curl-noise paths 0.5 to 4 m above sand and the shallows.
5. **Splash particles**: a pool of 2,000 particles reused. Gravity 9.8, glow color, fade on landing.

## Interactions
1. **Touch-to-glow (signature)**: pointer move → raycast against the y=0 plane → push ripple into a ring buffer of 16 (`vec4(x, z, startTime, strength)`), throttled to one per 60 ms. In the ocean shader each ripple is an expanding ring (speed 2.5 m/s, lifetime 3 s, glow falloff). Works with touch on mobile.
2. **Click splash**: click/tap on the water → 120 glowing particles burst up (0.8 to 2.5 m), fall back; each landing particle adds a tiny ripple (cap 8 extra ripples per splash).
3. **Fireflies react**: within 3 m of the pointer's water/sand hit point they scatter away. If the pointer stays still > 1.5 s, nearby fireflies slowly gather and orbit it.
4. **Orbit camera** as specified above.

## Signature moment: "The Great Wave"
Every 20 s, a larger set wave rolls in and breaks along the whole shoreline from left to right over ~2.5 s, lighting the full length of the beach in a sweeping blue line, then fades over 4 s. This is the shareable shot. Make it unmistakable but not garish.

## UI
- Nothing on screen by default except a tiny hint bottom-center that fades after 4 s: "move to touch the sea · click to splash".
- 'G' toggles the lil-gui panel: moon brightness, glow color, glow intensity, wave height, fog density, bloom strength, firefly count, great-wave interval.
- 'F' toggles an fps counter.
- Small corner credit: "100% procedural · no assets".

## Mobile
Touch = pointer. Reduce firefly count to 150, splash pool to 1,000, pixelRatio cap 1.5. Must still hold 60 fps on a recent phone or degrade gracefully (30+).

## Done means
- All interactions work with mouse and touch.
- 60 fps on a mid laptop; draw calls < 30; zero console errors.
- Every view in `npm run shot` matches the palette and mood above.
