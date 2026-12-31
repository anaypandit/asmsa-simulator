# Surfaces and asset credits

The [standalone simulator](../ASMSA-Simulator.html) includes all textures, room views and survey data in one file. You can enter rooms and use the maps offline. The [Pages build](index.html) loads the same material in stages from the `docs/assets/` folder. Links to reference material open external sites only when selected.

## Photographic surface textures

The following maps are [Poly Haven assets](https://polyhaven.com/license) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They supply surface detail. Their colors, scale and roughness are adjusted in the simulator. A match to a real campus finish is an estimate.

| Original asset | Creator credits | In the simulator |
| --- | --- | --- |
| [Jolcham Oak Bark 01](https://polyhaven.com/a/jolcham_oak_bark_01) | Charlotte Baglioni | Trunks and roots on campus and the uphill paths |
| [Wood Chips](https://polyhaven.com/a/wood_chips) | eye-candy.xyz | Planting beds around the lawn and flagpoles |
| [Stone Wall](https://polyhaven.com/a/stone_wall) | Dario Barresi, Charlotte Baglioni | Weathered facing along Pine Street |
| [Grass Ground](https://polyhaven.com/a/grass_ground) | Charlotte Baglioni | Mottling on lawn and planting beds |
| [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) | Dimitrios Savva | Streets, drives and parking |
| [Granular Concrete](https://polyhaven.com/a/granular_concrete) | Dario Barresi, Michael Jenkins | Walkways, landings and slabs |
| [Oak Veneer 03](https://polyhaven.com/a/oak_veneer_03) | Jenelle van Heerden | Furniture, rails and casework |
| [Hinoki Planks](https://polyhaven.com/a/hinoki_planks) | Charlotte Baglioni | Wood ceilings and slats |
| [Wooden Floor 02](https://polyhaven.com/a/wooden_floor_02) | Charlotte Baglioni, Rico Cilliers | Wood and plank-pattern vinyl |
| [Terrazzo Tiles](https://polyhaven.com/a/terrazzo_tiles) | Amal Kumar | Polished floors and worktops |
| [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | Wall texture under paint |
| [Rubber Tiles](https://polyhaven.com/a/rubber_tiles) | Amal Kumar | Resilient surfaces and mats |
| [Leather White](https://polyhaven.com/a/leather_white) | Rob Tuytel | Upholstery and padded equipment |

[Grass 005](https://ambientcg.com/view?id=Grass005) from ambientCG is also [CC0](https://docs.ambientcg.com/license/). Its color, ambient occlusion and OpenGL normal maps are combined into a single three-channel image. The [ground shader](../src/pavement-finish.js) combines this detail with the broader grass texture, varying direction and scale across the hill.

The [Pine Street bank](../src/wooded-bank.js) combines Grass Ground, Grass 005 and Clean Asphalt for the exposed patches of earth, grit and litter. Runners, needles, twigs and hedge shoots use original shapes and drawings. The canopy above them provides approximate shade.

The [flag drawings](../src/flags.js) follow the [federal flag specification](https://www.archives.gov/federal-register/codification/executive-order/10834.html) and the [Arkansas Secretary of State’s description](https://www.sos.arkansas.gov/uploads/education/2026_Activity_Book.pdf#page=3). The text on the third, darker flag is difficult to read in the reference photos. The model uses simple ASMSA lettering as an approximation.

## Original work and software

The building meshes, people, site fixtures, flowers, display books, posters and game interfaces are generated for this project. Other surfaces include procedural brickwork, fabrics, carpeting, aggregate, metal mesh and rubber granules. Foliage is generated from modeled branches and leaves. Sky, solar lighting, reflections, contact shadows, footsteps and ambience are simulated. The images on display in the CIC use rooms and viewpoints rendered by this simulator. The [exhibition displays](../src/interior/cic-showcase.js), [sample exercises](../src/interior/cic-coursework.js) and [raised lettering](../src/cic-lettering.js) were drawn for the model. The wall inscription and geometric approximation of the emblem refer to the [school’s own photograph](https://www.asmsa.org/wp-content/uploads/2019/02/IMG_2869.jpg). The model incorporates no typeface or emblem file from the school. The sample work is fictional.

The [lettering on the glass under the Student Center stair](../src/interior/lobby-seating.js) quotes ten words from Martin Luther King Jr., [“The Purpose of Education”](https://kinginstitute.stanford.edu/king-papers/documents/purpose-education), *The Maroon Tiger*, 1947. His name appears below the line. The placement follows [Timothy Hursley’s photograph for Polk Stanley Wilcox](https://www.polkstanleywilcox.com/wp-content/uploads/2012/03/TH140519_PSW_ASMSA_P0496.jpg). The lettering, fabric pattern and drawings on the nearby displays were rendered for the simulator.

[Bed covers, curtains, pillows and the shirt](../src/interior/textiles.js) use shaped meshes with modeled folds and original printed textures. The [Selig room details](../src/interior/selig-details.js) include a drawn postcard and a small geometric mountain design. The [Cedar Street façade](../src/cedar.js) uses a seeded mask for rain staining on the recessed panels.

The university and school drawings, campus photographs, promotional film and commercial street and globe views serve as references. The distribution does not contain their source images, video, music, 3D tiles or extracted textures. See [site and building evidence](SOURCES.md), [indoor research](INTERIORS.md) and the [terrain and lidar record](SURVEY.md) for data sources and limitations.

[Three.js r180](https://github.com/mrdoob/three.js/tree/r180), including RoundedBoxGeometry and RoomEnvironment, uses the [MIT license](THREE-LICENSE.txt). [fflate](https://github.com/101arrowz/fflate) uses the [MIT license](FFLATE-LICENSE.txt). Both notices are also included in **Settings → About → Software and licenses**. The project uses system fonts. Third-party licenses apply to their respective components.

### Fitted sinks

The [basins and faucets](../src/interior/basin.js) use original geometry. The [counter builder](../src/interior/sink.js) cuts through the finish and cabinet, rests the rolled edge on the slab and fits the taps behind it. The 58 steel sinks in the simulation are estimates of size, number, location and finish. The [fixture checks](../test/sinks.test.js) sample the supports and bowl interiors and test the faucet mesh against nearby shelves, window ledges and other fittings.

The [washbasins](../src/interior/lavatories.js) have separate oval and rectangular inserts. The default layouts include 228 of these fixtures across the current, historical and proposed buildings. Of those, 75 have visible curved drainpipes. These counts describe the model. They include repeated room types and estimates. The staggered ceramic tile, speckled quartz, folded towel end, shower fittings and curved porcelain profiles are original work. The [Selig room notes](INTERIORS.md#selig-washrooms) describe the photo reference and assumptions.

### Third- and fourth-floor studios

The [studio exercises](../src/interior/teach-art-studies.js), paint flecks, canvas edges, wire racks, easels, palette colors, sketch pad, lamp, cart hardware, [key labels](../src/interior/dynamics.js), [graph displays](../src/interior/cart-motion.js) and figure poses are original work. The [studio](INTERIORS.md#painting-and-drawing) and [physics](INTERIORS.md#motion-lab) sections link to the public references. The simulator includes no original photographs, student work, logos, captured software screens or student measurements from those references.

The [Japanese lesson](../src/interior/japanese-lesson.js) uses original hand-drawn strokes and exercises. The [physics room](../src/interior/physical-science.js) uses original worktables, gauges, cords and classroom equipment. Its [window reflections](../src/interior/bench-daylight.js) follow the position of the viewer, the five modeled openings and the height of the blinds. The [bench pose](../src/interior/bench-hands.js) uses a fictional visitor. The public photographs are reference links only. No classroom photography, character likeness, font file or commercial model is packaged with these studies.

The visitors use original [facial details](../src/character-detail.js) and [clothing](../src/character-clothes.js). The classroom poses illustrate activities. Turn off **People on campus** to inspect the furniture without the figures. Small [gallery frames](../src/lens.js) get more samples to resolve narrow cords and slats, with a separate budget for full-screen walking.

### The world map in the Student Center

The wall map in the [sample twin room](https://anaypandit.github.io/asmsa-simulator/#view/twin) uses the [Natural Earth 1:110m country polygons](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/). Natural Earth puts these vectors in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The room draws the sheet locally from 177 features with a Miller cylindrical projection, a graticule, pale inks and a ruled border. Country labels use the dataset’s abbreviations. Borders reflect that edition. The source photograph stays on the school’s site.

The prepared data is in [atlas-data.js](../src/interior/atlas-data.js). To reproduce it, save the [5.1.2 GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_admin_0_countries.geojson) locally. Run `node tools/prepare-atlas.js /path/to/ne_110m_admin_0_countries.geojson` from the repository root. The tool checks the source digest, projects the outlines and packs the coordinate differences. The browser uses [wall-atlas.js](../src/interior/wall-atlas.js) to draw the map when it builds the room.

### People and indoor lighting

The people are original, fictional figures. The [clothing shader](../src/character-material.js) adds a fabric weave, hair strands, skin tones and eye details in coordinates that follow the animated skeleton. Smaller figures use curved eye surfaces that close with the eyelids. Each group still shares a single mesh.

The [bowed instruments](../src/interior/bowed-strings.js), bows and hands in the [lesson](https://anaypandit.github.io/asmsa-simulator/#view/strings) use original geometry. A single mesh appears on demand. The bow moves across the strings while each arm follows its grip. The [office furniture](../src/interior/cic-strings.js) includes a standing mirror, a rounded travel case and a notebook with shaped pages. The binder uses blank ruled lines. The scene contains no score or recorded performance. The two ASMSA Public Relations photos linked in [the room notes](INTERIORS.md#a-string-lesson-at-the-plaza-windows) are copyrighted visual references. The distribution contains only the simulator’s renders.

Indoors, [figures sample the room’s light](../src/interior/people-light.js) after the skeleton has moved. A side facing a window receives more daylight. Electric lights and reflected light from furnishings remain after sunset. The figures switch to the next room’s light volume at a change of level.

[Contact shadows](../src/interior/contacts.js) use the depth of the visible room to approximate the light blocked by people. Separate shadows follow each shoe, including when the feet rest on different treads. A seated figure also shades the cushion and chair back. The estimate uses soft volumes. Mirrors use a simpler footprint under the walker. Turning visitors off removes their shadows.

[Object shadows](../src/interior/supports.js) follow the bases of furniture, equipment, books and cups, even above floor level. The renderer checks the visible surface at each pixel. A cup can shade a shelf without shading the floor below. The width, softness and range of each shadow are estimates based on the object's size and distance. Hidden rooms and distant objects are skipped. On touch screens, the detail fades sooner.

[Seat cushions](../src/interior/cushions.js) use rounded corners, a shallow depression on the sitting surface, and small folds by the seam. The back, seat and ottoman profiles share geometry across rooms. Touch devices use a coarser mesh. The [lobby’s sealed floor](../src/interior/finishes.js) picks up a soft, elongated highlight from each section of the ceiling cove, even if that light is outside the camera frame. Its roughness, color and brightness are fitted by eye.

For close classroom views the [forearms and hands](../src/interior/desk-hands.js) share the turn at the wrist. The fingers keep their contact points on the desk. A separate [grip](../src/interior/book-grip.js) follows the edges of the notebook in Paper skies. Visitors and their clothing are fictional.

### Student Center courtyard

The [entrance paving](../src/pavers.js) uses a repeating tile drawn in code with irregular stone colors, mineral streaks, light joints and small variations in height. The edge follows the three existing curved treads. The [stair walls](SURVEY.md#student-center-entrance) and hardware are new geometry. The [five lawn trees](../src/court-trees.js) use tapered branches with the bark credited above, and the [evergreens and rounded shrubs](../src/court-shrubs.js) use original leaf clusters. The public photographs guide scale, silhouette and color. No photograph is embedded in those surfaces.

The [tower glazing](../src/court-glass.js) combines the simulator’s own reflected surroundings with an estimate of light passing through the projecting bay. A ray meets the landing, the opposite glass, the floor or the soffit. The floor changes use the same heights as the interior. Shade positions and light transmission are illustrative. The cloudy preset is balanced for the light in the [September 2025 courtyard photograph](https://www.asmsa.org/wp-content/uploads/2025/10/Campus-Administration-Building-B.jpg).

### Daylight and glass

Selig Auditorium’s [round glass](../src/rose-glass.js) is drawn in code. The green rim, dark center, three panels and gold details follow the [dedication photographs](VIEWPOINTS.md#checking-indoor-landmarks). The emblems, inscription and patterns in the glass are interpretations. A single drawing supplies both sides. Daylight brightens the indoor face. The exterior reflects the simulated campus, and after dark the warm hall lighting shows through the glass. The lighting is illustrative.

The [brick texture](../src/masonry.js) uses an original running bond. Small pits follow individual bricks. Broad variations in the clay and narrow rain tracks use a second scale of procedural noise. The Academic Building’s [raised aluminum-colored letters](../src/academic-front.js) use original outlines from the [campus lettering set](../src/cic-lettering.js). The ramp face uses level courses of [larger gray blocks](../src/ramp-rail.js) with an estimated 16 × 8 inch module. The stone surfaces and cap stones reuse the aggregate maps above. The [dry grass](../src/turf.js) on the avenue side is an impression of late summer.

The [roof material](../src/standing-seam.js) reflects the simulated sun, clouds and sky across raised seams. The apparent sheen changes with the angle of view. The paving reflects a broad band of light below Administration at night. Fixture placement and the lighting conditions in the [photographic views](VIEWPOINTS.md) are approximate.

Furnishings behind the exterior glass come from the [same room descriptions](../src/interior/window-rooms.js) as the walkable interiors. Small details, people and labels are omitted from that pass. Reflections use campus views rendered from the model. The [room light grid](../src/interior/irradiance.js) separates nearby lamps from daylight so the café can light the library indirectly. The fourth channel of the grid stores a brightness-weighted color shift, so the LED panels in Selig Hall can light the corridor more coolly than lamps in the lounge. The [final filter](../src/interior/halation.js) diffuses a small amount of light from the brightest surfaces. These effects approximate illumination, exposure and glass reflectivity. They are not photometric measurements.

Window openings admit light through the wall up to the lintel. A separate, coarser layer estimates how much light returns from nearby surfaces, with partitions limiting the spread. The two levels of Selig Auditorium sample the same volume at their own heights. The Oaklawn landing has a row of downlights aimed along the face of the sign. The lighting calculation compresses highlights where daylight and artificial light overlap.

In [Selig Auditorium](../src/interior/vault.js), the side windows distort and soften the simulated exterior. A separate clear guard lets you see the carved wood rail from the gallery. The [wood grain](../src/interior/finishes.js) comes from a seeded pattern that follows the vertical boards and the horizontal cap. The species and color are estimates. The segmented round window, open book, mountain projection and [luncheon decorations](../src/interior/luncheon.js) are original artwork. The [three public photographs](VIEWPOINTS.md#checking-indoor-landmarks) serve as references for placement, light and color. No part of a photograph is used as a texture here.

The [Pine Street display](../src/interior/admin-gallery.js) uses individual modeled sills and returns. The small gables, vessels, angular prints, boot shapes and folded fans are original geometry. The [flight](../src/interior/admin-stair.js) reuses the procedural perforated finish. No pixels of the school photographs or student artwork are bundled.

The [robotics bench](https://anaypandit.github.io/asmsa-simulator/#view/robotics) uses [original extrusions](../src/interior/kit-shapes.js) for the molded seat backs, punched channels and sprockets. Both mesh settings preserve the handholds and through-holes. The worktops, parts cases, tracked projects, circuit leads, score sheet and notebook are [modeled](../src/interior/maker-lab.js) and [drawn locally](../src/interior/bench-kits.js). The [school pictures](INTERIORS.md#robotics-in-cic-113-and-the-makerspace) are linked visual references. The gallery thumbnail is a render of this scene.

The [Oaklawn landing](https://anaypandit.github.io/asmsa-simulator/#view/landing) uses original extruded lettering, procedurally textured concrete and staggered holes in the guard. Perspective correction on the [school photograph](https://www.asmsa.org/wp-content/uploads/2022/12/2022-robotics-team.jpg) suggests roughly 18 mm between holes in each row and 15 mm between rows at the assumed stair scale. The round rail picks up the sky through a model of the adjacent window. The glass can also reflect the room when the renderer has a reflection pass available.

[McElroy’s project account](https://blog.mcelroymetal.com/metal-roofing-contractors/arkansas-college-campus-building-features-four-mcelroy-metal-products) identifies the horizontal Wave panels on the Creativity & Innovation Complex. The terrace return uses modeled folds based on the [product drawing](https://www.mcelroymetal.com/hubfs/assets/WAVE%2012_17_2024.pdf), including a 4-inch rib spacing. The exact profile revision, installation height and light reflected into this corner are uncertain. The manufacturer’s drawing and photography remain with their publishers.

The teaching lab floors use procedurally drawn speckled tile with occasional olive squares. The estimated module is 30.5 cm. The dark resin worktops reflect nearby objects at a lower strength than the polished terrazzo. On devices with a fine primary pointer, a small texture drawn from the modeled lights reflects the ceiling panels even when they are behind the camera. The woven library carpet and acoustic surfaces use the carpet material at a finer scale with softer relief. See the [interior references](INTERIORS.md) for the evidence behind these choices.

From inside, the campus is rendered from the viewer’s eye and composited through the windows. On devices with a fine primary pointer [one wall of glass](../src/interior/pane.js) can also reflect the room. Its panes share a perspective camera reflected in the wall plane. Room lights are more prominent in this reflection at night. It yields to mirrors and skips further reflections inside the reflected scene. A cached view can be reused briefly while turning in place. The compact renderer on touch-first devices retains the campus view and a simpler coating effect.

## Rebuilding the textures

The standard build uses the checked-in [outdoor](../src/pavement-data.js) and [indoor](../src/interior/finish-data.js) WebP modules. For an optional rebuild, put the Poly Haven **1K JPG** diffuse and OpenGL normal files in one folder. Keep their original names, such as `granular_concrete_diff_1k.jpg` and `granular_concrete_nor_gl_1k.jpg`. Include `wood_chips_diff_1k.jpg` and `wood_chips_nor_gl_1k.jpg`. Grass Ground only needs the diffuse map. Add the Color, AmbientOcclusion and NormalGL JPEGs from ambientCG’s **Grass005 1K-JPG** archive.

With [sharp](https://github.com/lovell/sharp) (Apache-2.0) available locally to Node, run the following from the repository root. The reference encodings used sharp 0.35.6 with libwebp 1.6.0. A different encoder build can produce different bytes.

```sh
node tools/prepare-materials.js /path/to/materials --check
```

Omit `--check` to regenerate the two source modules. Color maps are reduced to 768 pixels, normal maps to 512 and the packed lawn texture to 736. For Stone Wall the tool combines surface brightness and two normal components in one 704 px tile. The [shader](../src/stone.js) estimates tint and weathering, with a repeat of about 2.85 m horizontally and 2.04 m vertically. The same packing reduces the two 1,024 × 2,048 px oak bark maps to one 384 × 768 px tile. [Bark shading](../src/bark.js) varies the color and relief by trunk. The texture suggests rough deciduous bark and does not identify the tree species. Wood Chips uses a 512 × 512 px tile for luminance and relief. On Pages the extra texture loads separately. Until it arrives, the planting beds use their base colors and geometry. The tool reads local files only. Use `npm run build` afterward to replace both HTML bundles.

## Café reflections

The [counter generator](../tools/prepare-counters.js) renders six views from each of three clear positions among the counters. The 18 square images, each 192 pixels across, are packed into [one local WebP](../src/interior/counter-data.js). The [shader](../src/interior/counter-probes.js) estimates where each reflected ray meets the room, looks up that direction from all three positions and blends them with more weight on nearby positions. Rough surfaces use a softer image. The reflections of the room, bowls and lights move with the viewer. The source images have fixed lighting and omit moving people. They are generated entirely from simulator geometry. No architect’s photograph is used as a texture.

The same tool renders six additional views of each of [six locations in the science labs](../src/interior/lab-probes.js). Each face is 144 pixels square. Look at the steel outlet beside the microscope, the black bench or the cabinet glass as you turn. Each surface samples the three closest views in its room at a different sharpness. A separate ceiling diagram supplies the reflections of lights on the floor and countertops. The room images are daylight approximations. The material response changes as the camera moves and the light fades.

The glazed chemistry cupboards also sample the [original periodic table](../src/interior/teach-elements.js). Each ray bounces off the glass and intersects the chart plane, keeping the lettering reversed and in perspective. The calculator face, cabinet hardware and [stereo microscope](../src/interior/teach-stereo.js) are original assets. A repeatable texture adds scuffs, glassware rings and fine scratches to the resin. The compact renderer uses the same print at a reduced resolution and skips the extra reflection sampling.

The [library bay](../src/interior/reading-bay.js) transmits the room behind the glass and reflects the ceiling facing the player. The [window renderer](../src/interior/pane.js) projects both sides of the same plane in their respective floor coordinates. It can render one wall per frame, shared across all its panes. The compact renderer keeps the glass transparent and omits the extra pass.

Wall mirrors render the current scene. The [visibility check](../src/interior/sight.js) skips a mirror when opaque partitions cover the whole reflection from the camera position. Partial views through doors and above low walls still render.

To refresh the reflection captures, photo thumbnails, two loading images and interior directory cards, run `node tools/prepare-glass.js`, `node tools/prepare-counters.js`, `node tools/prepare-views.js`, `node tools/prepare-views.js --covers` and `node tools/prepare-interiors.js` in that order with Chrome installed, then rebuild. These tools use the simulation itself as their image source. Run `node tools/prepare-gallery.js` after a build to capture the README screenshots.
