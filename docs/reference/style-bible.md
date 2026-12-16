# Style bible: the Deadfall-style look

Look target: **gritty, hand-textured, dramatic lighting, layered environments**. Deadfall is a high-level reference only. Do not copy its characters, art, or branding. The Synty packs are clean flat-shaded low-poly and are **not** the look target.

## 1. What makes the look (and what does not)

| Gives the Deadfall feel | Does not |
|---|---|
| Hand-painted texture detail: scratches, grime, edge wear, stains | Flat single-color faces with no texture |
| Strong directional light, rim light, colored shadows | Even, shadowless, bright lighting |
| Layered ground: mud, water, moss and debris blended across terrain | Tidy ground with objects placed on it |
| Dense, varied props that tell a story | Sparse, clean, repeated props |
| Believable proportions with some stylization | Cartoon proportions and toy shapes |
| Atmosphere: haze, dust, rain, smoke, glow | Crisp, clear air |

Rule of thumb: **the surface and the light carry the look, not the polygon count.**

## 2. Camera

The game uses an **angled overhead view**. Consequences for every asset:

- Roofs, hat tops, shoulders and the top of vehicles are seen most. Design and paint them with care.
- Silhouette from above must still say what it is (hat brim, shoulder width, vehicle shape).
- Fine front detail (faces, small text) matters less than readable color blocks and shape.
- Interior walls facing the camera must cut away or fade. Build rooms so the camera-side wall can hide.
- Test every asset in the actual game camera before approving it.

## 3. Palette (proposal, adjust after review)

Base the whole game on a limited set of muted, humid, Southern colors, with a few saturated accents.

| Role | Colors | Starting hex (proposal) |
|---|---|---|
| Swamp and foliage | Deep moss, olive, dark teal-green, murky brown | `#2F3A2A`, `#5B6B3A`, `#1F3A36`, `#4A3B2A` |
| Mud and earth | Warm browns, clay, tan | `#6B4F36`, `#8A6A45`, `#B09670` |
| Weathered paint | Faded blue, cream, mint, dull red | `#5E7380`, `#D9CDAE`, `#8FA89A`, `#8C3B30` |
| Rust and metal | Orange rust, iron, gunmetal | `#9A4F25`, `#4B4743`, `#2E3236` |
| Warm light | Golden hour amber, sodium orange | `#E3A24B`, `#E88A2D` |
| Cool light | Moonlight blue, fluorescent green-white | `#5F83B1`, `#C9E0D3` |
| Alarm accents | Siren red, siren blue (use sparingly) | `#D6362B`, `#2D6CDF` |

Avoid: neon pink and cyan, pure white, pure black, candy-bright primaries.

## 4. Materials and surface treatment

| Surface | How it should look |
|---|---|
| Painted wood and siding | Peeling paint showing gray bare wood, mildew streaks, water stains under windows |
| Brick | Uneven color, mortar loss, soot and mold, patched sections |
| Corrugated tin | Rust at seams and fasteners, dents, streaks from rain, bright patches where replaced |
| Concrete and asphalt | Cracks, oil stains, patched potholes, mud tracks, standing water, faded lines |
| Metal (doors, cabinets, fixtures) | Chipped enamel, rust at edges, handprint wear at handles |
| Glass | Dirt, smudges, tape on cracks |
| Fabric (uniforms, seats) | Fold wear, sweat marks, dirt at knees and cuffs, fading in sun |
| Leather (belts, holsters, boots) | Scuffed, creased, darker where hands touch |
| Plastic (radios, phones, cars) | Sun-faded, scratched, yellowed |
| Paper | Curled edges, coffee rings, tape, handwriting |

Every asset needs at least **three wear passes**: base color, edge and contact wear, and grime or weather.

## 5. Wear states (reuse across assets)

| State | Use |
|---|---|
| **Clean** | Rare. Ceremony, a new vehicle, a freshly cleaned room |
| **Used** | Default for most things |
| **Worn** | Old town buildings, neglected rooms, old vehicles |
| **Damaged** | Fight, crash, flood or fire aftermath |
| **Flooded** | Waterline stains, mud coat, debris, ruined paper. A key Delta state |

## 6. Lighting set-ups

| Set-up | When | Notes |
|---|---|---|
| **Golden hour** | Main exterior look | Long warm shadows, amber rim light, dusty air |
| **Midday swamp** | Hot, bright exploration | Hard light, green bounce, heat haze |
| **Overcast humid** | Flat but moody | Soft light, muted color, mist |
| **Rainy night** | Dramatic scenes | Wet reflective ground, streetlight pools, siren color |
| **Interior fluorescent** | Station, stores | Cool green-white, flicker, dark corners |
| **Interior warm lamp** | Homes, office | Warm pools with dark surroundings |
| **Siren wash** | Police scenes | Alternating red and blue bleeding onto walls and wet ground |
| **Hard single light** | Interview, evidence | One lamp, deep shadows |

Interior lighting should use **one dominant color mood per room** so players read the room's purpose by color.

## 7. Scale standards (meters, real-world)

Use real-world sizes so assets work together.

| Item | Target size |
|---|---|
| Adult character | 1.65 to 1.90 m tall (vary on purpose) |
| Child | 1.0 to 1.5 m |
| Door opening | 0.9 m wide, 2.05 m tall |
| Window sill height | 0.9 m |
| Ceiling height (office) | 2.7 to 3.0 m |
| Desk top | 0.75 m high, 1.5 m wide |
| Chair seat | 0.45 m high |
| Counter | 1.0 to 1.1 m high |
| Stair step | 0.18 m rise, 0.28 m run |
| Sedan or SUV | about 4.9 to 5.2 m long, 1.9 m wide, 1.5 to 1.9 m high |
| Pickup | about 5.3 to 5.9 m long, 2.0 m wide |
| Lane width | 3.0 to 3.6 m |
| Cell | about 2.5 x 3.0 m |

## 8. Approval checklist for any asset

- [ ] Fits the palette and the wear rules
- [ ] Reads from the overhead camera
- [ ] At the right real-world scale
- [ ] Has at least three wear passes
- [ ] Original design, no copied marks or brands
- [ ] Looks right in at least two lighting set-ups
