# Asset reference guide: Mississippi swamp police drama

**Purpose:** a complete plan for the art the game needs, so artists and coding agents (Codex, Claude) build grounded, original, Deadfall-style assets instead of drifting into sci-fi or generic cartoon.

**How it was made:** all 25 store images of the *Synty POLYGON Police Station* pack were reviewed (listed in section 1). The pack itself is **not** in our folder, so everything here comes from the store images only and **nothing is verified against real files**. The packs are **reference only**. See [syntystore-assets.md](syntystore-assets.md) and [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md). This guide is written in our own words and contains no licensed art.

## Detailed guides

This page is the overview. For full specs, see [docs/reference/](reference/README.md):
[style bible](reference/style-bible.md), [characters](reference/characters.md), [vehicles](reference/vehicles.md), [weapons and equipment](reference/weapons-equipment.md), [interiors](reference/interiors.md), [exterior and props](reference/exterior-and-props.md), [signage and graphics](reference/signage-and-graphics.md), and [scene breakdowns](reference/scene-breakdowns.md) (one entry for each of the 25 images).

## 0. Rules for every asset

1. **Grounded, not sci-fi.** Rural Southern law enforcement. No glowing parts, energy weapons, HUD visors, neon trim, or space-style armor. If a Codex model looks sci-fi, redo it.
2. **Original designs.** Fictional agencies, insignia, vehicles, brands. No real police logos, car or gun brand names, or real badge designs. Never trace or recolor Synty or Deadfall assets.
3. **Deadfall-style finish.** Hand-painted, worn, dirty, with dramatic lighting. Not clean flat-shaded low-poly (which is what the Synty images show).
4. **Readable from the game camera.** The game is an angled overhead view. Silhouette and top-down shape beat front-on detail. Test every asset from that angle.
5. **Mississippi first.** Heat, humidity, mud, flood lines, mildew, peeling paint, kudzu, tin roofs, pickups, airboats, levees.
6. **Drama, not parody.** The Synty images lean comic (donuts everywhere, a smoking detective, a toy-brand joke, a smiley-face battering ram). Our tone is a serious police drama. Use humor props rarely and on purpose.
7. **Not British or Commonwealth.** The images show checkerboard-banded police cars and caps and a blue star-and-Union-flag banner. Those read as UK, Australia or New Zealand. Ours must read as American: a U.S. sheriff's office and municipal police, with current official U.S. and Mississippi flag designs (check an official source).

## 1. Image index: what each of the 25 shows

| # | File (in `syntystore/Police-Station/`) | Shows | Use it for |
|---|---|---|---|
| 1 | `msedge_QdhvRETHSU` | Pack cover: brick station exterior, officer with radio | Station exterior idea |
| 2 | `msedge_gfFDUVcIV7` | Height-chart line-up, 6 characters: ranger-hat officer with rifle, gas-mask officer, plain-clothes woman, riot-gear officer, helmeted officer in green jacket, hazmat tech | Character roster and line-up method |
| 3 | `msedge_LWEonXXoFB` | Height-chart line-up, 5: biker, patrol officer, trench-coat detective, officer with donut, young graffiti artist | Character roster, civilians and suspects |
| 4 | `msedge_cb7OBQJsx2` | Vehicle sheet: 2 motorcycles, helicopter, wagon, sedan, bicycle, van, 4x4 truck, 2 bomb robots | Fleet list |
| 5 | `msedge_K1IpNrookm` | Weapon and equipment flat-lay | Loadout list |
| 6 | `msedge_9SkgRCmbxd` | Prop sheet: furniture, lab gear, lockers, fridge, vending, shower, AC units, comm tower, dish, flags | Interior and infrastructure props |
| 7 | `msedge_EjS3Sddf69` | Prop sheet: evidence board, notebook, camera, laptop, radio, handcuffs, test tubes, microscope, food, cash | Evidence, desk and forensics props |
| 8 | `msedge_paxePznsiv` | Prop sheet: chairs, sofa, tables, filing cabinets, barriers, cones, gym gear, metal detector, podium, vents | Furniture and station fixtures |
| 9 | `msedge_WWbgjoomsI` | Modular building sheet: walls, windows, doors, barred doors, fences, columns, road markings, trees, helipad | Exterior kit |
| 10 | `msedge_oM9wJ436jh` | Signs, posters, decals, badges, crime-scene tape, room signs | Graphics and signage |
| 11 | `msedge_mTVyH70tPE` | Cutaway rooms from above: gym/lockers, forensic lab, bullpen with CCTV wall | **Best match to our overhead camera.** Room layout |
| 12 | `msedge_orpTneryqK` | Cutaway rooms from above: break room, holding cells, evidence storage | Room layout from above |
| 13 | `msedge_5QJZ3Ya9SD` | Chief's office: desk, awards, medals, computer, cigarette | Sheriff's office dressing |
| 14 | `msedge_PjMhpCchZq` | Briefing room: podium, seated officers, evidence board, camera | Briefing and planning scenes |
| 15 | `msedge_jqKGhZ0LjN` | Lobby/waiting area: seating, front desk, metal detector, arrest in progress | Lobby and intake |
| 16 | `msedge_mkVqGWh7Ep` | Break room: table, vending, fridge, mixed staff | Staff life and downtime |
| 17 | `msedge_opHwQ33KqN` | Gym: sparring, mats, bags, weights, personnel board | Training and locker room |
| 18 | `msedge_IGvwaFOB4T` | Forensic lab: coveralls, microscopes, fridges, cool blue light | Lab room and lighting |
| 19 | `msedge_YV0hOywHCy` | Interview room: detective and suspect, fingerprint cards, dramatic pool of light | Interrogation scene |
| 20 | `msedge_gKGBcZjSFF` | Control room standoff: CCTV wall, armed suspect, tactical team | Dispatch/CCTV room and set-piece |
| 21 | `msedge_RTzzASJ4cA` | Tactical raid in a station corridor with shields and a ram | Action set-piece |
| 22 | `msedge_ABh6IAwqi6` | Garage crime scene: markers, tape, forensic team, graffiti | Crime-scene set |
| 23 | `msedge_16N8eDcVHu` | Garage shootout, cars, first-person pistols | Garage and impound lot |
| 24 | `msedge_e3aNvvWuad` | Rainy night street outside the station, motorcycle, crime scene | Night and rain mood |
| 25 | `msedge_qHKvx4uT7X` | Street chase: SUV, police car, helicopter, motorcycles | Vehicle action |

## 2. The sheriff's office (Town 1 police station)

Build it as **modular rooms** that can be cut away for the overhead camera. Each room must tell a story at a glance. Our version is a small-town county sheriff's office in an older building, not a big-city precinct.

| Room | Purpose in the game | Key props and notes |
|---|---|---|
| **Front lobby and waiting area** | Intake, public contact, trouble starting | Worn seating, front counter behind glass, metal detector (optional in a small office), bulletin board, ceiling fans, window AC unit, county flag, vending machine |
| **Booking and holding cells** | Arrests, interviews, prisoners | Two or three cells, bench, toilet, barred doors, booking counter, fingerprint station, height chart |
| **Bullpen / detective floor** | Where deputies and detectives work | Mismatched desks, paper files, a CCTV or dispatch wall, case board, radios, coffee, fans |
| **Sheriff's office** | Authority and politics | Large desk, awards, framed photos, a county map, gun cabinet, flag, window blinds |
| **Interview room** | Suspect scenes | Table, two chairs, one hanging lamp, one-way glass, recorder, hard pool of light |
| **Evidence room** | Clues, safekeeping, theft risk | Metal shelving, bagged and labeled items, cage door, cash and drug exhibits, log book |
| **Forensics / lab** | Analysis | Small: one bench, microscope, fridge, evidence bags, test tubes, coverall hooks. Cool light |
| **Armory / weapons room** | Gear loadout | Rack, locker cage, sign-out ledger, ammo boxes. Keep it plain and real |
| **Briefing room** | Missions and planning | Podium, folding chairs, map, case board, projector or old TV |
| **Break room** | Downtime and character | Table, mini fridge, coffee machine, microwave, vending, wanted fliers on the wall |
| **Locker room and gym** | Personal moments, training | Lockers, bench, heavy bag, weights, mats |
| **Dispatch / radio room** | Calls, map, alerts | Radios, map, call log, desk lamp, one fan |
| **Garage and impound** | Vehicles, crime scenes, set-pieces | Concrete floor, oil stains, hanging lights, tool chests, tape, evidence tags |
| **Restrooms** | Filler | Simple fixtures. Do not over-build |

Atmosphere targets: old fluorescent lights that flicker, humid air, water stains, taped paper signs, hand-lettered labels. It should feel run-down but lived in.

## 3. Exterior and street kit

The sheet of modular pieces (#9) shows the right way to split buildings: wall panels, windows in several sizes, doors (plain, barred, metal), columns, trim, fencing, curbs, and road markings. Build our own set for **Bayou Main Street** ([Town 1 notes](world/locations/bayou-main-street/bayou-main-street.md)).

- **Station exterior:** an older brick or block building with a flagpole, a covered entry, a sign, barred windows, a side lot for cruisers, a few bollards.
- **Storefronts:** brick, painted block, corrugated metal, covered walkways, hand-painted signs, faded awnings.
- **Streets:** cracked asphalt, patched potholes, faded lane lines, crosswalks, parking lines, drainage grates, storm-drain gutters, utility poles and wires, streetlights with sodium glow.
- **Boundaries:** chain-link, wrought-iron fence, razor wire at the impound lot, concrete barriers.
- **Nature:** live oaks, cypress, Spanish moss, kudzu, tall grass, cattails, mud. Replace the pack's tidy ornamental trees.
- **Infrastructure:** transformers, comms tower, billboards (original, fictional ads), dumpsters, traffic cones, newspaper boxes.

## 4. Characters

**Method:** build a **height-chart line-up** (a plain wall with height marks) for each group. It locks relative scale and exposes silhouette problems. Keep one shared skeleton and motion library, as the deputy and investigator already do.

**Costume layers to design for every character:** headwear, torso, belt and holster, legs, footwear, accessories, and a **wear state** (clean, sweaty, muddy, torn).

| Group | Characters to build (adapted from the images) | Delta direction | Status |
|---|---|---|---|
| **Leads** | Deputy, investigator | Own designs, already built | Built |
| **Command** | Sheriff, chief deputy | Campaign-style hat on the sheriff, tan or brown uniform, star badge, older, heavy-set or lean, an air of local power | Not started |
| **Patrol** | Municipal officer (male, female), county deputy variants, motorcycle officer, traffic or road-crew officer in a reflective vest | Different color scheme for city vs. county so agencies read apart | Not started |
| **Detectives** | Plain-clothes woman, long-coat detective | Open-collar shirt, jacket, hip badge. A trench coat is too stock-detective for the Delta, so try a lighter coat or work jacket | Not started |
| **Tactical** | Helmeted team, riot-gear officer, shield carrier | Rare. State-level, not every town. No sci-fi armor. Plain vests, helmets, plate carriers | Not started |
| **Forensics and medical** | Hooded coverall tech, lab tech, medic | Mask, gloves, evidence bags. Coverall with dirt and stains | Not started |
| **Rough characters** | Biker, drifter, dealer, warehouse worker, graffiti kid | Vests, tattoos, work boots, tank tops. Readable at a glance, not cartoon villains | Not started |
| **Townspeople** | Shop owner, diner server, farmer, fisherman, preacher, kids, elders, drunk, lawyer, reporter | The town must feel alive. Wide mix of age, body type, and dress | Not started |
| **Station staff** | Dispatcher, clerk, janitor, jailer | Everyday work clothes and badges | Not started |
| **Suspects and prisoners** | Handcuffed and booking poses | Needs sit, lean, hands-up, and handcuffed animations | Not started |

Rules: no two characters share a silhouette. Vary heights, builds and ages. Accessories carry personality: hats, glasses, belts, mugs, folders, a notebook, a toothpick.

## 5. Vehicles

The vehicle sheet (#4) shows one of each class on a plain backdrop so you can compare scale and silhouette. Build our own fleet:

| Vehicle | Delta direction | Priority |
|---|---|---|
| **County sheriff cruiser** | Hero car. Fictional sedan or SUV, two-tone livery, light bar, push bumper | High |
| **Municipal police car** | Different livery from the county car | High |
| **Pickup / 4x4** | Rural workhorse with brush guard. Department and civilian versions | High |
| **Airboat and johnboat** | **Delta-specific.** Swamp and bayou patrol, chases, travel. Not in the Synty set, so designed from scratch | High |
| **Prisoner van** | Boxy, plain, barred windows | Medium |
| **State highway patrol car** | For road scenes | Medium |
| **Civilian traffic** | Rusted pickups, old sedans, farm trucks, a flatbed, a school bus, a delivery van. Mismatched, patched, muddy | High |
| **Motorcycle (patrol)** | Optional | Low |
| **Bicycle** | For town color | Low |
| **Ambulance** | Plain, local | Medium |
| **Helicopter** | Set-pieces only, for example a flood rescue | Low |
| **Bomb robots, tactical vehicles** | Skip. They do not fit a rural drama | Skip |

Each vehicle needs: clean, dusty, muddy and rusted states, working lights, damaged versions, interiors visible from above, and a roof shape that reads at a distance.

## 6. Weapons and equipment

The flat-lay sheet (#5) groups every item on one sheet. Do the same for ours.

**Adopt (grounded):**
- **Melee and non-lethal:** straight baton, collapsible baton, flashlight (also a prop), handcuffs and keys, pepper-spray canister, stun device.
- **Sidearms:** plain service pistol, revolver. The current charcoal duty sidearm is the baseline for tone: matte, no glow, no futuristic elements.
- **Long guns:** pump shotgun, patrol rifle, scoped hunting rifle. Suit rural policing.
- **Protective:** body armor vest, helmet. A ballistic shield for tactical scenes only.
- **Tools:** radio, notebook, evidence bags and markers, bolt cutters, crowbar, rope, binoculars, a camera.

**Skip or change:** the red novelty battering ram, the drone, bomb robots, grenade launchers, round decorative shields, and anything cartoonish or sci-fi. Smoke or flash grenades are a maybe, for tactical scenes only.

## 7. Props library

Group props by theme. Aim for about 10 to 20 unique props per room.

| Group | Examples (from the prop sheets, adapted) |
|---|---|
| **Furniture** | Desks (wood and metal), office chairs, folding chairs, benches, sofa, armchair, filing cabinets, shelves, lockers |
| **Desk and office** | Lamp, phone, old computer and monitor, keyboard, printer, typewriter (older office), notebooks, folders, clipboard, stapler, ashtray, mugs |
| **Evidence and forensics** | Evidence bags and boxes, numbered markers, tape, fingerprint kit, camera, magnifier, test-tube rack, microscope, body outline, case board with string |
| **Station fixtures** | Water cooler, clock, fire extinguisher, bulletin boards, ceiling fans, AC units, hanging lights, cell doors, intercom, security cameras |
| **Food and drink** | Gas-station coffee, sweet tea, fast-food wrappers, a cooler. Skip the donut gag |
| **Personal gear** | Duty bag, boots, hats, jackets, a locker with photos taped inside |
| **Gym and training** | Weights, bench, heavy bag, mats, dummies |
| **Crime-scene** | Tape, numbered markers, cash, drug bags, bullet casings, blood, tire marks, tool chest |
| **Infrastructure** | Pipes, vents, junction boxes, comms tower, satellite dish, generators |
| **Decor and identity** | Awards, framed photos, a county map, a flag, a memorial board for fallen officers, hand-lettered signs |

## 8. Signage, graphics and decals

The signs sheet (#10) is the model for one **graphics kit**: room signs, warnings, posters, tape, labels, badges, documents. Ours must be **entirely original**:

- **Agency identity:** invent the county, sheriff's office name, badge, patch, and font. Do not reuse real insignia.
- **Room signs:** Lobby, Booking, Evidence, Interview, Records, Break Room, Locker Room, Sheriff.
- **Warnings:** Authorized Personnel Only, Firearms Keep Out, Flood Warning, Wet Floor, Caution tape.
- **Posters and fliers:** Wanted, Missing Person, Recruiting, local notices, church and feed-store ads, hand-written yard-sale signs.
- **Crime-scene:** tape, markers, evidence tags, outlines.
- **Documents:** case files, reports, ID cards, ledgers, maps. Aged paper, stamps, coffee rings.
- **Fictional brands:** any logo needs a made-up name, never a parody of a real company or of Synty's toy brand.

## 9. Lighting and mood (Deadfall target)

The scenes in the store images use strong color-coded lighting: cool blue for the lab, hot orange-red for the raid, magenta and blue siren glow in the garage, a rain-soaked blue street at night. That mood-per-location approach is the part worth keeping. Our palette instead:

- **Golden hour and long shadows** for the main look.
- **Humid haze, fog, and rain** for the swamp.
- **Sodium streetlights** and **flickering fluorescents** indoors.
- **Siren red and blue** bleeding onto wet streets and walls.
- **Dark interiors with one hard light** in key scenes (interview, evidence).
- **Hand-painted surface detail:** grime, rust, peeling paint, wet streaks, mildew. This is the main thing that separates the Deadfall look from clean low-poly.

## 10. Set-piece ideas (adapted from the scenes)

- **Crime scene in a garage:** tape, numbered markers, forensic team, evidence case, graffiti.
- **Interview room:** a hard light, a table, a case file, a suspect who won't talk.
- **Raid on a house or warehouse** with a tactical team. Sets up the shields and long guns.
- **Rain-soaked street at night** with sirens and a body under a tarp.
- **Chase:** truck vs. cruiser on a levee road, or boat vs. airboat on a bayou. A helicopter only for big moments.
- **Lobby chaos:** arrest, shouting, a fight at the front counter.
- **Briefing:** a map, a case board, a podium, the sheriff laying out the problem.

## 11. Build order (suggested)

1. **Station exterior and lobby:** a stage for the first indoor scenes.
2. **Cells and interview room:** small, dramatic, reusable.
3. **County cruiser and pickup:** the two vehicles that appear everywhere.
4. **Sheriff, patrol officer, and two townspeople:** proves the character pipeline beyond the leads.
5. **Grounded weapon set:** pistol, shotgun, rifle, baton, flashlight.
6. **Street kit for one block:** storefronts, road, poles, props.
7. **Airboat and bayou props:** the Delta signature.
8. **Everything else** (lab, gym, armory, helicopter) as scope allows.

## 12. Checklist before accepting any asset

- [ ] Grounded and Southern. Nothing sci-fi, British or Commonwealth, or parody.
- [ ] Original. No real logos, brands, or copied designs.
- [ ] Looks good from the overhead game camera, not just in a hero pose.
- [ ] Has wear and weather. It is not clean.
- [ ] Silhouette reads as its role at small size.
- [ ] Lit correctly in the Deadfall-style mood.
