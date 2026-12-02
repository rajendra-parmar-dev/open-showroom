# Open Showroom

[![CI](https://github.com/rajendra-parmar-dev/open-showroom/actions/workflows/ci.yml/badge.svg)](https://github.com/rajendra-parmar-dev/open-showroom/actions/workflows/ci.yml)

A 3D car showroom that runs in the browser, with eight real cars sold in India:
Toyota Fortuner, Land Cruiser 300, Innova Hycross and Hilux, Mahindra Thar ROXX,
Tata Punch, Hyundai Creta and Honda City. Each car is a detailed 3D model you can
turn, repaint in its official colours, take outdoors, tour feature by feature and
sit inside, with the maker's published specifications beside it.

Built with **Next.js 16, React 19, Three.js (React Three Fiber + drei), Zustand,
Tailwind CSS 4 and Motion**.

![Catalog with three live 3D cards](docs/screenshot-catalog.jpg)

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Adding or changing a car](#adding-or-changing-a-car)
- [Testing](#testing)
- [Deployment](#deployment)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Browser support](#browser-support)
- [Credits](#credits)

---

## Features

**Home page**
- Full-screen hero: the current car turns in the studio with its name in huge type behind it; the three cars take turns (or pick one), and clicking enters its showroom
- A facts strip counted from the site's own data, then a line-up of large alternating rows, each with a live 3D view, the model's measured dimensions, its paints and a link into 3D
- "After dark": a dark-studio band with the coupe's headlights on
- Sticky header (a menu on phones), an About page and a footer with a full-width wordmark; sections fade in as you scroll

**Catalog**
- Three original cars: **Lumo** (city hatchback), **Sorrel** (compact SUV) and **Vesper** (fastback coupe)
- Every card is a live, slowly turning 3D view; a still poster shows until the 3D is ready
- Clicking a card grows it into the showroom: the 3D keeps rendering while it expands and the camera glides from the card's angle

**Showroom**
- **Feature tour:** a row of feature cards; choosing one flies the camera to that part of the car (or into the cabin) and opens its details, with Previous and Next
- **Hotspot markers** on the car open the same details without moving the camera, and hide when the car is in the way
- **360° cabin:** drag, or use the arrow keys, to look in any direction, including behind you
- **Paint:** five finishes (metallic, solid, satin) on a clear-coat material, blended over about half a second
- **Wall word:** the paint's name in huge type on the studio wall, partly hidden behind the car
- Headlights on and off, Studio (light) and Night (dark) themes that follow the device setting
- Phones: bottom sheet in portrait, side rail in landscape, touch drag and pinch to zoom

**Production**
- Every page is prerendered; unknown cars return a real HTTP 404
- Per-car titles, descriptions, canonical URLs and 1200 × 630 link-preview images; sitemap, robots and web manifest
- Graceful fallbacks when WebGL is missing, the scene crashes, or the GPU drops the context
- Security headers and long-lived caching for 3D assets on Netlify
- Unit tests, browser tests and CI on every push

## Screenshots

| Showroom | Feature tour |
| --- | --- |
| ![Sorrel in the showroom](docs/screenshot.jpg) | ![Feature tour: roof rails](docs/screenshot-feature.jpg) |

| Night theme |
| --- |
| ![Vesper in the Night theme](docs/screenshot-night.jpg) |

## Quick start

Requirements: **Node.js 22 or newer** and npm.

```bash
git clone https://github.com/rajendra-parmar-dev/open-showroom.git
cd open-showroom
npm install
npm run dev
```

Open http://localhost:3000.

To try it on a phone on the same Wi-Fi, run `npx next dev -H 0.0.0.0` and open your computer's local IP address on the phone.

**Development flags** (add to the URL):

| Flag | What it does |
| --- | --- |
| `?perf` | Shows fps, CPU/GPU frame time, draw calls, triangles and GPU resources |
| `?pick` | Logs every mesh and material of the car, and the 3D point you click (for placing hotspots) |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (prerenders every page) |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Builds, starts and drives the site in Chromium (Playwright) |

## How it works

```text
 Root layout
 ├─ StageCanvas  ← one WebGL canvas, fixed behind the page, survives navigation
 │   └─ <View.Port/>  draws every registered view into its DOM rectangle
 │
 ├─ /                 Catalog
 │   └─ CarCard ×3 ── <View> over the card thumbnail ── CardScene (turntable)
 │
 └─ /cars/[slug]      Showroom
     ├─ <View> over the stage ── ShowroomScene
     │     ├─ StudioLights   HDR + Lightformer strips (environment lighting)
     │     ├─ CarModel       procedural car or GLB; clear-coat paint, headlights
     │     ├─ Ground         contact shadow, rendered once
     │     ├─ CameraRig      overview, feature close-ups, cabin; screen-shape fit
     │     └─ HotspotTracker projects markers to the screen, hides occluded ones
     └─ DOM UI: paint, view switch, headlights, feature strip, panel, markers

 Zustand stores connect the two worlds:
   useShowroom  paint, view, open feature, camera target, headlights
   useStage     which views are ready, scene errors, the card-to-showroom handoff
```

- **One canvas for the whole site.** Pages place drei `<View>`s over DOM elements and each view is drawn into that element's rectangle with a scissor test. Because the canvas lives in the root layout, it survives navigation: when a card is clicked it records its rectangle and camera pose, and the showroom's stage starts from that rectangle and animates to full screen while its camera starts from that pose.
- **Cars are data.** Each car is a handful of numbers in [`src/data/cars.ts`](src/data/cars.ts) (length, axles, hood, roof line, tail...). [`src/lib/carSpec.ts`](src/lib/carSpec.ts) derives the body profile, glass, interior, driver's eye, hotspot points and camera shots, and [`ProceduralCar.tsx`](src/components/three/ProceduralCar.tsx) builds the meshes.
- **Camera.** [`CameraRig.tsx`](src/components/three/CameraRig.tsx) resolves where the camera should be, lifts the control limits for the move, glides with `setLookAt`, then applies the new limits. Distances are fitted to the screen shape, so the car is never cropped on a tall phone. The lens widens from 35° to 60° inside the cabin.
- **Markers are real buttons.** They live in the DOM (correct Tab order and labels); [`HotspotTracker.tsx`](src/components/three/HotspotTracker.tsx) projects each 3D point every frame and ray-casts every fourth frame for occlusion.
- **Realism comes from lighting.** A studio HDR plus Lightformer strips rendered into the environment map, `MeshPhysicalMaterial` paint with clear coat, neutral tone mapping so the paint matches its swatch, and a soft contact shadow.

## Project structure

```text
src/
├─ app/
│  ├─ layout.tsx            fonts, metadata, shared 3D canvas, HDR preload
│  ├─ page.tsx              home: hero, facts, line-up, after dark, how it works
│  ├─ about/page.tsx        about the project
│  ├─ cars/[slug]/page.tsx  showroom route (prerendered per car)
│  ├─ not-found.tsx, error.tsx, sitemap.ts, robots.ts, manifest.ts
│  └─ globals.css           theme tokens (Studio and Night), layout, components
├─ proxy.ts                 returns a real 404 for unknown car slugs
├─ components/
│  ├─ site/                 SiteHeader, SiteFooter, Logo
│  ├─ home/                 HeroShowcase, LineupRow, AfterDark, Reveal
│  ├─ catalog/              useLiveCarView (live 3D view + card-to-showroom handoff)
│  ├─ showroom/             ShowroomClient (page shell, card-to-showroom animation)
│  ├─ three/                StageCanvas, Showroom/Card/Hero scenes, ProceduralCar, CarModel, CameraRig,
│  │                        HotspotTracker, StudioLights, Ground, DevStats
│  └─ ui/                   PaintPicker, ViewToggle, HeadlightToggle, FeatureStrip,
│                           FeaturePanel, HotspotMarkers, WallWord, Loader, NoWebGL...
├─ data/                    cars, paints, camera views and limits, credits
├─ lib/                     carSpec (geometry), framing (camera maths), site URL
├─ store/                   useShowroom, useStage (Zustand)
└─ hooks/                   media queries, WebGL detection
public/
├─ hdri/studio-1k.hdr       studio lighting environment (1k HDR)
├─ draco/                   self-hosted Draco decoder (for compressed GLB models)
├─ cars/*.jpg               catalog posters
└─ og/*.jpg, og.jpg         link-preview images
docs/
└─ DEVLOG.md                problems hit during the build and how they were fixed
e2e/                        Playwright tests
```

## Adding or changing a car

Real cars come from Sketchfab through its official API (token in `.sketchfab-token`, git-ignored):

```bash
node scripts/sketchfab-search.mjs "toyota hilux"          # find downloadable models and their licences
node scripts/sketchfab-download.mjs <model-uid> raw-assets/hilux
scripts/build-model.sh hilux hilux 0.35                    # Draco + WebP, simplify to 35%
node scripts/inspect-materials.mjs public/models/hilux-v1.glb   # find paint, glass and lamp materials
node scripts/find-body.mjs public/models/hilux-v1.glb           # which material covers the side panels
```

Then add a `realCar({...})` entry in `src/data/cars.ts` with the official dimensions, the model's materials and orientation, its credit and its specs, and its colours in `src/data/carColours.ts`.

### Procedural cars

**A new procedural car:** add an entry to `CARS` in [`src/data/cars.ts`](src/data/cars.ts) with a `slug`, names, a `design` (the shape numbers) and its `features`. Each feature points at an anchor (`door`, `headlamp`, `wheel`, `chargePort`, `roofRails`, `rearGlass`, `cabin`, `display`, `rearSeats`), which gives it a marker and a camera shot automatically. Run `npm test`: the geometry test checks that the cabin, wheels and driver's eye make sense. Then add a poster at `public/cars/<slug>.jpg` and a preview at `public/og/<slug>.jpg`.

**A licensed 3D model** (for example a CC BY car from Sketchfab):

1. Put the original in `raw-assets/` (git-ignored).
2. Compress it and generate a typed component:

   ```bash
   npx gltfjsx raw-assets/car.glb --transform --simplify --ratio 0.25 --error 0.001 --keepmaterials --keepnames --types --shadows
   ```

3. Move the output to `public/models/<name>.glb` (rename the file whenever it changes; it is cached for a year).
4. Give the car a `gltf` entry (URL, Draco path `/draco/`, the material names used for paint, glass, headlights and interior) and a `credit`. Open the showroom with `?pick` to list the model's meshes and materials. The credit then appears in the showroom and the catalog footer, as CC BY requires.

## Testing

```bash
npm test           # 14 unit tests
npm run test:e2e   # 5 browser tests against the production build
```

- **Unit (Vitest):** store rules (paint, views, features, marker versus card behaviour, switching cars), catalog data, tour navigation, and a geometry sanity check for every car.
- **Browser (Playwright):** catalog to showroom navigation, paint change and live-region announcement, feature tour with Next and Escape, cabin feature switching to the inside view, and the 404 page.
- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs type-check, lint, unit and browser tests on every push and pull request.

## Deployment

Works on **Vercel** or **Netlify** with no extra setup. Security headers and asset caching are set in [`next.config.ts`](next.config.ts), so both hosts apply them.

**Vercel**
1. In the Vercel dashboard choose *Add New → Project* and import this repository.
2. Keep the detected Next.js settings ([`vercel.json`](vercel.json) runs `npm test && npm run build`, so a failing test blocks a broken deploy).
3. Every push to `main` deploys to production; every pull request gets its own preview URL.

Or from a terminal: `npx vercel` (preview) and `npx vercel --prod` (production).

**Netlify**
1. Import the repository; [`netlify.toml`](netlify.toml) sets the build command.
2. If the build fails on the Node.js version, set `NODE_VERSION` to `22`.

**Site URL.** Link previews, canonical URLs and the sitemap need the public address. It is picked up automatically on Vercel (`VERCEL_PROJECT_PRODUCTION_URL`) and Netlify (`URL`); for a custom domain set `NEXT_PUBLIC_SITE_URL`, for example `https://showroom.example.com`.

Headers sent on every page: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and `Strict-Transport-Security`. The HDR and Draco files are cached for a year; posters and link previews for a week.

Not included: a Content Security Policy. Next.js needs inline scripts, so a strict CSP requires per-request nonces, which would make these static pages dynamic.

## Performance

Measured on the production build in headless Chromium:

| Metric | Catalog (`/`) | Showroom (`/cars/lumo`) |
| --- | --- | --- |
| JavaScript transferred (compressed) | 529 KB | 541 KB |
| Studio HDR | 1.47 MB | 1.47 MB |
| Total first load | 2.1 MB | 2.1 MB |

| Car | Draw calls | Triangles |
| --- | --- | --- |
| Lumo | 97 | 12,814 |
| Sorrel | 107 | 16,198 |
| Vesper | 93 | 12,754 |

How it stays fast:
- One WebGL context for the whole site; views outside the screen aren't drawn
- `PerformanceMonitor` drops the pixel ratio from 2 to 1 when the frame rate falls
- Contact shadows and environment maps are rendered once, not every frame
- The HDR is preloaded with the HTML; 3D code is split from the page and loads after first paint
- Hotspot occlusion ray-casts run every fourth frame

Frame rate depends on the device; open any page with `?perf` in development to see it live.

## Accessibility

- Every control is a real button with a label; the paint swatches and view switch use `aria-pressed`, the headlights use `role="switch"`
- Full keyboard use: Tab through view switch, paint, headlights, feature cards and markers; Enter or Space to activate; Escape closes the details; arrow keys rotate the car or look around the cabin
- A polite live region announces changes ("Paint: Ember Red", "Inside view", "Headlights on")
- Focus outline in Graphite with an amber halo (amber alone is too faint on the light theme)
- Text contrast meets WCAG AA in both themes
- `prefers-reduced-motion` turns the intro, camera glides, card animation and paint blend into instant changes
- Touch targets are at least 44 px on phones

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). Browsers without WebGL get a plain explanation and a still image of the car instead of the 3D view.

## Credits

3D models (Sketchfab, downloaded through its official API):

| Car | Model | Author | Licence |
| --- | --- | --- | --- |
| Toyota Fortuner | [Toyota-fortuner-2023](https://sketchfab.com/3d-models/toyota-fortuner-2023-ca3a3e3658774e819931df84caf0818a) | echobeatstudios | CC BY 4.0 |
| Toyota Land Cruiser 300 | [2022 Toyota Land Cruiser 300 VX.R](https://sketchfab.com/3d-models/2022-toyota-land-cruiser-300-vxr-3dfcd7904cdb4e52afa3ce59fa59e1a5) | Ddiaz Design | CC BY-NC-SA 4.0 |
| Toyota Innova Hycross | [Toyota Kijang Innova Zenix 2023](https://sketchfab.com/3d-models/c8e1bbc9292b4e198dba839c32f02fa9) | 3DShowroom | CC BY 4.0 |
| Toyota Hilux | [Toyota Hilux Revo Prerunner 2021](https://sketchfab.com/3d-models/04ae6d8e07e84f55a9e1d7e3261be171) | Asadawut.Kaewma | CC BY 4.0 |
| Mahindra Thar ROXX | [Mahindra - Thar Roxx](https://sketchfab.com/3d-models/mahindra-thar-roxx-f85210fe98774b7fab1199d8ee151ead) | ansari_studios | CC BY 4.0 |
| Tata Punch | [Tata Punch](https://sketchfab.com/3d-models/tata-punch-1a85da7678ba4f708cfbee0d9303c5d7) | RahulD | CC BY 4.0 |
| Hyundai Creta | [Hyundai Creta](https://sketchfab.com/3d-models/67645b6f549441a786e2b4050dc0268b) | MattDoesBlender | CC BY 4.0 |
| Honda City | [Honda City (Mk6) HQ interior](https://sketchfab.com/3d-models/f8580ca731e9402f9fe014863115f0af) | niev | CC BY 4.0 |

Locations and studio lighting: Poly Haven HDRIs (CC0). Specifications and colour names: each maker's official Indian website (links in `src/data/officialSpecs.ts` and `src/data/carColours.ts`). Open Showroom is independent and not affiliated with any car maker.
