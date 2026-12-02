# Dev log

One entry per real problem, written when it happened. Numbers are measured, not estimated.

## 2026-12-02 – Phase 0 – Vitest would not install next to the scaffold's Node types

What I saw: `npm install -D vitest` failed with `ERESOLVE could not resolve`: vitest 5 wants `@types/node` 22 or 24+, and `create-next-app` pinned `@types/node@^20`.
What I tried: read the npm resolve report to find which peer was conflicting.
Root cause: peer dependency range mismatch, nothing wrong with the code.
Fix: `npm install -D @types/node@^24 ...` (Node 24 is what runs locally anyway).
Result: install succeeds; `npm test` reports 3 passed.
What I learned: read the "Could not resolve dependency" block before reaching for `--legacy-peer-deps`.
Commit: [hash]

## 2026-12-02 – Phase 1 – Turbopack dev server panicked on every request

What I saw: `npm run build` worked, but `npm run dev` returned 500 for `/` with `FATAL: An unexpected Turbopack error occurred ... failed to convert rope into string - invalid utf-8 sequence of 1 bytes from index 11` while generating a source map.
What I tried: cleared `.next`; scanned every `.map` file and every `sourceMappingURL` in `node_modules` for invalid UTF-8 (none found); then bisected imports by replacing the lazy `import('r3f-perf')` with a stub component.
Root cause: r3f-perf 7.2.3. The stub made the page return 200 straight away. r3f-perf also still targets React Three Fiber 8: it installs its own nested `@react-three/drei` 9, `zustand` 4 and `camera-controls`.
Fix: removed r3f-perf and wrote `DevStats.tsx`: drei `StatsGl` for fps and CPU/GPU time, plus a line reading draw calls, triangles, geometries and textures from `renderer.info`. Loaded with `React.lazy`, development only, opt-in with `?perf`.
Result: dev server 500 to 200; no duplicate drei in the dev bundle.
What I learned: when a build tool panics without naming a file, bisect the imports; it took one stub to find it.
Commit: [hash]

## 2026-12-02 – Phase 3 – Paint looked washed out on the doors

What I saw: with Poly Haven "Studio Small 03" the whole side of the Tidewater Blue car rendered almost white, while the bonnet looked correctly blue.
What I tried: worked out the reflection direction for the outside camera. Rays bouncing off the door head right-rear and slightly down, below the side Lightformer strip (y 1.3 to 1.9 m), so the strip was not the cause. That left the HDR itself.
Root cause: Studio Small 03 is a white room; a metallic, low-roughness panel mirrors those white walls almost everywhere.
Fix: switched to "Studio Small 08" (the plan's other suggested studio), a dark room with softboxes. Kept every intensity at the plan's starting values.
Result: door colour now matches the swatch; glass reads dark; the top strip draws a clean highlight along the bonnet. Both HDRs are kept in `raw-assets/hdri/` for comparison.
What I learned: on glossy paint, the environment's darkest areas matter as much as its lights.
Commit: [hash]

## 2026-12-02 – Phase 6 – Inside view showed nothing but the steering wheel

What I saw: after the glide, the 35° lens framed only the wheel rim; no windscreen pillars or mirror.
What I tried: logged `camera.fov`, `camera.position` and `controls.distance` during the move (0.5 s, 1.5 s, 3 s after clicking): the camera reached `[0.37, 1.12, 0.15]` at distance 0.05 as designed, so placement was right and the lens was the problem.
Root cause: 35° (about a 38 mm lens) suits the outside view; at 0.6 m from a 0.34 m wheel it crops everything else.
Fix: `VIEW_FOV = { outside: 35, inside: 60 }`, eased in `useFrame` with the same exponential feel as the glide (instant with reduced motion). Lowered the wheel from y 0.88 to 0.81. The screen-fit distance always uses the outside lens.
Result: fov measured 55.4° at 0.5 s, 59.96° at 1.5 s, 60° at rest; both A-pillars and the mirror are now in view.
What I learned: a configurator usually needs two lenses, not one.
Commit: [hash]

## 2026-12-02 – Phase 7 – Car cropped on a 390 px phone

What I saw: at 390 × 844 the front bumper ran off the right edge of the canvas.
What I tried: checked the fit maths: aspect 0.80 gives a horizontal fov of 28.2° and a fitted distance of 7.9 m, matching the plan, yet still cropped.
Root cause: the 0.85 factor assumes the car leaves its bounding sphere empty top to bottom. Across a portrait screen a three-quarter view fills the sphere's full width, and perspective enlarges the near corner.
Fix: use 0.85 only when the vertical fov is the narrower one; use 1.0 when the horizontal fov is.
Result: whole car visible at 320, 390 and 820 px wide; laptop framing unchanged.
What I learned: check the fit on the shape of screen the constant wasn't tuned for.
Commit: [hash]

## 2026-12-02 – Phase 7 – Wall word floated above the car on tall screens

What I saw: on an 820 × 1180 tablet the word sat well above the roof, so the car no longer hid part of it.
Root cause: the word was placed at a fixed 31% of the stage height, which only lines up with the roof on landscape screens.
Fix: `placeWallWord` projects the point (0, 1.35, 0) through the fitted outside camera and writes its screen y to `--wall-word-y`, on load and on every debounced resize.
Result: the car covers the lower part of the word at every test width.
Commit: [hash]

## 2026-12-02 – Phase 7 – ESLint rejected normal React Three Fiber code

What I saw: 7 errors from `react-hooks/immutability` and `react-hooks/refs` (for example "Modifying a value returned from a hook is not allowed" on `scene.environmentIntensity = ...`).
Root cause: the React Compiler rules treat Three.js objects as React state. R3F mutates materials, the scene and controls inside `useFrame` by design. One error was real: `reduced.current = reducedMotion` ran during render.
Fix: moved the ref update into an effect; turned off `react-hooks/immutability` for `src/components/showroom/**` only, with a comment explaining why.
Result: `npx eslint .` reports 0 problems.
Commit: [hash]

## 2026-12-02 – v2 – Catalog: one canvas instead of four

What I wanted: a catalog of cars where clicking a card grows it into the showroom, without the 3D stopping or reloading.
What I tried: considered separate canvases per page with the View Transitions API, but the new page's canvas would be empty while it loads, so the morph would land on a blank stage.
Fix: one WebGL canvas in the root layout (it survives navigation) and drei `<View>`s that draw into DOM rectangles. The card stores its rectangle and camera pose (undoing the turntable rotation) before navigating; the showroom's stage starts at that rectangle and animates to full size while its camera starts from that pose.
Result: three live card views share one WebGL context; the showroom grows out of the card.
Commit: [hash]

## 2026-12-02 – v2 – Card grow animation did nothing in development

What I saw: the stage jumped straight to full size.
What I tried: sampled `style.transform` every 50 ms (it looked stuck, because Motion writes the separate `translate` and `scale` properties), then logged the effect: it ran, was cleaned up, and ran again.
Root cause: React StrictMode runs layout effects twice in development. The second run measured the stage while the first run's transform was still applied, so start and end were the same rectangle.
Fix: clear `transform`, `translate` and `scale` before measuring, and in the cleanup.
Result: the animation now runs from the card's rectangle (scale 0.30 × 0.36 of a 1440 × 900 stage, measured) to full size.
Commit: [hash]

## 2026-12-02 – v2 – "params accessed outside of Suspense"

What I saw: a dev overlay error on `/cars/[slug]`: reading `params` at the top of the page blocks instant navigation (Cache Components is on).
Fix: the page renders a `<Suspense>` with an empty-shell fallback, and a child component awaits `params`. All three cars are prerendered with `generateStaticParams`, so the fallback never shows in practice. `dynamicParams` is not available with Cache Components, so unknown slugs call `notFound()`.
Commit: [hash]

## 2026-12-02 – v2 – Hotspot markers inside drei Views

Problem: drei `<Html>` positions itself using the view's size from when the view mounted. The showroom stage starts at the card's size and grows, so markers would sit in the wrong place.
Fix: markers are plain DOM buttons; `HotspotTracker` projects each point with the view camera every frame, converts to stage pixels, and ray-casts every fourth frame for occlusion.
Result: markers track the car at any stage size; they're also in the right Tab order without portals.
Commit: [hash]

## 2026-12-02 – v2 – Looking around the cabin

What I saw: (1) dragging inside stopped at about 100° either way (the plan's ±1.75 rad limit); (2) looking up showed the painted underside of the roof; (3) the "Rear bench" shot showed only the back of the driver's seat.
Root causes: (1) azimuth limits; (2) the headliner sat 6 mm below the roof line, inside the roof panel's 3 cm bevel; (3) the shot looked backwards from the driver's eye, 30 cm in front of their own seat back.
Fixes: unlimited azimuth and a wider vertical range (0.45 to 2.6 rad); headliner moved 4.5 cm down; inside shots can set their own camera position, and the rear-bench shot sits between the front seats.
Commit: [hash]

## 2026-12-02 – v2 – Clicking a marker moved the camera

Feedback: clicking a hotspot flew the camera somewhere else, which felt wrong for something already on screen.
Fix: the store now separates `activeHotspot` (details open) from `cameraFeature` (what the camera frames). Markers set only the first; feature cards and Previous/Next set both. Closing returns the camera to the overview only if it was framing a feature.
Commit: [hash]

## 2026-12-02 – v2 – Hotspot jumped away when hovered

What I saw: hovering the headlight marker moved it onto the bumper, so it couldn't be clicked.
Root cause: the hover style used the CSS `scale` property. The tracker positions each marker with `transform: translate(x, y)`, and the individual `scale` property is applied on top of that transform, so a 1.08 scale also multiplied the marker's on-screen position (about 75 px at x = 900).
Fix: never transform the button on hover; the ring thickens and the inner dot scales instead.
Result: measured centre before hover, during hover and after click: (1070, 493) every time.
Commit: [hash]

## 2026-12-02 – v2 – Unknown car returned HTTP 200

What I saw: `/cars/does-not-exist` showed the not-found page (with `noindex`) but the Playwright test got status 200.
What I tried: awaiting `params` inside Suspense, then at the top of the page with `instant = false`. Both still 200.
Root cause: with Cache Components the dynamic route streams from a static shell, so the status is sent before the page can call `notFound()`.
Fix: `src/proxy.ts` matches `/cars/:slug` and rewrites unknown slugs to a path with no route, which renders the not-found page with a real 404.
Result: e2e "unknown car shows the not-found page" passes; 5 of 5 browser tests pass.
Commit: [hash]

## 2026-12-02 – v3 – Real cars: a "Fortuner" that was a 4Runner

What I saw: the downloaded "Toyota fortuner" model rendered with a V8 badge and "LIMITED 4WD" lettering: it is a Toyota 4Runner, mislabelled by its uploader.
Fix: replaced it with "Toyota-fortuner-2023" (CC BY 4.0) and from then on rendered every model before using it, checking it really is the named car.
What I learned: a model's title is a claim, not a fact; look at the render.

## 2026-12-02 – v3 – Headlights lit the number plate

What I saw: switching the headlights on made the Fortuner's number plate glow.
What I tried: printed every material's bounds. The material I had picked ("Material.002") sat at the centre of both ends: the plates. The Land Cruiser's "TMI_Light_011" turned out to be shared by the front lamps, tail lamps, mirrors and boot.
Fix: mapped only front-lamp materials (for the Land Cruiser, its front lamp glass), and for models whose lamps aren't a separate material (Thar ROXX, Creta, Innova), added LampGlow: a ray from in front of the car at the official headlamp height finds the real front surface and a lamp glow is placed on it.
Result: headlights glow at the lamps on every car.

## 2026-12-02 – v3 – A Z-up model and reused material names

What I saw: the Honda City's bounds were 427 units along Y and 143 along Z: exported lying on its side. The Innova's materials are all called "Attitude_Black_pbr_shaderN", several sharing a name, and three guesses at its body paint coloured the seats or the wheel arches instead.
Fix: models can now declare a stand-up rotation (applied before the turn, Euler order YXZ). For the Innova, scripts/find-body.mjs counts vertices near the widest point at door height per material; shader55 and shader53 cover the side panels.
Result: both cars stand correctly and repaint only their bodies.

## 2026-12-02 – v3 – The colour picker showed 36 swatches

What I saw: the browser test "Super White" resolved to three buttons on the Fortuner page.
Root cause: after moving to official colours per car, the picker still listed every paint in the app.
Fix: the picker takes the car and lists only its own colours. The test caught it before any manual check did.

## 2026-12-02 – v3 – The headlight switch did nothing on the live site

What I saw: switching the headlights on changed nothing visible on the Fortuner or the Land Cruiser.
Root cause: the fallback glow placed itself in a layout effect that reads the parent car group's ref. React attaches a parent's ref only after its children's layout effects run, so on first mount the ref was null, the effect returned early, and it never ran again. On cars with a lamp material, the lit material was transparent lens glass, which barely changes on screen.
Fix: the glow is placed on the first frame the car exists, skips parts hidden through a parent, and every car now gets it: a bright lamp core, a soft halo and pools of light on the floor ahead. The lamp marker moved just above the lamp so it no longer covers the glow.
Result: checked with the lights on for all eight cars; each shows lit lamps at the real lamp position.

## 2026-12-02 – v3 – Empty hero on a first visit

What I saw: in a private window the hero showed only the car's name for several seconds, with no car.
Root cause: nothing was cached, and the hero's car needs about 4.5 MB (model 2.7 MB, studio light 1.5 MB, decoder 0.35 MB). Those downloads only began after the 3D code had loaded.
Fix: a 25 KB cut-out still of each car, captured from the hero itself, shows at once and fades out when the 3D car is ready (and stays where 3D can't run). The page now asks for the first car's model, decoder and light in its HTML, in the same request mode as three.js's loaders, so they are reused and not fetched twice.
Result: at 8 Mbps with an empty cache the car is on screen at 2 seconds, and live in 3D before 10.
