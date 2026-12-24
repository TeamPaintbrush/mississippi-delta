# Hometown Heat: research note

A reference study of one browser game, used for high-level ideas on top-down night pursuits. It is not a target. Do not copy its HUD, art, heat meter, names, branding, prices or numbers. Our story, towns and look stay original ([AGENTS.md](../../AGENTS.md)).

The six screenshots are kept in `references/hometown-heat/` and are not in Git (the folder is untracked on purpose).

## Sources

- Itch page: iliosgalil.itch.io/hometown-heat. Read in full.
- Official site: hometown-heat.com. Home page only. The press page was not read.
- YouTube video EcoHVfz02Ok ("Hometown Heat: your town is the map"). The page returned only site navigation, so nothing from it is used here.

The site text was read through a fetch tool. What it says about gameplay is the developer's own marketing copy, not something we tested.

## What the game is

- Free-to-start, top-down crime and driving game that runs in a browser or on a phone. About half an hour a session.
- Maps are real places built from OpenStreetMap. Some cities are free. Others are sold per city or zone.
- By ilios Galil. The itch page tags the code and sound as AI-assisted.
- Credits shown on the site and on the HUD: OpenStreetMap, OpenMapTiles, GeoNames, and Copernicus WorldDEM-30 elevation.
- Not stated anywhere I could read: engine, controls, how backup and roadblocks are tuned, GPS behaviour.

## Systems worth knowing about

| System | What the page says | Our status |
| --- | --- | --- |
| Heat levels | Five labelled levels: one patrol car, cars ready to ram, cars closing in to box you, roadblocks, every car they have | Not built. We stage backup by who is called, not by a meter |
| Crime feed | Each crime shows whether an officer saw it and its heat cost. Some unseen crimes are still reported | Partly: witness memory and suspicion exist. No visible feed |
| Losing the police | They search. Being caught means a fine | Not built. Lost sight just ends the chase |
| Radio dispatch | Lines such as "roadblock at the junction" and "officer requests backup" | We show notices only. No radio lines |
| Damage | Persistent. Cars crumple, lamps go dark, poles and trees can fall | We track engine and tire wear, no visible crumple |
| Vehicles | 36 types from a bicycle to a fire engine | We have about 20 vehicle models, fewer on the road |
| Economy | Fares, courier runs, clinic lifts, hold-ups. Garage, clinic and lock-up | We have payroll, expenses, loans and stash sites |

## What the six screenshots show

**Camera.** A steep, car-centred top-down view with a little perspective. Rooftops dominate, but building sides show a sliver of facade, which gives height without a full 3D camera. The car is large on screen, about 4 lanes of road visible, so the player reads vehicle detail and nearby traffic, not the whole block.

**Light does the work.**
- Headlights are bright wedges that wash the asphalt. Everything outside the beams drops to near black, so the lit lane is the readable lane.
- Street lamps are amber pools along the kerb. Lamp poles are drawn as thin L-shapes seen from above.
- Police lights spill large soft red and blue blobs across the road and onto nearby walls, and they overlap and mix to purple.
- Wet asphalt shows long vertical streaks of lamp reflection. Rain is thin diagonal lines over the whole frame.
- The same street is shown by day and at night with identical geometry. Only the light layer and tint change.

**Readable street grammar.** Lane dashes, double centre lines, crosswalks with wet-worn paint, kerb lines, drain covers, hedge planters, rooftop vents and skylights, solar panels. Small repeating details, not big props, make a street feel built.

**Traffic mix.** In one frame: a bus, a limo-length car, a fire engine, a tram-like long vehicle, several coupes and hatchbacks in saturated colours, three motorcycles, and police cars with large numbers on the roof. Colour and silhouette tell vehicle roles apart at a glance. Roof numbers read from above.

**Pursuit staging.** The chased car runs in front. Police cars sit in a loose wedge behind and beside it, each with its own beam and light spill. Pedestrians appear only as coloured umbrella dots.

**Colour coding.** A purple dashed kerb line and a purple ring marker with a symbol show the active route and objective. A neon BAR sign on a rooftop shows how one warm light can give a district a character.

**HUD (screenshot 6).**
- Top left: street name, district name, time, weather and temperature. A short "seen" pill with the crime and its heat cost.
- Top right: cash, points, health bar, and a five-segment heat bar in red and blue.
- Bottom left: a round minimap with the player, other units and a heading arrow.
- Bottom right: very large speed number, vehicle name, a condition bar, and a terrain line.
- Bottom centre: a key-hint bar with an "all keys" link. Top centre: a plain MENU button.
- Credits for the map data sit on screen in small text.

## How its roads work (read from the screenshots in references/hometown-heat/)

- **Real layout.** The streets follow real OpenStreetMap roads, so junction angles, block sizes, dead ends and curves are irregular in a believable way. Nobody drew a grid.
- **Road classes read at a glance.** Wide roads have a double centre line and lane dashes. Side streets have a single dashed line. Service lanes are plain.
- **A road never just stops.** Every road has a kerb and a sidewalk strip beside it. Side streets join the main road with rounded kerb corners, a crosswalk and a stop line. Dead ends finish in a turnaround, not a flat cut.
- **Small repeating detail.** Crosswalks, drain covers, kerb lines and lamps along the kerb.
- **Same geometry day and night.** Only the light layer and tint change.

What we took from this, without copying anything: the real-road templates in viewer/road-template/ (names removed, shapes only, OpenStreetMap credit kept) and the drivable 3D study in viewer/road-template/index.html. That study has the road classes, sidewalks, rounded junction corners, crosswalks and stop lines, dead-end turnarounds, street lamps and highway barriers. The screenshots themselves stay out of Git.

## What we already do

- Wet, dark avenues with amber lamps, rain, twin beams, brake lights and red-blue spill.
- Roof-number patrol cars, crosswalks, signals and a mix of cars, a bus, a motorcycle, and responders.
- Staged backup, roadblocks, and two pursuit exits.
- A minimap and an M map. Key hints in the footer.

## Ideas to consider, in order of fit

1. **A visible "was it seen" feed.** It fits our suspicion and witness work and costs little. Show what the officer did, who saw it, and how much law and street pressure it added.
2. **Pursuit levels that change unit behaviour.** For example trail, ram, box in, roadblock. Tie them to witnesses and call-ins, not a heat meter.
3. **A search phase after lost sight.** Units fan out around the last known spot before standing down.
4. **Radio lines.** Short dispatch text for backup, roadblocks and exits. Cheap and adds story voice.
5. **Light as the main readability tool.** Keep pushing beam wedges, light pools and wet reflections. Keep the rest dark.
6. **Visible damage.** Crumple, dark lamps and fallen poles after impacts.
7. **A purple-style route line.** We need our own colour and shape for the dispatch route. Do not reuse theirs.

## Things we should not take

- The heat bar, its colours, labels, level names and layout.
- The vehicle names, the 36-vehicle count, or any pricing.
- Real-city map data. We are building a fictional Delta. If we ever use OpenStreetMap or elevation data, attribution and share-alike terms apply.
- Any screenshot, audio or text in our own assets.

## Open questions

- Whether we want visible levels at all, or only unit behaviour that changes with the story state.
- Whether the district roads get a radio voice or text lines only.
- What replaces "heat" in our own language. It should come from the story.
