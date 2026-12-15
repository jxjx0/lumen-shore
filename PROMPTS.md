# Lumen Shore: Claude Code prompts, stage by stage

Paste one stage at a time. Review the screenshots Claude shows you before moving on.
Model: run `/model` and pick Opus 5.5 (or start with `claude --model claude-opus-5-5`).
Use plan mode (Shift+Tab) for Stage 0 and Stage 1.

---

## Stage 0: Setup
Read CLAUDE.md and SCENE_BRIEF.md. Then set up the project: install three, lil-gui, vite-plugin-glsl, and playwright as a dev dependency (run `npx playwright install chromium`). Create the file layout from CLAUDE.md with empty module stubs, src/config.js, src/utils/rng.js, and the debug hooks in main.js (including ?capture&t= mode and window.__renderInfo returning renderer.info.render). Add scripts: "dev", "build", and "shot": "node tools/shot.mjs". Render just a dark gradient background and a test cube, start the dev server in the background, run `npm run shot`, and show me the hero screenshot.

## Stage 1: Sky, moon, fog, camera
Build sky.js (gradient dome, twinkling stars, faint Milky Way band, moon with halo) and the camera + OrbitControls exactly as specified in SCENE_BRIEF.md, including the idle auto-drift. Add fog and tone mapping. Remove the test cube. Verify with the screenshot loop and critique the hero and wide views against the palette.

## Stage 2: Ocean base
Build ocean.js with the 4 Gerstner waves, fresnel sky reflection, and the moon reflection path. No glow yet. Water must read as dark and deep with a clear moonlit path. Verify; check the low view especially for wave scale (waves should look like ~0.3 m swell, not mountains or flat glass).

## Stage 3: Beach and shoreline glow
Build beach.js (noise sand, wet band). Add depth-based glow on breaking crests near the shore in the ocean shader. The glow should be the brightest thing in the frame but cover <10% of it. Verify hero + top views; use __debugMarker to confirm the shoreline sits around z = 0 with the gentle bay curve.

## Stage 4: Post-processing
Add post.js: bloom → output → vignette with the brief's values. Make sure sand and dark water do NOT bloom. Wire bloom strength and glow intensity into lil-gui (hidden, 'G' toggles). Verify and compare to Stage 3 screenshots; tell me what changed.

## Stage 5: Touch-to-glow ripples (signature interaction)
Build interaction.js and the ripple ring buffer (16 ripples, throttled 60 ms) per the brief. Must work with mouse and touch. Verify with shots/05-interaction.png: three clear expanding glowing rings should be visible. Then tell me how to test it by hand.

## Stage 6: Splash + fireflies
Add splash.js (pooled particles, gravity, landing ripples) and fireflies.js (curl-noise drift, scatter from pointer, gather when pointer is still 1.5 s). Verify draw calls are still < 30 via the render info printed by the shot script.

## Stage 7: The Great Wave
Add greatWave.js: every 20 s a larger set wave breaks along the shoreline left→right over 2.5 s with a sweeping glow, fading over 4 s. Add a ?capture mode way to jump to it (e.g. t = 20 + 1.2) and update tools/shot.mjs to capture 3 frames of it (start, mid, end). Show me all three.

## Stage 8: Polish, UI, mobile, performance
Add the fading hint text, fps counter ('F'), corner credit, and mobile reductions from the brief. Run a production build. Report: draw calls, triangle count, and estimated frame cost. Fix anything over budget.

## Stage 9: Independent review
Spawn a reviewer subagent that sees ONLY SCENE_BRIEF.md and the PNGs in shots/, not the code. Ask it to list every place the scene doesn't match the brief, ranked by how much it hurts the mood. Then fix the top 5.

---

## Useful mid-stage prompts
- "Take a low-angle screenshot from (1, 0.4, 3) looking at (0, 0.2, -8) and tell me honestly what looks fake."
- "The glow looks like neon tubes, not living water. Propose 3 shader changes, try the best one, verify."
- "Profile: which module costs the most per frame? Show numbers before changing anything."
- "Save this whole setup as a reusable skill called threejs-scene so I can start new scenes with it."
