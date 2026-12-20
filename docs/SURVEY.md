# Measuring the ASMSA model

[Open the aerial view](https://anaypandit.github.io/asmsa-simulator/#aerial) · [Compare lidar](https://anaypandit.github.io/asmsa-simulator/#scan) · [Explore changes since the scan](https://anaypandit.github.io/asmsa-simulator/#changes) · [Photo alignment](VIEWPOINTS.md) · [Building references and credits](SOURCES.md)

The hill, major roofs and surrounding valley use public elevation measurements. The strongest local evidence is a **March 22, 2025** airborne laser scan. A **July 23, 2025** aerial photograph resolves land cover and some features on the ground. Later ASMSA publications establish building names, use and changes through December 2026. There is no single contemporary scan of the finished site.

**Inch-level accuracy cannot be established from these data.** The [USGS project report, pages 13–14](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/AR_Western_B24/AR_Western_5_B24/reports/lidar_mapping_report/AR_Western_5_B24_Lidar_Mapping_Report.pdf#page=13) gives a calculated horizontal root mean square error of 19 cm (7.5 in). The vertical accuracy class is 10 cm (3.9 in). Those figures describe the source project. They do not put a bound on any particular wall, path, stair or game coordinate. An independent check at finer tolerances would require recent survey control and as-built measurements.

## Inspect the laser returns

Open the [interactive comparison](https://anaypandit.github.io/asmsa-simulator/#scan) and drag the divider to reveal the same view in each layer. The left side shows the simulation, the right side shows a subset of USGS 3DEP laser returns. Both use the same coordinates and camera. The comparison runs offline and needs WebGL 2.

[![Aerial reconstruction beside laser elevations in the same perspective](scan.jpg)](https://anaypandit.github.io/asmsa-simulator/#scan)

- **Read the colors.** The palette runs from blue at 190 m through turquoise and green to gold and cream at 229 m above NAVD88. Colors saturate outside that range. Brightness depends on the return intensity and relief shading. These are illustrative colors.
- **Read the gaps.** The instrument viewed the site from above. It missed some vertical walls, sheltered paths and surfaces beneath trees. The viewer draws a small disk at each retained point. The apparent edges of those disks depend on zoom.
- **Check the sampling.** [prepare-scan.py](../tools/prepare-scan.py) extracts 2,062,221 non-withheld, non-noise returns in the 416 × 288 m campus rectangle and retains 733,677 points. Each occupied 0.5 m cell contributes its highest point (474,892 samples). The lowest point is kept if it differs by at least 0.6 m (161,992 samples). The return nearest the midpoint is kept when it is more than 1.2 m from both extremes (96,793 samples). [scan.bin](../src/scan.bin) preserves all three recorded centimetre coordinates for those retained points and four bits of log intensity. [scan.js](../src/scan.js) decodes this on demand. The numerical checks below use the original LAZ data.
- **Inspect the [upper hill](https://anaypandit.github.io/asmsa-simulator/#scan/greenhouse).** In the adjoining 224 × 160 m strip, the same rule selects 248,084 of 540,650 valid observations. The [supplement](../src/hill.bin) contains 142,013 high, 66,363 low and 39,708 intermediate samples. The two areas share a boundary and no points. Together they contain **981,761 selectable returns** from 2,602,871 valid observations.

## Measure a pair of returns

[Open the CIC to upper residence court example](https://anaypandit.github.io/asmsa-simulator/#measure/f37e00a1/332803-237457ft). The example pairs two ground samples close to the corresponding walking destinations. Elevations are 192.06 and 213.56 m NAVD88. The difference is about **21.5 m (70.5 ft)**. Horizontal separation is about 228.8 m (750.5 ft) and the straight line is about 229.8 m (753.8 ft). A walking route follows paths and will be longer.

[![Upper residence court and CIC on the same slope with the lidar ruler](ruler.jpg)](https://anaypandit.github.io/asmsa-simulator/#measure/f37e00a1/332803-237457ft)

- **Pick points.** In aerial view press **R**. The [ruler](../src/ruler.js) selects the nearest visible disc along the line of sight. A click in a small hole can snap to a disc edge within six screen pixels. Empty areas beyond that limit return no result. A second selection sets B, another selection adjusts B. Backspace undoes a point. Switch to **Model** to keep the same endpoints visible over the reconstruction. The overlay remains visible through intervening buildings. Rotate to check the picked surface.
- **Interpret the distance.** The [calculation](../src/ranging.js) uses horizontal UTM grid metres and NAVD88 elevation. The display rounds to tenths of a metre or foot and uses 0.3048 m per international foot. Projection scale, survey uncertainty, thinning, foliage and your choice of returns can all affect a comparison with a physical measurement. A centimetre recording interval does not confer centimetre accuracy.
- **Check the data.** Each occupied column predicts a UTM easting and northing at its center. Storing the sum and difference of the centimetre offsets exploits their common parity. Both fit in twelve bits. Signed deltas preserve centimetre elevations. The [round-trip test](../test/ruler.test.js) recovers every coordinate after the browser's Float32 conversion. Its SHA-256 over ordered, signed, little-endian 32-bit easting, northing and elevation centimetres matches the value calculated directly from the selected source records by [the preparation script](../tools/prepare-scan.py). The digest for the original rectangle is `f37e00a18847d8d7859ae09c8ec0282457477ace78a8e1b6820be20aae7054de`. The uphill strip has digest `e2de4929e75ea0c433ffdd89fcaee44f50ebe626576dce4a53d5301d92d9b122`. Appending those points gives `9a13721dd698ff728f9db00a9a85bd288d7f71ef7683e0adda6f9b66cb6c1c9f`.
- **Share a reading.** A [measurement link](../src/links.js) stores the first eight digest characters, the two return indices and the display unit. Pairs in the original footprint keep their original indices and digest. Pairs involving the upper strip use the combined digest. The camera reframes the pair to fit the screen. Unknown versions and out-of-bounds references are ignored. On a device without WebGL a shared reading opens as text.

## How well do the roofs follow the scan?

The checks in [check-survey.py](../tools/check-survey.py) compare the [roof planes used by the renderer](../src/roofs.js) against the **same** point cloud used to model them. They measure agreement with that scan. Small residuals can coexist with a common georeferencing offset, missing features or a later change on site.

| Diagnostic | Compared | Median absolute difference | 90th percentile | Within 25 cm |
| --- | ---: | ---: | ---: | ---: |
| [Roof elevations](roof-fit.csv) | 44,043 cells | 1.6 cm | 9.4 cm | 95.4% |
| [Outline to outermost plausible roof echo](roof-edges.csv) | 1,561 of 1,651 stations | 8.8 cm | 22.9 cm | 92.0% |

![Roof height differences over a shaded relief of laser returns. Larger differences cluster at the former hospital and along narrow edges.](roof-fit.png)

Each colored square covers half a metre on a side. **Teal** is within 10 cm, **green** is over 10 through 25 cm, **gold** is over 25 cm through 1 m, and **red** is over 1 m. Gray shows the scanned surroundings outside the comparison. The upper residence court is on the left, the academic complex is at the lower right, and the former hospital is at the upper right. The picture is generated from heights without a photographic basemap.

- **Height.** Keep the highest valid first return in each 0.5 m cell, skipping withheld and noise classes 7 and 18. At its actual horizontal position, project through all modeled roof facets and retain the highest intersection. The signed difference is model minus return. Keep large discrepancies, including rooftop equipment, vegetation and parapets. Cells without an intersection are outside this diagnostic. Missing or extra roof area is not measured by this statistic.
- **Outline.** Merge roof polygons including holes, simplify at 2 cm and sample exposed edges roughly every metre. Skip segments shorter than 1.2 m and avoid corners. At each station evaluate the roof 12 cm inward. Reject a conflicting roof 1.2 m opposite. Search 55 cm along either side and 2 m inward and outward for first returns within 78 cm of the reference height. Require three or more returns with the outermost pair no more than 55 cm apart along the normal. The signed result is the outermost compatible echo relative to the outline, positive outward. The median is −5.2 cm. Gaps between laser strikes tend to put the last return inside an edge. Trees and trim can put it outside. These are filtered, correlated samples of roof outlines, not measurements of foundations.
- **Limits.** Aerial lidar sees roofs much better than vertical faces or spaces under trees. The former hospital has the largest concentration of height discrepancies. Some stations on the academic canopy and auditorium entrance have large outline differences. Roof details, windows, doors, utilities, railings, individual risers, curbs and plantings are interpreted. The metrics do not rate the whole simulator.

### Greenhouse and clearing

The small [greenhouse](https://anaypandit.github.io/asmsa-simulator/#visit/greenhouse) has its own curved profile. It is outside the main roof comparison table. The [2026 site survey and demolition plan](https://www.asmsa.org/wp-content/uploads/2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=7) identify the structure and call for relocation. The 2025 scene keeps its earlier location.

- **Profile.** In the [local frame](../src/upland.js) take the central 11.61 × 5.07 m, excluding the rolled eaves. For 530 March returns 1.0–3.4 m above the bare-earth grid, the fitted roof differs by 2.7 cm at the median and 6.7 cm at the 90th percentile. The fit and check share the same observations. The rendered panels approximate the profile with straight segments. Door, vent and frame details are estimates.
- **Try a measurement.** The [two samples near opposite ends of the ridge](https://anaypandit.github.io/asmsa-simulator/#measure/9a13721d/843246-845030m) are about 11.1 m apart. Both points are set in from the ends. The result describes the segment between them. The [offline test](../test/upland.test.js) checks the segment and 242 retained roof samples.
- **Earlier ground conditions.** Two irregular mounds above the smoothed bare-earth grid use separate half-metre surfaces interpolated from nearby laser returns. The April 2026 survey also identifies piles, with positions that differ from the March 2025 evidence. The [demolition drawing](https://www.asmsa.org/wp-content/uploads/2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=8) calls for removal. The walk uses the March ground profile. Eight colors derived from visible and near-infrared imagery represent vegetation and exposed ground in July. The gravel, grasses and individual stones are illustrative.

## Where the data came from

| Layer | Source and use |
| --- | --- |
| Campus and neighborhood | U.S. Geological Survey, 3D Elevation Program, **AR_Western_5_B24**. [Arkansas tile index](https://gis.arkansas.gov/arcgis/rest/services/FEATURESERVICES/Elevation/FeatureServer/7), [central point cloud metadata](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/AR_Western_B24/AR_Western_5_B24/metadata/USGS_LPC_AR_Western_B24_15SVU940190.xml), [central bare-earth DEM metadata](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/OPR/Projects/AR_Western_B24/AR_Western_5_B24/metadata/USGS_OPR_AR_Western_B24_15SVU940190.xml). The central tile contains 25,450,085 returns. LAS timestamps from flight lines 438 and 439 put the campus observations on March 22, 2025. The work unit covers a longer collection period. |
| Upper hill | [Adjacent USGS tile 15SVU940200](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/AR_Western_B24/AR_Western_5_B24/LAZ/USGS_LPC_AR_Western_B24_15SVU940200.laz) and [bare-earth grid](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/OPR/Projects/AR_Western_B24/AR_Western_5_B24/TIFF/USGS_OPR_AR_Western_B24_15SVU940200.tif) supplement the central tile. The adjacent file holds 28,374,920 returns. Flight line 438 covers the uphill extension. |
| Hills | [Arkansas GIS Office half-metre DEM service](https://gis.arkansas.gov/arcgis/rest/services/ImageServices/DEM_HALF_METER_2026/ImageServer). A 6 km × 6 km extract sampled at 6 m supplies the distant terrain. |
| Land cover | U.S. Department of Agriculture, National Agriculture Imagery Program, 2025 Arkansas, July 23, 60 cm, four bands. [Southwest tile](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/ar_m_3409332_sw_15_060_20250723) and [southeast tile](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/ar_m_3409332_se_15_060_20250723) via Microsoft Planetary Computer. The RGB and near-infrared bands help distinguish vegetation from pavement. The game ships categorical tints and estimated geometry. |
| Earlier street detail | [Arkansas GIS Office 2023 ADOP Nine Inch Ortho](https://gis.arkansas.gov/product/adop-2023-nine-inch-ortho-raster/), collected January–February 2023 by the Sanborn Map Company. The [state service](https://gis.arkansas.gov/arcgis/rest/services/ImageServices/IMAGERY_9IN_2023/ImageServer) helped check pavement, stripe direction and planting beds visible through winter foliage. No state orthophoto is bundled. |
| Street context | [Arkansas GIS Office road centerlines](https://gis.arkansas.gov/arcgis/rest/services/FEATURESERVICES/Transportation/FeatureServer/18) for road names and connectivity. Road bends, entrances, retaining walls and paths were cross-checked with the 2025 elevation, return intensity and aerial data. See [SOURCES.md](SOURCES.md) for photographs and dates. |

USGS and USDA data are public domain. See [USGS credit guidance](https://www.usgs.gov/information-policies-and-instructions/acknowledging-or-crediting-usgs) and the [NAIP license and attribution](https://registry.opendata.aws/naip/). The processed grids, classifications, geometries and simulation are modified interpretations. The source agencies have not verified or endorsed them. No live map or elevation service runs while playing.

## Coordinates and processing

Local units are metres. The origin is in the Student Center forecourt. Positive x points roughly downhill toward Whittington Avenue. Positive z points toward the administration building. The compass shows grid north. Horizontal coordinates use NAD83(2011) / UTM zone 15N (EPSG:6344). Elevations are metres above NAVD88 with GEOID18. In [elevation.js](../src/elevation.js) the conversion is

```text
c = 0.57682
s = sqrt(1 - c²)
easting   = 494664.20 + c x − s z
northing  = 3819717.60 − s x − c z
elevation = 206.00 + y
```

1. The central half-metre digital elevation model is rotated and bilinearly resampled onto 833 × 577 vertices covering 416 × 288 m. A 449 × 321 [uphill grid](../tools/prepare-hillside.py) continues the same spacing across the 224 × 160 m clearing and greenhouse area. All 321 shared vertices match at the join. Heights are rounded to centimetres for encoding. This is storage precision. The visible mesh adapts to relief and device capability. Walking and map sampling use the same underlying grid. [Steps and landings](../src/landings.js) replace interpolated ground locally. The [residence ramp](../src/north-walk.js) follows two opposing runs from approximately 211.9 m through 212.44 m to 213.1 m. Rails, step counts and wall thickness are estimates.
2. The nearby valley covers 1,088 × 832 m on a 2 m height grid with 1 m land-cover cells. The horizon uses 66 rings of 512 samples out to 2.8 km. These background heights are encoded in decimetres.
3. Near campus, maxima of laser returns above bare earth suggest clumps of trees. For eighteen trees around the upper court, service drive, lower plaza, Academic Building lawn, Whittington Place and across Pine Street, [a separate fit](../tools/prepare-branches.py) groups 25,415 returns into 1,349 clusters. The game builds branching stems and estimates leaf volumes around these clusters. Foliage color, species, stem positions and branch structure are interpretations. The March survey and summer aerial reflect different stages of leaf growth. In the wider neighborhood, return height, vegetation index, multiple returns and connected regions suggest 120 roof groups and a 4 m grid of wooded areas. Some trees, buildings and wires will be misclassified. Distant structures are silhouettes.
4. Major campus roofs were fitted by hand to clusters of points, ridges, overhangs and elevation changes. The wall model follows those planes, exterior photographs and the available vertical returns. [Layout](../src/layout.js), [walkable surfaces](../src/landings.js) and [routes](../src/route.js) simplify geometry for play. Objects can differ from their collision boundaries.

### Walking surfaces

The half-metre terrain grid blends narrow walks with curbs, planting beds and retaining walls. The [pavement model](../src/path-grades.js) samples the estimated centerlines at intervals up to 48 cm. It smooths the longitudinal grade over nearby samples, levels each section across the path and blends sections at corners and crossings. The slope along the path still follows the hill. The ground mesh and walking controls use these same profiles. The separate lidar viewer retains the original sampled returns.

Two steep connections use [estimated stairs](../src/path-stairs.js). The rise between Pine Street and the flagpoles is about 4.3 m. The model uses two runs of 13 risers separated by a level landing. Near the north residence wing the fall is about 1.27 m, represented by eight risers. The evidence constrains the change in height. It does not establish the actual tread count, railing design, material, exact alignment or even the type of construction at these two connections. The exterior metal stair on Administration’s other end has separate photographic evidence.

The [Administration driveway](../src/office-drive.js) follows a curved height profile fitted to 895 filtered 2025 returns. Absolute differences within that sample have a 1.5 cm median and a 5.7 cm 90th percentile. Lower returns beside the building sit around 201.13–201.64 m NAVD88. The retaining edge separates this strip from the upper drive. The screen, cabinets, rails and stone bed are approximate.

[Walking tests](../test/path-grades.test.js) sample the cross slope along Whittington and the Academic Building, compare foot height against the modeled treads, check side collisions and try routing the diagonal approach in both directions. They test the simulation. Do not use them to judge real-world access or accessibility.

### What the survey resolves at ground level

- **Alumni Lane and Cedar Street.** The stepped edge between the asphalt lots has distinct upper and lower elevations in the same scan. A straight run near 197.34–199.79 m NAVD88 fits the [small stair](../src/cedar-lots.js). Its 16 equal risers approximate the climb. The west end of the landing is open onto the upper lot. The high and low edges of the [exposed rock](../src/bluff.js) follow separate profiles. The stone grain is procedural.
- **Upper residence court.** The brick blade at the north end projects about 1.5 m beyond the three-storey glass bay. Returns near x = −81.46 m follow the blade and x = −79.94 m the wall. The [end bays](../src/court-ends.js) use separate collision shapes. Their window detail follows the [north photograph](https://www.asmsa.org/wp-content/uploads/2019/02/TH140519_PSW_ASMSA_P0295_EDIT.jpg) and is inferred on the opposite wing. The estimated inner edges of the walks follow separate intensity transitions along x = −81 to −50 m. The north edge narrows by about 0.117 m per metre, the south by about 0.123 m per metre. The lamp at (−53.59, 9.61) is near a return at 216.06 m NAVD88. The other poles and the street markings are approximate. The lawn wear near the center follows the 2025 aerial.
- **Student Center lawn.** On four separate portions of the central walk, fitting the intensity transitions on both edges gives widths near 1.61, 1.61, 1.55 and 1.61 m. The model uses 1.59 m. The outer edge around the semicircular steps sits roughly 10.3 to 10.6 m from the entrance. The [school panorama](https://www.asmsa.org/wp-content/uploads/2024/12/Upper-ASMSA-Campus-Panorama-scaled.jpg) helps place the square receptacle, planter light and slab joints. A five-foot spacing fits the middle walk. Other spacing, the pattern on the landing and the exact edges near the two side stairs are estimates.
- **Selig Hall.** A projecting bay interrupts the long eave 1.3 m beyond the main wall. The upper end of the exterior stair reaches roughly 212.48 m. Distinct sloping bands descend to an intermediate landing near 211.05 m and back to the wall near 209.49 m. Fewer returns remain on the two flights below. The [stair and rear window spacing](../src/selig.js) are exterior interpretations.
- **Selig Auditorium.** Bright returns from the small roof over the door cluster near 209.2 m, as far out as 1.9 m from the estimated wall face. They place the outer edge well beyond the door threshold. The lateral walkway crosses behind the paired supports. The [November 2024 panorama](https://www.asmsa.org/wp-content/uploads/2024/12/Upper-ASMSA-Campus-Panorama-scaled.jpg) shows the restored glass door, a cross over the farther gable and the three steps beside the right window.
- **Service drive.** [Two walls and a flight](../src/auditorium.js) separate the lawn from the drive. The upper projection overlaps a lower surface near 203.3 m. A roughly level patch near 206.5 m supports a short deck with an estimated edge and braces. A narrow strip between walls falls from about 204.9 to 203.3 m over roughly three metres. Ten risers fit that change in elevation. The railings, exact step count and access on foot are unverified. The game allows the connection between Cedar Wing and the upper court. Use the school's directions for an actual visit.
- **Administration stair.** Returns and the [stair photograph](VIEWPOINTS.md) show two flights, an intermediate landing and a level walkway at the upper door. The [modeled stair](../src/office-stair.js) rises from 205.63 to 210.02 m. Thirteen risers per flight and the 0.279 m tread depth are estimates. The railings, upper landing and treads share their edges with the walking surface.
- **Pine Street.** The [29 sections](../src/pine-street.js) near the Student Center use changes in ground reflectance to estimate the double yellow line, curb edges and roughly 1.81 m wide sidewalk. The six painted bars near Administration are based on 302 returns. Each is about 1.54 m long, 0.40 m wide and 1.24 m from the next, measured center to center. The model spaces the parking stripes about 2.78 m apart. This is an estimate of the painted pattern. The small stone building has a fitted hip roof, with eaves around 207.51 m and ridge around 208.33 m. Its 7.86 × 4.02 m wall footprint and stoop are approximate.
- **Wooded bank.** [Low cover](../tools/prepare-brush.py) uses class 1 returns between 0.53 and 5.6 m above the bare-earth grid. Each 1.5 m square with at least three samples stores the 90th percentile in decimetres. The bank has 17,947 returns in the height range and 1,124 qualifying squares. The strip behind the parking spaces has 1,272 returns and 134 qualifying squares. A dense patch can include branches, poles or other non-vegetation. The model places generic foliage, with clearance along the walk.
- **CIC entrance.** The single straight [street stair](../src/cic-plaza.js) rises between the long planters from roughly 192.61 m to 193.83 m. Fitting a plane through the intervening returns gives a rise of about 0.46 m per metre along the run. The [overhead photograph](VIEWPOINTS.md) shows repeated tread edges about 0.34 m apart and six lights. Eight risers of about 15 cm fit both constraints. The stair model puts the lights in three pairs on the riser faces, one pair near the top, one in the middle and one toward the bottom. This is an estimate because airborne returns smooth the edges of individual treads. The other two stepped recesses are closed at the street by a curved wall. The [ramp](../src/plaza-walk.js) is the second approach to the upper landing.
- **Academic Building lawn.** Behind the [curved planter](../src/academic-lawn.js) the ground is about half a metre higher than just downhill of its face. Fitting a circular transition between the two grades to low returns near the tree gives a radius of about 2.2 m. Its uphill limits and individual block sizes are uncertain. A narrow strip of returns reaching 196.7–197.0 m along the east wall identifies the hedge. The individual shrubs, seasonal blooms and foliage are illustrative.
- **Whittington Avenue.** The [former hospital stair](../src/frontage.js) climbs from about 191.3 m at the sidewalk to a landing near 194 m. A short turn to either side climbs to the portico near 195.1 m. Five straight flights and two seven-riser returns interpolate those levels. The edge of the retaining wall, the ironwork, the face of the stone and the risers are estimates. The height cut and handrail collision boundaries share the stair coordinates.
- **Crossings.** Paint changes the strength of laser echoes even where the pavement is level. Spacing and alignment of return bands help locate the two sets of crosswalk markings, lane dividers and the island at the bend in Central Avenue. The markings on Pine and Whittington incorporate a later [August 2026 street view](https://www.google.com/maps/@?api=1&map_action=pano&pano=XCsu1cKsL3aoXQrS-1Rf7w&viewpoint=34.5180167,-93.0573183&heading=219.02&pitch=-13.5&fov=75). Bright elevated returns separate the street-sign post and its two blades from the taller wooden pole. The [junction](../src/junction.js), curb heights, signs and the [churches across the avenue](../src/whittington.js) serve as visual context. These off-campus roof estimates are outside the campus roof comparison.
- **Retaining walls.** The half-metre grid spreads sharp changes in elevation into ramps. The game models [Pine Terrace](../src/pine-terrace.js) and the [curved Alumni Lane walls](../src/alumni.js) as separate upper and lower surfaces with a [shared vertical face](../src/retaining.js). Collision boundaries prevent climbing directly through them. The slope at the ends of each wall blends into the grid. Exact top edges, cap thicknesses and railing profiles remain uncertain.
- **Parked cars and pedestrians.** The game places original generic vehicles within estimated parking stripes. Their tire contact points use the walking surface at each wheel. Vehicles, walking figures, landscaping and lighting illustrate the scene. They do not indicate current occupancy or access.

## Reproduce the checks

The normal [build](../README.md#build-and-test) uses the committed data. These extra steps are for checking or regenerating the geometry. Use Node.js and Python 3.12. Keep the large inputs outside the checkout. [inputs.json](../tools/inputs.json) lists the source URLs, local filenames and SHA-256 hashes. The roof check and central part of the comparison require only the [central LAZ file](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/AR_Western_B24/AR_Western_5_B24/LAZ/USGS_LPC_AR_Western_B24_15SVU940190.laz).

```sh
python3.12 -m venv ../asmsa-env
. ../asmsa-env/bin/activate
python -m pip install -r tools/requirements.txt
D=../asmsa-data
python tools/check-survey.py "$D/15SVU940190.laz" --panels
python tools/prepare-scan.py "$D/15SVU940190.laz"
```

For the remaining layers, use all three USGS LAZ files and their original product half-metre GeoTIFFs. Save the state export as `ridges.tif`. Use the two STAC `image` assets as `city-sw.tif` and `city-se.tif`, in that order. Use the original georeferenced four-band rasters or their lossless windows given in [verify-inputs.py](../tools/verify-inputs.py). The verifier hashes the ordered band bytes for those windows. It checks whole-file hashes for the other inputs. A live export can change if the underlying service is updated.

```sh
python tools/verify-inputs.py "$D"
python tools/prepare-terrain.py "$D/15SVU940190.tif" "$D/ridges.tif"
python tools/prepare-scan.py "$D/15SVU940190.laz" --hill "$D/15SVU940200.laz"
python tools/prepare-hillside.py "$D/15SVU940190.tif" "$D/15SVU940200.tif" --aerial "$D/city-se.tif" --cloud "$D/15SVU940190.laz" "$D/15SVU940200.laz"
python tools/prepare-canopy.py "$D/15SVU940190.laz" "$D/15SVU940190.tif"
python tools/prepare-branches.py "$D/15SVU940190.laz"
python tools/prepare-brush.py "$D/15SVU940190.laz" "$D/15SVU940190.tif"
python tools/prepare-valley.py \
  --tiles "$D/15SVU940190.tif" "$D/15SVU940200.tif" "$D/15SVU950190.tif" \
  --aerial "$D/city-sw.tif" "$D/city-se.tif"
python tools/prepare-skyline.py \
  --tiles "$D/15SVU940190.tif" "$D/15SVU940200.tif" "$D/15SVU950190.tif" \
  --aerial "$D/city-sw.tif" "$D/city-se.tif" \
  --clouds "$D/15SVU940190.laz" "$D/15SVU940200.laz" "$D/15SVU950190.laz"
node tools/prepare-glass.js
node tools/prepare-views.js
npm run build
npm test
```

The optional glass and preview steps use Chrome and the installed JavaScript dependencies to render reflections and thumbnails from the game itself. The WebP output can vary across browsers and GPUs. None of these tools fetch Google Maps, Earth or Street View assets.
