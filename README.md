# ASMSA Simulator

**[Play ASMSA Simulator in your browser](https://anaypandit.github.io/asmsa-simulator/)**

Explore the **Arkansas School for Mathematics, Sciences, and the Arts** in Hot Springs, Arkansas, in an unofficial third-person browser game. Start on the upper lawn, follow the curved paths around the Student Center, and head downhill across Pine Street to the academic buildings on Whittington Avenue.

[Download the standalone simulator](https://github.com/anaypandit/asmsa-simulator/raw/refs/heads/main/ASMSA-Simulator.html) and open the saved HTML file in a browser. It works offline. If GitHub shows a file preview, use **Download raw file**.

![Walking toward the Student Center in the simulator](docs/courtyard.jpg)

## Explore

Choose **Play** to walk, **Customize character** to change your outfit, or **Campus map** to start at a landmark. The arrows on the title screen switch between four campus views. The daylight button cycles through day, sunset, and night. The optional walkers are animated fictional characters. They can be turned off in Settings and disappear at night or when reduced motion is enabled.

For a guided visit, open **Campus map → Take tour**. The character walks to six landmarks and pauses at each to let you look around and read a short description. Choose **Next stop** to continue. The close button returns to free exploration. On small screens the movement controls give way to the description during each stop.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | W A S D | Left stick |
| Look around | Drag or use the arrow keys | Swipe on the scene |
| Zoom | Scroll or press + / − | Pinch the scene |
| Sprint | Hold Shift | Toggle the running icon |
| Jump | Space | Up arrow |
| Map | M or click the minimap | Tap the map icon |
| Settings | Escape or the gear | Tap the gear |
| Return to start | R | Settings → Back to courtyard |

Select a landmark or tap open ground on the map. **Show route** draws a gold trail and gives an approximate distance. **Auto-walk** follows the trail. Drag to look around or use a movement key to take control. **Teleport** takes you directly to a viewpoint. Opening a menu pauses movement.

The map covers the Student Center, Campus Administration Building, Helen Selig Hall, Selig Auditorium, Academic Building, Creativity and Innovation Complex (CIC), and the legacy Pine and Cedar wings. Blue footprints represent campus buildings. Gray footprints indicate the former hospital complex.

| Campus map and route preview | The CIC at sunset |
| --- | --- |
| ![A marked trail crosses Pine Street to the CIC](docs/map.jpg) | ![View of the CIC from Whittington Avenue in the game](docs/cic.jpg) |

## Accuracy and access

This is an exterior interpretation for exploration, independent of ASMSA. It is not a real-world navigation or accessibility guide. The terrain, footprints, stairs, facades, landscaping, lighting, and surrounding scenery are approximations. Doors and the overhead bridge are scenery. There are no interiors, real-time campus feeds, multiplayer features, or accounts.

The former hospital is historical context. ASMSA [broke ground on the Wellness Center and New Charter Field](https://www.asmsa.org/news/asmsa-breaks-ground-on-new-wellness-facility/) in December 2026. The model omits those unfinished projects and other planned facilities. For source dates, construction status, and modeling assumptions, see [the evidence notes](docs/SOURCES.md). For a real visit, use [ASMSA’s campus map and directions](https://www.asmsa.org/campus-map-and-directions/).

The game supports keyboard camera control, reduced motion, optional sound, a landmark list, automatic walking, and an overhead 2D mode. WebGL 2 is required for the 3D scene. If it is unavailable, the simulator starts in 2D with the same routes and destinations. The settings menu also lets you switch to 2D manually.

## Build and test

Use Node.js 22 or 24 and npm. From the repository root, run the following commands.

```sh
npm ci
npm test
npm run build
npm start
```

Open [localhost:4173](http://127.0.0.1:4173/). The server binds to loopback and rebuilds once on startup. Use Ctrl+C to stop it. Run `npm run build` after edits and refresh. The output is the same standalone `ASMSA-Simulator.html` included in this repository. No API keys are needed.

GitHub Pages serves `docs/index.html` from the `main` branch. The build writes identical copies of the game to that path and `ASMSA-Simulator.html`. Commit both generated files with any game changes to keep the live and offline versions in sync.

With Google Chrome installed, run `npm run test:browser`. Playwright Core launches an isolated headless browser against the local file. The checks exercise keyboard, mouse and touch controls, the tour, landmarks, dropped pins, route following, time of day, and a browser with WebGL disabled. The test also checks for unexpected external requests.

To check the other two Playwright engines, install their test browsers and run these optional commands.

```sh
npx playwright-core install firefox webkit
npm run test:browser -- firefox
npm run test:browser -- webkit
```

These are desktop browser tests with emulated touch input. Physical iPhone and Android hardware still need testing.

The Node tests cover camera and path clearance, crossings, footprint transforms, terrain continuity, stair heights, and routes to all eight destinations from the courtyard and each landmark. They replay the 72 start and destination pairs at 12, 30 and 60 frames per second. A fixed random seed also exercises over 2,000 starting points at sprint speed with uneven frame times.

## Project layout

- `src/campus.js` defines the shared site coordinates, terrain, roads, footprints, and obstacles.
- `src/route.js` and `src/walk.js` calculate and follow routes.
- `src/buildings.js`, `src/garden.js`, `src/atmosphere.js`, and `src/art.js` generate the scene.
- `src/view.js`, `src/avatar.js`, `src/walkers.js` and `src/camera.js` manage rendering, animation, lighting, and camera collision.
- `src/maps.js`, `src/main.js`, `src/index.html`, and `src/style.css` implement the map, menus, controls, and fallback.
- `build.js` bundles the app with esbuild. Edit the source instead of the generated HTML.

## Next accuracy checks

1. Compare the CAB, CIC plaza, and courtyard paths against a current, authorized as-built site survey.
2. Revisit the legacy buildings, bridge, maintenance project, and wellness construction following dated public construction updates.
3. Check the sight lines with people familiar with campus and review the touch controls on physical iOS and Android devices.

Inspired by [Stanford Simulator](https://stanfordsimulator.com/) and [Matthew Yu’s post](https://x.com/matthewyuart/status/2132693781161865647). Models and artwork are original to this project. Third-party licenses and reference credits are in [SOURCES.md](docs/SOURCES.md).
