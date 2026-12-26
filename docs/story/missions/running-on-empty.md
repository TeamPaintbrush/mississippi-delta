# Mission 2 — Running on Empty

## Status

Playable on the Delta Row 3D page. This is the first combat mission in the Swamp Crossing arc. The current prototype is local to the selected officer and does not yet hand its arrests or radio result into booking, the tire shop, or the county response system.

## Premise

The officer crosses the bridge toward an abandoned gas station. A lookout can see the approach and call the county. The player must reach the forecourt, stop the call when possible, and secure the station before moving toward Tire and Junk Row.

## Mission flow

1. Exit the vehicle and approach the gas station plot.
2. Start the encounter at the bridge, wrecks, or forecourt with `F`, `Y`, or `△`.
3. Clear the lookout and the first road crew.
4. Move through the bays, shop, roof, pump island, and tank side.
5. Stop the lookout's radio call during the 12-second window when possible.
6. Clear the final response at the bait-shop dock and nearby houses.
7. Review the radio lead toward Tire and Junk Row.

## Scenes and opposition

| Scene | Area | Opposition | Important routes |
|---|---|---:|---|
| The lookout | Bridge, wrecks, canopy | 3 | Push through the chain, take the north bank, or climb toward the canopy |
| The bays | Forecourt and station | 4 | Garage, shop, roof plank, or tank side |
| The call was made | Dock, empty house, farm stand | 4 | Bait-shop dock, back water, north road, or farm-side cover |

The scene plan is maintained in [`waves.js`](../../../viewer/mission-buildings/swamp-crossing/gas-station/waves.js). The playable controller is shared with the other Delta Row combat cases in [`gas-case.js`](../../../viewer/road-template/gas-case.js) and [`gas-fight.js`](../../../viewer/road-template/gas-fight.js).

## Decisions and outcomes

| Situation | Player decision | Result in the current prototype |
|---|---|---|
| Lookout has a clear radio path | Shoot, surrender, or close the distance | The encounter continues. Gunfire reports shots and can advance the call |
| Radio call is stopped | Reach the lookout before the timer completes | The two boat reinforcements stay out of the final response |
| Radio call completes | Continue through the station | The response includes the dock crew and nearby positions |
| Suspect is wounded | Order surrender or continue firing | Surrender enables a close cuff action. A downed suspect counts as a casualty |
| Officer is down | Retry | The browser restores the last saved wave for the selected officer |

## Hazards and atmosphere

The gas station uses tin alarms, broken glass, and oil slicks during combat. Crouching can bypass a hazard once. The station's bridge, canopy, wrecks, pumps, bait-shop dock, rain, darkness, muzzle flashes, gun sounds, and radio warning are part of the encounter language.

## Evidence and handoff

The radio lead points toward Tire and Junk Row. The handoff is currently a local result card. The full campaign handoff still needs to write the dispatch result into the station case board, booking records, county response, and the next mission's initial state.

## Controls

Keyboard and standard Xbox and PlayStation controllers are supported. See the [controls guide](../../mechanics/controls.html) and the [Delta Row play notes](../../../viewer/road-template/README.md#running-on-empty).

## Tests and remaining work

- `node --test viewer/road-template/gas-case.test.js` covers radio branches, checkpoints, cover, firing, and surrender.
- `python3 viewer/road-template/gas-test.py --pad` exercises map selection, vehicle exit, firing, reloading, and all three scenes through a simulated standard controller.
- Physical controller feel, continuous approach from the bridge, physical boat arrivals, booking integration, and long-term consequences remain open.
